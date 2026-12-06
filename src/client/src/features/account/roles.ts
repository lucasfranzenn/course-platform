import type { User } from '../../types/user'

// Mesmos nomes de Course.Domain/Constants/Roles.cs. Se mudar lá, mude aqui também.
export const Roles = {
  Admin: 'Admin',
  Owner: 'Owner',
} as const

// Só decide o que MOSTRAR na tela. Quem barra de verdade é a API (policy Admin nos endpoints).
export function isAdmin(user: User | null | undefined) {
  return !!user?.roles.includes(Roles.Admin)
}

// Owner = admin original (criado pelo AdminSeeder). Só ele promove e rebaixa admins.
export function isOwner(user: User | null | undefined) {
  return !!user?.roles.includes(Roles.Owner)
}
