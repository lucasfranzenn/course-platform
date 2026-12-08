import { Tab, Tabs } from '@mui/material'
import { Link, useLocation } from 'react-router'
import { cwx } from '../../styles/nunaki'
import { isOwner } from '../account/roles'
import { useCurrentUser } from '../account/useAccount'

/**
 * Navegação entre as páginas do admin, nos chips de filtro da Nunaki (ativo azul).
 * "Admins" só aparece para o Owner, o único que promove e rebaixa.
 */
export default function AdminTabs() {
  const { pathname } = useLocation()
  const { data: user } = useCurrentUser()
  // O conteúdo de um curso (/admin/courses/:id/content) fica dentro de "Cursos".
  const current = pathname.startsWith('/admin/admins') ? '/admin/admins' : '/admin/courses'

  return (
    <Tabs value={current} aria-label="Seções do admin" sx={{ mb: cwx(1.8, 20) }}>
      <Tab value="/admin/courses" label="Cursos" component={Link} to="/admin/courses" />
      {isOwner(user) && <Tab value="/admin/admins" label="Admins" component={Link} to="/admin/admins" />}
    </Tabs>
  )
}
