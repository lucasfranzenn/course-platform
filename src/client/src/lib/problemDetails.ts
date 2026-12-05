import { isAxiosError } from 'axios'
import type { FieldValues, Path, UseFormSetError } from 'react-hook-form'

// Formato dos erros da API (ProblemDetails / ValidationProblemDetails do ASP.NET).
export type ProblemDetails = {
  status?: number
  title?: string
  detail?: string
  errors?: Record<string, string[]> // só nos 400 de validação; chaves em camelCase ("email", "password")
}

// Extrai o ProblemDetails de um erro do axios. null = não chegou resposta da API (rede, CORS, API fora).
export function getProblem(error: unknown): ProblemDetails | null {
  if (!isAxiosError<ProblemDetails>(error) || !error.response) return null
  return { ...error.response.data, status: error.response.status }
}

// Coloca os erros de validação da API nos campos do formulário.
// Campo que o form não conhece (ex.: "general") ou erro sem "errors" vai para root.server.
export function setServerErrors<T extends FieldValues>(
  error: unknown,
  setError: UseFormSetError<T>,
  fields: readonly Path<T>[],
  fallbackMessage: string,
) {
  const errors = getProblem(error)?.errors
  if (!errors) {
    setError('root.server', { message: fallbackMessage })
    return
  }

  for (const [key, messages] of Object.entries(errors)) {
    const field = fields.find(name => name === key)
    setError(field ?? 'root.server', { message: messages.join(' ') })
  }
}
