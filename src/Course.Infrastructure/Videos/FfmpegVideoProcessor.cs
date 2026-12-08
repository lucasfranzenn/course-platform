using System.ComponentModel;
using System.Diagnostics;
using System.Globalization;
using Course.Application.Abstractions;
using Microsoft.Extensions.Options;

namespace Course.Infrastructure.Videos;

// Converte o .mp4 enviado para HLS com o ffmpeg. Mesma receita do scripts/convert-video.ps1:
// até 3 qualidades (só as que o original comporta), CRF 23 com teto de taxa, pedaços de 6s alinhados.
public sealed class FfmpegVideoProcessor(VideoPaths paths, IOptions<VideoStorageSettings> options) : IVideoProcessor
{
    private readonly VideoStorageSettings _settings = options.Value;

    // Caminho completo dos executáveis, descoberto na primeira vez que precisa (ver ResolveTool).
    private string? _ffmpeg;
    private string? _ffprobe;
    private string Ffmpeg => _ffmpeg ??= ResolveTool(_settings.FfmpegPath);
    private string Ffprobe => _ffprobe ??= ResolveTool(_settings.FfprobePath);

    private sealed record Rendition(string Name, int Height, int MaxRateKbps);

    private static readonly Rendition[] AllRenditions =
    [
        new("1080p", 1080, 4500),
        new("720p", 720, 2500),
        new("480p", 480, 1000),
    ];

    public async Task<string> SaveUploadAsync(Stream content, CancellationToken ct = default)
    {
        Directory.CreateDirectory(paths.Uploads);
        var path = Path.Combine(paths.Uploads, $"{Guid.NewGuid():N}.mp4");

        try
        {
            await using var file = new FileStream(path, FileMode.CreateNew, FileAccess.Write, FileShare.None,
                bufferSize: 1024 * 1024, useAsync: true);
            await content.CopyToAsync(file, ct);
        }
        catch
        {
            // Upload interrompido: o pedaço que chegou não serve para nada.
            TryDeleteFile(path);
            throw;
        }

        return path;
    }

    public async Task ProcessAsync(int lessonId, string uploadPath, Action<double>? onProgress = null, CancellationToken ct = default)
    {
        // Converte numa pasta de trabalho ao lado da final. Só no fim ela vira lessons/{id}:
        // quem estiver assistindo o vídeo antigo não pega arquivos pela metade.
        var workDir = Path.Combine(paths.Lessons, $".work-{lessonId}-{Guid.NewGuid():N}");

        try
        {
            Directory.CreateDirectory(workDir);

            var sourceHeight = await ProbeHeightAsync(uploadPath, ct);
            var hasAudio = await HasAudioAsync(uploadPath, ct);
            var duration = await ProbeDurationSecondsAsync(uploadPath, ct);

            // Com -progress pipe:1 o ffmpeg escreve na saída padrão, a cada ~0,5s, linhas "chave=valor".
            // out_time_us = até que ponto do vídeo (em microssegundos) ele já converteu; dividido pela duração, vira a fração.
            // Variáveis de padrão (report, seconds): dentro da lambda o compilador já sabe que não são null.
            Action<string>? onOutputLine = onProgress is { } report && duration is { } seconds
                ? line =>
                {
                    if (line.StartsWith(OutTimePrefix, StringComparison.Ordinal) &&
                        long.TryParse(line.AsSpan(OutTimePrefix.Length), NumberStyles.Integer, CultureInfo.InvariantCulture, out var microseconds))
                        report(Math.Clamp(microseconds / (seconds * 1_000_000), 0, 1));
                }
                : null;

            await RunAsync(Ffmpeg, BuildFfmpegArgs(uploadPath, workDir, sourceHeight, hasAudio), ct, onOutputLine);

            await PublishAsync(lessonId, workDir, ct);
        }
        finally
        {
            TryDeleteFile(uploadPath);
            TryDeleteDirectory(workDir); // só sobra se a conversão falhou no meio
        }
    }

