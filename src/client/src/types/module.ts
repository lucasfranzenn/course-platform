// Espelha o ModuleResponse da API (Course.Application/Modules/ModuleResponse.cs).
export type Module = {
  id: number
  courseId: number
  title: string
  order: number // começa em 1 e não tem buracos (a API renumera ao excluir)
  createdAt: string // DateTime chega como string ISO 8601 no JSON
}
