# Converte um vídeo de aula para HLS (até 3 qualidades: 1080p, 720p e 480p)
# e grava na pasta que a API lê: src/Course.Api/videos/lessons/{LessonId}/
#
# Uso (na raiz do repositório):
#   .\scripts\convert-video.ps1 -InputFile "C:\gravacoes\aula.mp4" -LessonId 5
#   .\scripts\convert-video.ps1 -InputFile "C:\gravacoes\aula.mp4" -LessonId 5 -Preset slow   # menor, mas demora mais
#
# Precisa do ffmpeg instalado e no PATH (vem junto com o ffprobe):  winget install ffmpeg
# O vídeo de entrada precisa ter áudio. O .mp4 original não é usado pelo site: pode guardar ou apagar.

param(
    [Parameter(Mandatory)][string]$InputFile,
    [Parameter(Mandatory)][int]$LessonId,

    # Quanto mais lento, menor o arquivo na mesma qualidade (o tempo de conversão sobe bastante).
    [ValidateSet("veryfast", "faster", "fast", "medium", "slow", "slower")]
    [string]$Preset = "veryfast",

    [string]$VideosRoot = (Join-Path $PSScriptRoot "..\src\Course.Api\videos")
)

$ErrorActionPreference = "Stop"

foreach ($tool in "ffmpeg", "ffprobe") {
    if (-not (Get-Command $tool -ErrorAction SilentlyContinue)) {
        throw "$tool não encontrado. Instale com: winget install ffmpeg (e abra um terminal novo)."
    }
}
if (-not (Test-Path $InputFile)) {
    throw "Arquivo não encontrado: $InputFile"
}

# Altura do vídeo original. Só gera qualidades que ele comporta:
# aumentar um vídeo 720p para 1080p só ocuparia espaço, sem ganhar nitidez.
$sourceHeight = [int](& ffprobe -v error -select_streams v:0 -show_entries stream=height -of csv=p=0 $InputFile)

# CRF 23 = qualidade constante (gasta bits só onde a imagem pede: tela parada gasta pouco, gameplay gasta mais).
# maxrate = teto por qualidade, para uma cena agitada não estourar o tamanho nem travar conexão lenta.
$allRenditions = @(
    @{ Name = "1080p"; Height = 1080; MaxRate = 4500 },
    @{ Name = "720p";  Height = 720;  MaxRate = 2500 },
    @{ Name = "480p";  Height = 480;  MaxRate = 1000 }
)
$renditions = @($allRenditions | Where-Object { $_.Height -le $sourceHeight })
if ($renditions.Count -eq 0) {
    # Vídeo menor que 480p: uma qualidade só, no tamanho original.
    $renditions = @(@{ Name = "${sourceHeight}p"; Height = $sourceHeight; MaxRate = 1000 })
}

$outDir = Join-Path $VideosRoot "lessons\$LessonId"
if (Test-Path $outDir) {
    # Reconverter a mesma aula substitui o vídeo anterior.
    Remove-Item $outDir -Recurse -Force
}
New-Item -ItemType Directory -Path $outDir | Out-Null

# Monta: split em N cópias -> scale de cada uma -> encoder por qualidade -> áudio por qualidade.
$count = $renditions.Count
$splitOutputs = ($renditions | ForEach-Object { "[s$($_.Name)]" }) -join ""
$scales = ($renditions | ForEach-Object { "[s$($_.Name)]scale=-2:$($_.Height)[v$($_.Name)]" }) -join ";"
$filter = "[0:v]split=$count$splitOutputs;$scales"

$ffmpegArgs = @("-y", "-i", $InputFile, "-filter_complex", $filter)
$streamMap = @()
for ($i = 0; $i -lt $count; $i++) {
    $r = $renditions[$i]
    $ffmpegArgs += @(
        "-map", "[v$($r.Name)]",
        "-c:v:$i", "libx264", "-crf:v:$i", "23",
        "-maxrate:v:$i", "$($r.MaxRate)k", "-bufsize:v:$i", "$($r.MaxRate * 2)k"
    )
    $streamMap += "v:$i,a:$i,name:$($r.Name)"
}
for ($i = 0; $i -lt $count; $i++) {
    $ffmpegArgs += @("-map", "0:a:0")
}

# - Áudio a 96k: para voz e som de jogo não dá para notar diferença, e cada qualidade leva a sua cópia.
# - force_key_frames a cada 6s + hls_time 6: os pedaços de todas as qualidades começam nos mesmos instantes,
#   então o player troca de qualidade no meio do vídeo sem pular nem repetir trecho.
# - Nomes: master.m3u8, v720p.m3u8, v720p_000.ts... (no formato que a API aceita entregar).
$ffmpegArgs += @(
    "-c:a", "aac", "-b:a", "96k", "-ac", "2",
    "-preset", $Preset, "-pix_fmt", "yuv420p",
    "-sc_threshold", "0", "-force_key_frames", "expr:gte(t,n_forced*6)",
    "-f", "hls", "-hls_time", "6", "-hls_playlist_type", "vod", "-hls_flags", "independent_segments",
    "-hls_segment_filename", (Join-Path $outDir "v%v_%03d.ts"),
    "-master_pl_name", "master.m3u8",
    "-var_stream_map", ($streamMap -join " "),
    (Join-Path $outDir "v%v.m3u8")
)

& ffmpeg @ffmpegArgs
if ($LASTEXITCODE -ne 0) {
    throw "ffmpeg falhou (código $LASTEXITCODE)."
}

$sizeMb = [math]::Round(((Get-ChildItem $outDir -File | Measure-Object Length -Sum).Sum / 1MB), 1)
$inputMb = [math]::Round(((Get-Item $InputFile).Length / 1MB), 1)
Write-Host "Pronto: $outDir" -ForegroundColor Green
Write-Host "Qualidades: $(($renditions | ForEach-Object Name) -join ', ') | original: $inputMb MB | gerado: $sizeMb MB"
