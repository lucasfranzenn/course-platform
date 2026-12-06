import { useState } from 'react'
import { Alert, Box, Button, Chip, CircularProgress, Container, Divider, Paper, Stack, Typography } from '@mui/material'
import { Navigate } from 'react-router'
import { isOwner } from '../features/account/roles'
import { useCurrentUser } from '../features/account/useAccount'
import DemoteAdminDialog from '../features/admin/DemoteAdminDialog'
import PromoteAdminForm from '../features/admin/PromoteAdminForm'
import { useAdmins } from '../features/admin/useAdmins'
import type { User } from '../types/user'

export default function ManageAdminsPage() {
  const { data: user, isPending: userPending } = useCurrentUser()
  const canManage = isOwner(user)
  const { data: admins = [], isPending, isError, refetch } = useAdmins(canManage)
  // Admin escolhido para rebaixar (abre o dialog de confirmação). null = fechado.
  const [demoting, setDemoting] = useState<User | null>(null)

  if (userPending)
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', py: 10 }}>
        <CircularProgress />
      </Box>
    )

  if (!user) return <Navigate to="/login" replace />
  // Só o Owner promove e rebaixa (a API devolveria 403 nas escritas para qualquer outro).
  if (!canManage) return <Navigate to="/profile" replace />

  return (
    <Container maxWidth="md" sx={{ py: 6 }}>
      <Stack spacing={4}>
        <Box>
          <Typography variant="h3" component="h1">Gerenciar admins</Typography>
          <Typography color="text.secondary" sx={{ mt: 1 }}>
            Promova alunos a admin ou rebaixe admins a usuário comum.
          </Typography>
        </Box>

        <PromoteAdminForm />

        <Paper sx={{ p: 3 }}>
          <Typography variant="h6" component="h2" sx={{ mb: 2 }}>Admins atuais</Typography>

          {isPending ? (
            <Box sx={{ display: 'flex', justifyContent: 'center', py: 4 }}>
              <CircularProgress />
            </Box>
          ) : isError ? (
            <Alert severity="error" action={<Button color="inherit" size="small" onClick={() => refetch()}>Tentar de novo</Button>}>
              Não foi possível carregar os admins.
            </Alert>
          ) : (
            <Stack divider={<Divider flexItem />}>
              {admins.map(admin => {
                const adminIsOwner = isOwner(admin)
                return (
                  <Box key={admin.id} sx={{ display: 'flex', alignItems: 'center', gap: 2, py: 1.5 }}>
                    {/* minWidth 0: deixa o e-mail comprido cortar com reticências em vez de empurrar o botão */}
                    <Box sx={{ flexGrow: 1, minWidth: 0 }}>
                      <Typography noWrap>
                        {admin.displayName}
                        {admin.id === user.id && ' (você)'}
                      </Typography>
                      <Typography variant="body2" color="text.secondary" noWrap>{admin.email}</Typography>
                    </Box>
                    {/* O Owner não pode perder o Admin (a API responde 409): no lugar do botão, só a etiqueta. */}
                    {adminIsOwner ? (
                      <Chip label="Dono" size="small" color="primary" variant="outlined" />
                    ) : (
                      <Button size="small" color="error" onClick={() => setDemoting(admin)}>
                        Rebaixar
                      </Button>
                    )}
                  </Box>
                )
              })}
            </Stack>
          )}
        </Paper>
      </Stack>

      {demoting && <DemoteAdminDialog admin={demoting} onClose={() => setDemoting(null)} />}
    </Container>
  )
}
