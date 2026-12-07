import { Box, Button, CircularProgress, IconButton, Menu, MenuItem, Slider, Stack, Tooltip, Typography } from '@mui/material'
import Hls from 'hls.js'
import { useEffect, useRef, useState, type MouseEvent, type ReactNode } from 'react'
import { ease } from '../../styles/motion'
import PlayerIcon from './PlayerIcon'
import { PLAYBACK_RATES, playerPrefs } from './playerPrefs'

// Altura ocupada acima do palco (navbar + barra do título). Mesmo valor do CourseStage:
// o player nunca passa da altura da tela.
const CHROME_HEIGHT = 150
// Quanto as setas do teclado avançam ou voltam.
const SEEK_STEP = 5
// Sem mexer o mouse por esse tempo (com o vídeo tocando), os controles somem.
const HIDE_CONTROLS_MS = 2500

type Quality = { index: number; height: number }

// hls.js (Chrome, Edge, Firefox, Safari no Mac) ou HLS nativo (Safari no iPhone sem MediaSource).
const canPlayHls = Hls.isSupported() || document.createElement('video').canPlayType('application/vnd.apple.mpegurl') !== ''
const UNSUPPORTED = 'Seu navegador não consegue tocar este vídeo. Tente o Chrome, o Edge ou o Firefox atualizados.'

type Props = {
  src: string
}

