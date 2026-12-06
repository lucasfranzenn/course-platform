import { Box, CircularProgress, Container, Paper, Stack, Typography } from '@mui/material'
import { Navigate } from 'react-router'
import { isAdmin, isStudent } from '../features/account/roles'
import { useCurrentUser } from '../features/account/useAccount'
import SubscriptionCard from '../features/payments/SubscriptionCard'

// Dados da conta e estado da assinatura. Editar perfil vem depois.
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
    // Sem assinatura ativa não é Aluno: é só "Usuário" (vê o catálogo, mas não abre os cursos).
    { label: 'Tipo de conta', value: isAdmin(user) ? 'Administrador' : isStudent(user) ? 'Aluno' : 'Usuário' },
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

        <SubscriptionCard userId={user.id} />
      </Stack>
    </Container>
  )
}
