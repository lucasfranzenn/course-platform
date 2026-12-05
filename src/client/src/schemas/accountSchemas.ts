import { z } from 'zod'

// Validação no navegador: dá resposta na hora, sem ida à API.
// A API valida de novo (nunca confie só no client); os erros dela chegam pelo setServerErrors.

export const loginSchema = z.object({
  email: z.email('Informe um e-mail válido'),
  password: z.string().min(1, 'Informe a senha'),
  rememberMe: z.boolean(),
})

export type LoginSchema = z.infer<typeof loginSchema>

export const registerSchema = z
  .object({
    displayName: z.string().trim().min(1, 'Informe seu nome').max(100, 'Use no máximo 100 caracteres'),
    email: z.email('Informe um e-mail válido'),
    // Mesmas regras da API (IdentityExtensions.cs): se mudar lá, mude aqui também.
    // \p{Ll}, \p{Lu} e \p{Nd} (com a flag "u") aceitam acentos, como o char.IsLower/IsUpper/IsDigit do Identity.
    password: z
      .string()
      .min(8, 'A senha precisa ter pelo menos 8 caracteres')
      .regex(/\p{Ll}/u, 'A senha precisa ter pelo menos uma letra minúscula')
      .regex(/\p{Lu}/u, 'A senha precisa ter pelo menos uma letra maiúscula')
      .regex(/\p{Nd}/u, 'A senha precisa ter pelo menos um número'),
    confirmPassword: z.string(),
  })
  // Regra que envolve dois campos: fica no objeto, e o erro aparece no campo de confirmação.
  .refine(data => data.password === data.confirmPassword, {
    message: 'As senhas não conferem',
    path: ['confirmPassword'],
  })

export type RegisterSchema = z.infer<typeof registerSchema>