// Player da aula: HLS (hls.js) com controles próprios.
// O CoursePage monta um player novo a cada aula (key={lesson.id}), então o estado começa limpo.
export default function LessonPlayer({ src }: Props) {
  const containerRef = useRef<HTMLDivElement>(null)
  const videoRef = useRef<HTMLVideoElement>(null)
  const hlsRef = useRef<Hls | null>(null)
  const hideTimer = useRef<number | undefined>(undefined)

  const [playing, setPlaying] = useState(false)
  const [started, setStarted] = useState(false)
  const [waiting, setWaiting] = useState(canPlayHls)
  const [currentTime, setCurrentTime] = useState(0)
  const [duration, setDuration] = useState(0)
  // Valor do slider enquanto o usuário arrasta: o vídeo só pula quando ele solta.
  const [scrubTime, setScrubTime] = useState<number | null>(null)
  const [volume, setVolume] = useState(playerPrefs.volume)
  const [muted, setMuted] = useState(false)
  const [rate, setRate] = useState(playerPrefs.rate)
  const [qualities, setQualities] = useState<Quality[]>([])
  const [selectedQuality, setSelectedQuality] = useState(-1) // -1 = automático (o hls.js escolhe pela conexão)
  const [playingHeight, setPlayingHeight] = useState<number | null>(null)
  const [fullscreen, setFullscreen] = useState(false)
  const [active, setActive] = useState(true)
  const [error, setError] = useState<string | null>(canPlayHls ? null : UNSUPPORTED)
  const [seekFeedback, setSeekFeedback] = useState<{ delta: number; id: number } | null>(null)
  const [menu, setMenu] = useState<{ kind: 'rate' | 'quality'; anchor: HTMLElement } | null>(null)

  // Carrega o vídeo. O cookie de login vai junto em todo pedido (índice e pedaços):
  // é ele que a API confere antes de entregar cada arquivo.
  useEffect(() => {
    const video = videoRef.current
    if (!video) return

    video.volume = playerPrefs.volume()
    video.playbackRate = playerPrefs.rate()

    if (Hls.isSupported()) {
      const hls = new Hls({
        xhrSetup: xhr => {
          xhr.withCredentials = true
        },
      })
      hlsRef.current = hls

      hls.on(Hls.Events.MANIFEST_PARSED, (_, data) => {
        setQualities(
          data.levels
            .map((level, index) => ({ index, height: level.height }))
            .sort((a, b) => b.height - a.height),
        )
      })
      hls.on(Hls.Events.LEVEL_SWITCHED, (_, data) => {
        setPlayingHeight(hls.levels[data.level]?.height ?? null)
      })
      hls.on(Hls.Events.ERROR, (_, data) => {
        if (!data.fatal) return // erros não fatais o hls.js resolve sozinho (tenta de novo, troca de qualidade)

        if (data.type === Hls.ErrorTypes.MEDIA_ERROR) {
          hls.recoverMediaError()
          return
        }

        const status = data.response?.code
        setWaiting(false)
        if (status === 404) setError('O vídeo desta aula ainda não foi publicado.')
        else if (status === 401 || status === 403) setError('Sua sessão expirou ou sua assinatura não está ativa. Entre de novo para assistir.')
        else setError('Não foi possível carregar o vídeo. Verifique sua conexão e recarregue a página.')
      })

      hls.loadSource(src)
      hls.attachMedia(video)

      return () => {
        hls.destroy()
        hlsRef.current = null
      }
    }

    // Safari no iPhone sem MediaSource: toca HLS nativo. A troca de qualidade fica automática.
    if (canPlayHls) {
      video.src = src
      return () => {
        video.removeAttribute('src')
        video.load()
      }
    }

    // Sem suporte nenhum: o erro já começa preenchido no useState.
    return undefined
  }, [src])

  // Setas do teclado: -5s / +5s. Ouve a janela inteira (o aluno não precisa clicar no vídeo antes),
  // mas ignora quando o foco está num campo de texto, num slider ou num menu, que usam as setas para outra coisa.
  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return
      if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return

      const target = event.target as HTMLElement | null
      if (target?.closest('input, textarea, select, [contenteditable="true"], [role="slider"], [role="menu"]')) return

      const video = videoRef.current
      if (!video || !Number.isFinite(video.duration)) return

      event.preventDefault() // senão a página rola para o lado
      const delta = event.key === 'ArrowRight' ? SEEK_STEP : -SEEK_STEP
      video.currentTime = Math.min(Math.max(video.currentTime + delta, 0), video.duration)
      setSeekFeedback({ delta, id: Date.now() })
      showControls()
    }

    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [])

  // Tela cheia pode ser fechada pelo Esc do navegador, então o estado vem do evento, não do clique.
  useEffect(() => {
    function onFullscreenChange() {
      setFullscreen(document.fullscreenElement === containerRef.current)
    }
    document.addEventListener('fullscreenchange', onFullscreenChange)
    return () => document.removeEventListener('fullscreenchange', onFullscreenChange)
  }, [])

  useEffect(() => () => window.clearTimeout(hideTimer.current), [])

  function showControls() {
    setActive(true)
    window.clearTimeout(hideTimer.current)
    hideTimer.current = window.setTimeout(() => setActive(false), HIDE_CONTROLS_MS)
  }

  function togglePlay() {
    const video = videoRef.current
    if (!video || error) return
    if (video.paused) void video.play()
    else video.pause()
  }

  function changeVolume(value: number) {
    const video = videoRef.current
    if (!video) return
    video.volume = value
    video.muted = value === 0
  }

  function toggleMute() {
    const video = videoRef.current
    if (!video) return
    // Desmutar com o volume em 0 não faria som nenhum: volta para um volume audível.
    if (video.muted && video.volume === 0) video.volume = 0.5
    video.muted = !video.muted
  }

  function changeRate(value: number) {
    const video = videoRef.current
    if (video) video.playbackRate = value // o onRateChange atualiza o estado e salva a preferência
    setMenu(null)
  }

  function changeQuality(index: number) {
    const hls = hlsRef.current
    // currentLevel troca já (descarta o que estava no buffer); -1 devolve o controle para o automático.
    if (hls) hls.currentLevel = index
    setSelectedQuality(index)
    setMenu(null)
  }

  function toggleFullscreen() {
    if (document.fullscreenElement) void document.exitFullscreen()
    else void containerRef.current?.requestFullscreen()
  }

  // Depois de soltar um slider, tira o foco dele: assim as setas voltam a avançar/voltar o vídeo.
  function releaseFocus() {
    if (document.activeElement instanceof HTMLElement) document.activeElement.blur()
  }

  const shownTime = scrubTime ?? currentTime
  const controlsVisible = !playing || active || menu !== null
  const qualityLabel =
    selectedQuality === -1
      ? `Auto${playingHeight ? ` (${playingHeight}p)` : ''}`
      : `${qualities.find(q => q.index === selectedQuality)?.height ?? ''}p`

  return (
    <Box sx={{ bgcolor: '#000', display: 'flex', justifyContent: 'center' }}>
      <Box
        ref={containerRef}
        onMouseMove={showControls}
        onMouseLeave={() => playing && setActive(false)}
        sx={{
          position: 'relative',
          width: '100%',
          aspectRatio: '16 / 9',
          maxWidth: fullscreen ? 'none' : `calc((100vh - ${CHROME_HEIGHT}px) * 16 / 9)`,
          bgcolor: '#000',
          overflow: 'hidden',
          cursor: controlsVisible ? 'default' : 'none',
          userSelect: 'none',
        }}
      >
        <Box
          component="video"
          ref={videoRef}
          playsInline
          // Sem o menu do botão direito do navegador ("Salvar vídeo como", "Copiar endereço do vídeo").
          onContextMenu={(event: MouseEvent) => event.preventDefault()}
          onClick={togglePlay}
          onDoubleClick={toggleFullscreen}
          onPlay={() => {
            setPlaying(true)
            setStarted(true)
            showControls()
          }}
          onPause={() => setPlaying(false)}
          onWaiting={() => setWaiting(true)}
          onPlaying={() => setWaiting(false)}
          onCanPlay={() => setWaiting(false)}
          onTimeUpdate={event => setCurrentTime(event.currentTarget.currentTime)}
          onDurationChange={event => setDuration(event.currentTarget.duration)}
          onVolumeChange={event => {
            const video = event.currentTarget
            setVolume(video.volume)
            setMuted(video.muted)
            playerPrefs.saveVolume(video.volume)
          }}
          onRateChange={event => {
            setRate(event.currentTarget.playbackRate)
            playerPrefs.saveRate(event.currentTarget.playbackRate)
          }}
          onError={() => {
            // Com o hls.js os erros chegam pelo Hls.Events.ERROR. Aqui só sobra o HLS nativo do Safari,
            // que não diz o status HTTP (401, 404...): mensagem genérica.
            if (!hlsRef.current && canPlayHls) {
              setWaiting(false)
              setError('Não foi possível carregar o vídeo. Recarregue a página ou entre de novo na sua conta.')
            }
          }}
          sx={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'contain', display: 'block' }}
        />

        {waiting && !error && (
          <Box sx={{ position: 'absolute', inset: 0, display: 'grid', placeItems: 'center', pointerEvents: 'none' }}>
            <CircularProgress sx={{ color: 'common.white' }} />
          </Box>
        )}

        {!started && !waiting && !error && (
          <Box sx={{ position: 'absolute', inset: 0, display: 'grid', placeItems: 'center', pointerEvents: 'none' }}>
            <Box
              sx={{
                width: 76,
                height: 76,
                display: 'grid',
                placeItems: 'center',
                borderRadius: '50%',
                bgcolor: 'primary.main',
                color: 'primary.contrastText',
                boxShadow: '0 12px 40px -8px rgba(255, 70, 85, 0.6)',
              }}
            >
              <PlayerIcon name="play" size={34} />
            </Box>
          </Box>
        )}

        {seekFeedback && (
          <Box
            // key nova a cada seta: a animação recomeça mesmo apertando várias vezes seguidas.
            key={seekFeedback.id}
            sx={{
              position: 'absolute',
              top: '50%',
              [seekFeedback.delta > 0 ? 'right' : 'left']: '12%',
              transform: 'translateY(-50%)',
              px: 2,
              py: 1,
              borderRadius: 1,
              bgcolor: 'rgba(0, 0, 0, 0.6)',
              color: 'common.white',
              fontWeight: 600,
              pointerEvents: 'none',
              animation: `seek-feedback 650ms ${ease.out} forwards`,
              '@keyframes seek-feedback': {
                from: { opacity: 1 },
                '60%': { opacity: 1 },
                to: { opacity: 0 },
              },
            }}
          >
            {seekFeedback.delta > 0 ? `+${SEEK_STEP}s` : `−${SEEK_STEP}s`}
          </Box>
        )}

        {error && (
          <Stack
            spacing={1}
            sx={{ position: 'absolute', inset: 0, alignItems: 'center', justifyContent: 'center', px: 3, textAlign: 'center', bgcolor: '#0b0c0e' }}
          >
            <Typography sx={{ fontWeight: 600 }}>{error}</Typography>
          </Stack>
        )}

        {!error && (
          <Box
            sx={{
              position: 'absolute',
              left: 0,
              right: 0,
              bottom: 0,
              px: { xs: 1, sm: 2 },
              pt: 5,
              pb: 1,
              background: 'linear-gradient(to top, rgba(0, 0, 0, 0.85), rgba(0, 0, 0, 0))',
              opacity: controlsVisible ? 1 : 0,
              transform: controlsVisible ? 'none' : 'translateY(8px)',
              transition: `opacity 200ms ${ease.out}, transform 200ms ${ease.out}`,
              pointerEvents: controlsVisible ? 'auto' : 'none',
            }}
          >
            <Slider
              aria-label="Posição do vídeo"
              size="small"
              min={0}
              max={duration || 1}
              step={0.1}
              value={shownTime}
              onChange={(_, value) => setScrubTime(value as number)}
              onChangeCommitted={(_, value) => {
                if (videoRef.current) videoRef.current.currentTime = value as number
                setScrubTime(null)
                releaseFocus()
              }}
              getAriaValueText={formatTime}
              sx={{
                py: 1,
                color: 'primary.main',
                '& .MuiSlider-rail': { bgcolor: 'rgba(255, 255, 255, 0.35)' },
                '& .MuiSlider-thumb': { width: 12, height: 12, transition: 'none' },
                '& .MuiSlider-track': { transition: 'none' },
              }}
            />

            <Stack direction="row" spacing={0.5} sx={{ alignItems: 'center', color: 'common.white' }}>
              <ControlButton label={playing ? 'Pausar' : 'Reproduzir'} onClick={togglePlay}>
                <PlayerIcon name={playing ? 'pause' : 'play'} />
              </ControlButton>

              <ControlButton label={muted || volume === 0 ? 'Ativar som' : 'Silenciar'} onClick={toggleMute}>
                <PlayerIcon name={muted || volume === 0 ? 'muted' : 'volume'} />
              </ControlButton>
              <Slider
                aria-label="Volume"
                size="small"
                min={0}
                max={1}
                step={0.05}
                value={muted ? 0 : volume}
                onChange={(_, value) => changeVolume(value as number)}
                onChangeCommitted={releaseFocus}
                sx={{ width: { xs: 56, sm: 88 }, mx: 1, color: 'common.white' }}
              />

              <Typography variant="body2" sx={{ ml: 1, fontVariantNumeric: 'tabular-nums', whiteSpace: 'nowrap' }}>
                {formatTime(shownTime)} / {formatTime(duration)}
              </Typography>

              <Box sx={{ flex: 1 }} />

              <Button
                size="small"
                aria-label="Velocidade de reprodução"
                aria-haspopup="menu"
                onClick={event => setMenu({ kind: 'rate', anchor: event.currentTarget })}
                sx={{ color: 'common.white', minWidth: 0, px: 1, fontVariantNumeric: 'tabular-nums' }}
              >
                {formatRate(rate)}
              </Button>

              {qualities.length > 0 && (
                <Button
                  size="small"
                  aria-label="Qualidade do vídeo"
                  aria-haspopup="menu"
                  onClick={event => setMenu({ kind: 'quality', anchor: event.currentTarget })}
                  sx={{ color: 'common.white', minWidth: 0, px: 1, whiteSpace: 'nowrap' }}
                >
                  {qualityLabel}
                </Button>
              )}

              <ControlButton label={fullscreen ? 'Sair da tela cheia' : 'Tela cheia'} onClick={toggleFullscreen}>
                <PlayerIcon name={fullscreen ? 'exitFullscreen' : 'fullscreen'} />
              </ControlButton>
            </Stack>
          </Box>
        )}

        {/* disablePortal: o menu fica dentro do player, senão some quando o player está em tela cheia */}
        <Menu
          anchorEl={menu?.anchor}
          open={menu !== null}
          onClose={() => setMenu(null)}
          disablePortal
          anchorOrigin={{ vertical: 'top', horizontal: 'center' }}
          transformOrigin={{ vertical: 'bottom', horizontal: 'center' }}
        >
          {menu?.kind === 'rate' &&
            PLAYBACK_RATES.map(value => (
              <MenuItem key={value} selected={value === rate} onClick={() => changeRate(value)}>
                {formatRate(value)}
              </MenuItem>
            ))}
          {menu?.kind === 'quality' && [
            <MenuItem key="auto" selected={selectedQuality === -1} onClick={() => changeQuality(-1)}>
              Automática
            </MenuItem>,
            ...qualities.map(quality => (
              <MenuItem key={quality.index} selected={quality.index === selectedQuality} onClick={() => changeQuality(quality.index)}>
                {quality.height}p
              </MenuItem>
            )),
          ]}
        </Menu>
      </Box>
    </Box>
  )
}

function ControlButton({ label, onClick, children }: { label: string; onClick: () => void; children: ReactNode }) {
  return (
    <Tooltip title={label} disableInteractive slotProps={{ popper: { disablePortal: true } }}>
      <IconButton aria-label={label} onClick={onClick} sx={{ color: 'common.white' }}>
        {children}
      </IconButton>
    </Tooltip>
  )
}

// 75 -> "1:15"; 3725 -> "1:02:05".
function formatTime(seconds: number) {
  if (!Number.isFinite(seconds) || seconds < 0) return '0:00'
  const total = Math.floor(seconds)
  const h = Math.floor(total / 3600)
  const m = Math.floor((total % 3600) / 60)
  const s = String(total % 60).padStart(2, '0')
  return h > 0 ? `${h}:${String(m).padStart(2, '0')}:${s}` : `${m}:${s}`
}

// 1 -> "1x"; 1.25 -> "1,25x" (vírgula, padrão brasileiro).
function formatRate(value: number) {
  return `${String(value).replace('.', ',')}x`
}