    public Task DiscardUploadAsync(string uploadPath, CancellationToken ct = default)
    {
        TryDeleteFile(uploadPath);
        return Task.CompletedTask;
    }

    public async Task EnsureToolsAvailableAsync(CancellationToken ct = default)
    {
        await RunAsync(Ffmpeg, ["-hide_banner", "-version"], ct);
        await RunAsync(Ffprobe, ["-hide_banner", "-version"], ct);
    }

    public Task DiscardPendingUploadsAsync(CancellationToken ct = default)
    {
        if (Directory.Exists(paths.Uploads))
        {
            foreach (var file in Directory.EnumerateFiles(paths.Uploads))
                TryDeleteFile(file);
        }

        // Pastas de trabalho de conversões que o servidor interrompeu.
        if (Directory.Exists(paths.Lessons))
        {
            foreach (var dir in Directory.EnumerateDirectories(paths.Lessons).Where(d => Path.GetFileName(d).StartsWith('.')))
                TryDeleteDirectory(dir);
        }

        return Task.CompletedTask;
    }

    // Troca a pasta da aula pela recém-convertida. Move é instantâneo (mesmo disco): a janela sem vídeo é mínima.
    private async Task PublishAsync(int lessonId, string workDir, CancellationToken ct)
    {
        var finalDir = paths.LessonFolder(lessonId);
        var oldDir = Path.Combine(paths.Lessons, $".old-{lessonId}-{Guid.NewGuid():N}");

        if (Directory.Exists(finalDir))
            await MoveWithRetryAsync(finalDir, oldDir, ct);

        await MoveWithRetryAsync(workDir, finalDir, ct);
        TryDeleteDirectory(oldDir);
    }

    // No Windows, renomear uma pasta falha enquanto algum arquivo dentro dela está aberto: o antivírus
    // escaneando os .ts que o ffmpeg acabou de gravar, ou o player lendo um pedaço do vídeo antigo.
    // Os dois soltam o arquivo em instantes, então espera um pouco e tenta de novo (até ~10s no total).
    private static async Task MoveWithRetryAsync(string source, string destination, CancellationToken ct)
    {
        const int attempts = 8;
        for (var attempt = 1; ; attempt++)
        {
            try
            {
                Directory.Move(source, destination);
                return;
            }
            catch (Exception ex) when ((ex is IOException or UnauthorizedAccessException) && attempt < attempts)
            {
                await Task.Delay(TimeSpan.FromMilliseconds(250 * attempt), ct);
            }
        }
    }

    private async Task<int> ProbeHeightAsync(string inputPath, CancellationToken ct)
    {
        var output = await RunAsync(Ffprobe,
            ["-v", "error", "-select_streams", "v:0", "-show_entries", "stream=height", "-of", "csv=p=0", inputPath], ct);

        // Pega só os primeiros dígitos: vídeo gravado no celular (com rotação) faz o ffprobe imprimir
        // linhas ou campos a mais depois da altura, e o formato disso muda entre versões do ffmpeg.
        var digits = new string(output.TrimStart().TakeWhile(char.IsAsciiDigit).ToArray());

        return int.TryParse(digits, out var height) && height > 0
            ? height
            : throw new InvalidOperationException($"O arquivo enviado não tem uma faixa de vídeo válida (ffprobe respondeu: '{output.Trim()}').");
    }

    private const string OutTimePrefix = "out_time_us=";

