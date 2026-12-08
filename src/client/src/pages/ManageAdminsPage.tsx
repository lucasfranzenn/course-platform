import { useState } from 'react'
import { Box, Button, Paper, Skeleton, Typography } from '@mui/material'
import { Navigate } from 'react-router'
import PageHeader from '../components/layout/PageHeader'
import { ErrorBand, PageSpinner } from '../components/layout/States'
import { isOwner } from '../features/account/roles'
import { useCurrentUser } from '../features/account/useAccount'
import AdminTabs from '../features/admin/AdminTabs'
import DemoteAdminDialog from '../features/admin/DemoteAdminDialog'
import PromoteAdminForm from '../features/admin/PromoteAdminForm'
import { useAdmins } from '../features/admin/useAdmins'
import { badge, cwx, fonts, nk, pagePad, type } from '../styles/nunaki'
import type { User } from '../types/user'

// "Lucas Franzen" → "LF"; um nome só → as duas primeiras letras.
function initials(name: string) {
  const parts = name.trim().split(/\s+/)
  const letters = parts.length > 1 ? parts[0][0] + parts[parts.length - 1][0] : parts[0].slice(0, 2)
  return letters.toUpperCase()
}

export default function ManageAdminsPage() {
  const { data: user, isPending: userPending } = useCurrentUser()
  const canManage = isOwner(user)
  const { data: admins = [], isPending, isError, refetch } = useAdmins(canManage)
  // Admin escolhido para rebaixar (abre o dialog de confirmação). null = fechado.
  const [demoting, setDemoting] = useState<User | null>(null)

  if (userPending) return <PageSpinner />

  if (!user) return <Navigate to="/login" replace />
  // Só o Owner promove e rebaixa (a API devolveria 403 nas escritas para qualquer outro).
  if (!canManage) return <Navigate to="/profile" replace />

  const countText = `${admins.length} ${admins.length === 1 ? 'admin' : 'admins'}`

  return (
    <Box sx={pagePad}>
      <AdminTabs />
      <PageHeader
        eyebrow={isPending || isError ? 'Admin · acessos' : `Admin · ${countText}`}
        title="Gerenciar admins."
        subtitle="Promova alunos a admin ou rebaixe admins a usuário comum."
      />

      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: { xs: 'minmax(0, 1fr)', md: 'minmax(0, 1fr) minmax(0, 1.2fr)' },
          gap: cwx(0.9, 12),
          alignItems: 'start',
        }}
      >
        <PromoteAdminForm />

        <Paper sx={{ p: cwx(1.5, 20) }}>
          <Typography sx={{ ...type.eyebrow, fontSize: 10, color: nk.ink60 }}>Quem administra</Typography>
          <Typography component="h2" sx={{ ...type.cardTitle, fontFamily: fonts.sans, mt: 0.5, mb: cwx(1, 12) }}>
            Admins atuais
          </Typography>

          {isPending ? (
            <Box aria-busy="true">
              {[0, 1, 2].map(i => (
                <Skeleton key={i} height={52} />
              ))}
            </Box>
          ) : isError ? (
            <ErrorBand message="Não foi possível carregar os admins." onRetry={() => refetch()} />
          ) : (
            <Box component="ul" sx={{ listStyle: 'none', p: 0, m: 0 }}>
              {admins.map(admin => {
                const adminIsOwner = isOwner(admin)
                return (
                  <Box
                    component="li"
                    key={admin.id}
                    sx={{ display: 'flex', alignItems: 'center', gap: 1.5, py: cwx(0.84, 12), borderTop: `1px solid ${nk.ink8}` }}
                  >
                    {/* Avatar redondo com as iniciais (raio 50%, DESIGN.md 1.8): tinta para o dono, cinza para os outros */}
                    <Box
                      aria-hidden
                      sx={{
                        width: 36,
                        height: 36,
                        flexShrink: 0,
                        borderRadius: '50%',
                        display: 'grid',
                        placeItems: 'center',
                        fontFamily: fonts.mono,
                        fontSize: 12,
                        bgcolor: adminIsOwner ? nk.ink : nk.card,
                        color: adminIsOwner ? nk.white : nk.ink,
                      }}
                    >
                      {initials(admin.displayName)}
                    </Box>
                    {/* minWidth 0: deixa o e-mail comprido cortar com reticências em vez de empurrar o botão */}
                    <Box sx={{ flexGrow: 1, minWidth: 0 }}>
                      <Typography noWrap sx={{ fontWeight: 600, fontSize: 15 }}>
                        {admin.displayName}
                        {admin.id === user.id && (
                          <Box component="span" sx={{ color: nk.ink60, fontWeight: 400 }}>
                            {' '}
                            (você)
                          </Box>
                        )}
                      </Typography>
                      <Typography variant="body2" color="text.secondary" noWrap>
                        {admin.email}
                      </Typography>
                    </Box>
                    {/* O Owner não pode perder o Admin (a API responde 409): no lugar do botão, só o selo. */}
                    {adminIsOwner ? (
                      <Box component="span" sx={badge}>
                        Dono
                      </Box>
                    ) : (
                      <Button size="small" color="error" onClick={() => setDemoting(admin)}>
                        Rebaixar
                      </Button>
                    )}
                  </Box>
                )
              })}
            </Box>
          )}
        </Paper>
      </Box>

      {demoting && <DemoteAdminDialog admin={demoting} onClose={() => setDemoting(null)} />}
    </Box>
  )
}
