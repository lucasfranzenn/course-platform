import { config } from '../../lib/config'

// Endereço do índice HLS da aula. Não é segredo: a API só entrega os arquivos para quem manda
// o cookie de login de um usuário com role. Copiado para outra pessoa, devolve 401.
export function lessonVideoUrl(courseId: number, moduleId: number, lessonId: number) {
  const base = config.apiUrl.replace(/\/+$/, '') // o .env pode ter "/api/" com barra no fim
  return `${base}/courses/${courseId}/modules/${moduleId}/lessons/${lessonId}/video/master.m3u8`
}
