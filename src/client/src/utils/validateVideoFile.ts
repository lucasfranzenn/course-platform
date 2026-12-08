// Mesmas regras do UploadLessonVideoCommandValidator da API: .mp4 de até 5 GB.
// Conferir aqui evita esperar um upload de gigas só para a API recusar no fim.
export const MAX_VIDEO_BYTES = 5 * 1024 * 1024 * 1024

export function validateVideoFile(file: File): string | null {
  // Pelo nome e não pelo file.type: alguns sistemas deixam o tipo vazio para .mp4.
  if (!file.name.toLowerCase().endsWith('.mp4')) return 'Escolha um arquivo .mp4.'
  if (file.size === 0) return 'O arquivo está vazio.'
  if (file.size > MAX_VIDEO_BYTES) return 'O vídeo pode ter no máximo 5 GB.'
  return null
}
