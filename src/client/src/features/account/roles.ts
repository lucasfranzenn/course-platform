import type { User } from '../../types/user'

// Mesmos nomes de Course.Domain/Constants/Roles.cs.
export const Roles = {
  Admin: 'Admin',
  Owner: 'Owner',
  Student: 'Student',
} as const

// Só decide o que MOSTRAR na tela.
export function isAdmin(user: User | null | undefined) {
  return !!user?.roles.includes(Roles.Admin)
}

// Aluno = pagou a assinatura.
export function isStudent(user: User | null | undefined) {
  return !!user?.roles.includes(Roles.Student)
}

// Owner = admin original (criado pelo AdminSeeder). Só ele promove e rebaixa admins.
export function isOwner(user: User | null | undefined) {
  return !!user?.roles.includes(Roles.Owner)
}