    // Duração em segundos, para calcular a porcentagem da conversão. Null quando o arquivo não informa
    // (aí a conversão roda normalmente, só sem porcentagem).
    private async Task<double?> ProbeDurationSecondsAsync(string inputPath, CancellationToken ct)
    {
        var output = await RunAsync(Ffprobe,
            ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", inputPath], ct);

        // InvariantCulture: o ffprobe sempre escreve "123.456"; num Windows em pt-BR o ponto seria lido como milhar.
        return double.TryParse(output.Trim(), NumberStyles.Float, CultureInfo.InvariantCulture, out var seconds) && seconds > 0
            ? seconds
            : null;
    }

    // Gravação de tela sem microfone, por exemplo: sem faixa de áudio, o HLS sai só com vídeo.
    private async Task<bool> HasAudioAsync(string inputPath, CancellationToken ct)
    {
        var output = await RunAsync(Ffprobe,
            ["-v", "error", "-select_streams", "a:0", "-show_entries", "stream=index", "-of", "csv=p=0", inputPath], ct);
        return output.Trim().Length > 0;
    }

    private List<string> BuildFfmpegArgs(string inputPath, string outDir, int sourceHeight, bool hasAudio)
    {
        // Só gera qualidades que o original comporta: aumentar um 720p para 1080p só ocupa espaço.
        var renditions = AllRenditions.Where(r => r.Height <= sourceHeight).ToList();
        if (renditions.Count == 0)
            renditions.Add(new Rendition($"{sourceHeight}p", sourceHeight, 1000)); // menor que 480p: uma qualidade só

        var splitOutputs = string.Concat(renditions.Select(r => $"[s{r.Name}]"));
        var scales = string.Join(";", renditions.Select(r => $"[s{r.Name}]scale=-2:{r.Height}[v{r.Name}]"));

        var args = new List<string>
        {
            "-hide_banner", "-nostats", "-nostdin", "-loglevel", "error", "-y",
            "-progress", "pipe:1", // progresso na saída padrão (ver ProcessAsync); os erros continuam no stderr
            "-i", inputPath,
            "-filter_complex", $"[0:v]split={renditions.Count}{splitOutputs};{scales}",
        };

        for (var i = 0; i < renditions.Count; i++)
        {
            var r = renditions[i];
            args.AddRange([
                "-map", $"[v{r.Name}]",
                $"-c:v:{i}", "libx264", $"-crf:v:{i}", "23",
                $"-maxrate:v:{i}", $"{r.MaxRateKbps}k", $"-bufsize:v:{i}", $"{r.MaxRateKbps * 2}k",
            ]);
        }

        // Uma cópia do áudio (96k: voz e som de jogo não perdem nada perceptível) para cada qualidade.
        if (hasAudio)
        {
            for (var i = 0; i < renditions.Count; i++)
                args.AddRange(["-map", "0:a:0"]);
            args.AddRange(["-c:a", "aac", "-b:a", "96k", "-ac", "2"]);
        }

        var streamMap = string.Join(" ", renditions.Select((r, i) =>
            hasAudio ? $"v:{i},a:{i},name:{r.Name}" : $"v:{i},name:{r.Name}"));

        args.AddRange([
            "-preset", _settings.Preset, "-pix_fmt", "yuv420p",
            "-sc_threshold", "0", "-force_key_frames", "expr:gte(t,n_forced*6)",
            "-f", "hls", "-hls_time", "6", "-hls_playlist_type", "vod", "-hls_flags", "independent_segments",
            "-hls_segment_filename", Path.Combine(outDir, "v%v_%03d.ts"),
            "-master_pl_name", "master.m3u8",
            "-var_stream_map", streamMap,
            Path.Combine(outDir, "v%v.m3u8"),
        ]);

        return args;
    }

    // Roda um executável e devolve o que ele escreveu na saída padrão. Código de saída != 0 vira exceção
    // com o fim do stderr (é onde o ffmpeg explica o erro). Cancelado, mata o processo.
    // Com onOutputLine, a saída padrão é entregue linha a linha enquanto o processo roda (e o retorno fica vazio).
    private static async Task<string> RunAsync(
        string fileName, IEnumerable<string> args, CancellationToken ct, Action<string>? onOutputLine = null)
    {
        var startInfo = new ProcessStartInfo(fileName)
        {
            RedirectStandardOutput = true,
            RedirectStandardError = true,
            UseShellExecute = false,
            CreateNoWindow = true,
        };
        foreach (var arg in args)
            startInfo.ArgumentList.Add(arg); // ArgumentList: cada item vai como um argumento, sem problema com espaços no caminho

        Process? started;
        try
        {
            started = Process.Start(startInfo);
        }
        catch (Win32Exception ex)
        {
            throw new InvalidOperationException(
                $"Não foi possível executar '{fileName}': {ex.Message}. Confira se o ffmpeg está instalado " +
                "ou configure VideoStorage:FfmpegPath e VideoStorage:FfprobePath com o caminho completo.", ex);
        }

        using var process = started ?? throw new InvalidOperationException($"Não foi possível iniciar {fileName}.");

        // Lê as duas saídas em paralelo: se uma enche o buffer sem ninguém ler, o processo trava.
        var stdout = onOutputLine is null
            ? process.StandardOutput.ReadToEndAsync(ct)
            : ReadLinesAsync(process.StandardOutput, onOutputLine, ct);
        var stderr = process.StandardError.ReadToEndAsync(ct);

        try
        {
            await process.WaitForExitAsync(ct);
        }
        catch (OperationCanceledException)
        {
            process.Kill(entireProcessTree: true);
            throw;
        }

        if (process.ExitCode != 0)
        {
            var error = (await stderr).Trim();
            if (error.Length > 2000)
                error = error[^2000..];
            throw new InvalidOperationException($"{Path.GetFileName(fileName)} saiu com código {process.ExitCode}: {error}");
        }

        return await stdout;
    }

    private static async Task<string> ReadLinesAsync(StreamReader reader, Action<string> onLine, CancellationToken ct)
    {
        while (await reader.ReadLineAsync(ct) is { } line)
            onLine(line);
        return string.Empty;
    }

    // Acha o executável. Caminho completo no appsettings: usa ele. Só o nome ("ffmpeg"): procura no PATH.
    // No Windows, além do PATH do processo, lê o PATH atual do usuário e da máquina no registro:
    // quem instala o ffmpeg com o winget DEPOIS de abrir o terminal/IDE ficaria com o PATH antigo,
    // e a API não acharia o ffmpeg mesmo instalado (o script funciona porque roda num terminal novo).
    private static string ResolveTool(string configured)
    {
        if (Path.IsPathRooted(configured))
            return File.Exists(configured)
                ? configured
                : throw new InvalidOperationException($"'{configured}' não existe. Confira VideoStorage:FfmpegPath/FfprobePath.");

        var targets = OperatingSystem.IsWindows()
            ? new[] { EnvironmentVariableTarget.Process, EnvironmentVariableTarget.User, EnvironmentVariableTarget.Machine }
            : new[] { EnvironmentVariableTarget.Process };

        var directories = targets
            .Select(target => Environment.GetEnvironmentVariable("PATH", target))
            .Where(path => !string.IsNullOrEmpty(path))
            .SelectMany(path => path!.Split(Path.PathSeparator, StringSplitOptions.RemoveEmptyEntries | StringSplitOptions.TrimEntries))
            .Select(Environment.ExpandEnvironmentVariables) // o PATH do registro pode vir com %USERPROFILE%
            .Distinct(StringComparer.OrdinalIgnoreCase);

        var fileName = OperatingSystem.IsWindows() && !configured.EndsWith(".exe", StringComparison.OrdinalIgnoreCase)
            ? configured + ".exe"
            : configured;

        foreach (var directory in directories)
        {
            var candidate = Path.Combine(directory, fileName);
            if (File.Exists(candidate))
                return candidate;
        }

        throw new InvalidOperationException(
            $"'{configured}' não foi encontrado no PATH. Instale com 'winget install ffmpeg' " +
            "ou configure VideoStorage:FfmpegPath e VideoStorage:FfprobePath com o caminho completo do executável.");
    }

    private static void TryDeleteFile(string path)
    {
        try { File.Delete(path); } catch (IOException) { } catch (UnauthorizedAccessException) { }
    }

    private static void TryDeleteDirectory(string path)
    {
        try
        {
            if (Directory.Exists(path))
                Directory.Delete(path, recursive: true);
        }
        catch (IOException) { }
        catch (UnauthorizedAccessException) { }
    }
}
