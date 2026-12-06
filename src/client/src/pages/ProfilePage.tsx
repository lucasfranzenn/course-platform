import { Box, CircularProgress, Container, Paper, Stack, Typography } from '@mui/material'
import { Navigate } from 'react-router'
import { isAdmin } from '../features/account/roles'
import { useCurrentUser } from '../features/account/useAccount'

// Versão inicial: só mostra os dados da conta. Editar perfil e assinatura vêm depois.
export default function ProfilePage() {
  const { data: user, isPending } = useCurrentUser()

  // Ainda perguntando à API se tem alguém logado: não dá para decidir nada.
  if (isPending)
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', py: 10 }}>
        <CircularProgress />
      </Box>
    )

  if (!user) return <Navigate to="/login" replace />

  const details = [
    { label: 'Nome', value: user.displayName },
    { label: 'E-mail', value: user.email },
    { label: 'Tipo de conta', value: isAdmin(user) ? 'Administrador' : 'Aluno' },
  ]

  return (
    <Container maxWidth="sm" sx={{ py: 10 }}>
      <Stack spacing={3}>
        <Typography variant="h3" component="h1">Meu perfil</Typography>

        <Paper sx={{ p: 3 }}>
          <Stack spacing={2}>
            {details.map(item => (
              <Box key={item.label}>
                <Typography variant="body2" color="text.secondary">{item.label}</Typography>
                <Typography>{item.value}</Typography>
              </Box>
            ))}
          </Stack>
        </Paper>
      </Stack>
    </Container>
  )
}
