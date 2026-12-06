import { z } from 'zod'

// Promove pelo e-mail: a pessoa precisa já ter criado a conta (POST /api/admins).
export const promoteAdminSchema = z.object({
  email: z.email('Informe um e-mail válido'),
})

export type PromoteAdminSchema = z.infer<typeof promoteAdminSchema>
