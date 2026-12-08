import { isCancel } from 'axios'
import { useSyncExternalStore } from 'react'
import agent from '../../lib/agent'
import { getProblem } from '../../lib/problemDetails'
import { queryClient } from '../../lib/queryClient'
import type { Lesson } from '../../types/lesson'
import { withTimeLeft } from '../../utils/estimateSecondsLeft'
import { lessonKeys } from './useLessons'

// Envios de vídeo em andamento, por id da aula.
// Fica fora dos componentes (no nível do módulo) para o envio sobreviver ao dialog fechar
// e até a uma troca de página dentro do site: ao voltar para o conteúdo do curso, a barra continua lá.
export type VideoUpload =
  | { status: 'uploading'; fileName: string; fileSize: number; fraction: number; secondsLeft: number | null; cancel: () => void }
  | { status: 'failed'; fileName: string; message: string }

let uploads: ReadonlyMap<number, VideoUpload> = new Map()
const listeners = new Set<() => void>()

// Fechar ou recarregar a aba no meio de um envio perde o upload: o navegador pergunta antes.
const warnBeforeLeaving = (event: BeforeUnloadEvent) => event.preventDefault()
let warning = false

function syncLeaveWarning() {
  const anyUploading = [...uploads.values()].some(upload => upload.status === 'uploading')
  if (anyUploading === warning) return
  warning = anyUploading
  if (anyUploading) window.addEventListener('beforeunload', warnBeforeLeaving)
  else window.removeEventListener('beforeunload', warnBeforeLeaving)
}

// Troca o Map inteiro (em vez de alterar o atual): o useSyncExternalStore só re-renderiza quando a referência muda.
function setUpload(lessonId: number, upload: VideoUpload | undefined) {
  const next = new Map(uploads)
  if (upload) next.set(lessonId, upload)
  else next.delete(lessonId)
  uploads = next
  syncLeaveWarning()
  listeners.forEach(listener => listener())
}

function subscribe(listener: () => void) {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

// O envio da aula, ou undefined se não tem nenhum.
export function useVideoUpload(lessonId: number) {
  return useSyncExternalStore(subscribe, () => uploads.get(lessonId))
}

// Tira o aviso de falha da lista.
export function dismissVideoUpload(lessonId: number) {
  setUpload(lessonId, undefined)
}

type StartArgs = { courseId: number; moduleId: number; lessonId: number; file: File }

// Começa o envio e retorna na hora; quem quiser acompanhar usa useVideoUpload(lessonId).
// A API responde 202 assim que o arquivo chega; a conversão roda depois, no servidor,
// e a lista acompanha pelo videoStatus (Processing -> Ready/Failed) com o polling do useModuleLessons.
export function startVideoUpload({ courseId, moduleId, lessonId, file }: StartArgs) {
  const controller = new AbortController()
  const base = { status: 'uploading', fileName: file.name, fileSize: file.size, cancel: () => controller.abort() } as const
  setUpload(lessonId, { ...base, fraction: 0, secondsLeft: null })

  const onProgress = withTimeLeft((fraction, secondsLeft) => setUpload(lessonId, { ...base, fraction, secondsLeft }))

  const send = async () => {
    try {
      // O corpo é o próprio arquivo, sem multipart. Content-Type fixo: o file.type pode vir vazio.
      await agent.put<Lesson>(`/courses/${courseId}/modules/${moduleId}/lessons/${lessonId}/video`, file, {
        headers: { 'Content-Type': 'video/mp4' },
        onUploadProgress: event => {
          if (event.total) onProgress(event.loaded / event.total)
        },
        signal: controller.signal,
      })
      // Espera a lista recarregar (já com "Processando") antes de tirar a barra: assim não pisca o status antigo.
      await queryClient.invalidateQueries({ queryKey: lessonKeys.byModule(courseId, moduleId) })
      setUpload(lessonId, undefined)
    } catch (error) {
      if (isCancel(error)) {
        setUpload(lessonId, undefined)
        return
      }
      setUpload(lessonId, {
        status: 'failed',
        fileName: file.name,
        message:
          getProblem(error)?.errors?.file?.join(' ') ??
          'Não foi possível enviar o vídeo. A aula foi salva; envie de novo pelo botão "Editar / enviar vídeo".',
      })
    }
  }
  void send()
}
