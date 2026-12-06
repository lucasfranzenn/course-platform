import { Box, Container, Link, Stack, Typography } from '@mui/material'
import { Navigate, Link as RouterLink, useNavigate } from 'react-router'
import LoginForm from '../features/account/LoginForm'
import { useCurrentUser } from '../features/account/useAccount'

export default function LoginPage() {
  const navigate = useNavigate()
  const { data: currentUser } = useCurrentUser()

  // Já logado não tem o que fazer aqui. O perfil é a página principal de quem está logado.
  if (currentUser) return <Navigate to="/profile" replace />

  return (
    <Container maxWidth="xs" sx={{ py: 10 }}>
      <Stack spacing={3}>
        <Box>
          <Typography variant="h3" component="h1">Entrar</Typography>
          <Typography color="text.secondary" sx={{ mt: 1 }}>
            Acesse seus cursos.
          </Typography>
        </Box>

        <LoginForm onSuccess={() => navigate('/profile')} />

        <Typography color="text.secondary" sx={{ textAlign: 'center' }}>
          Ainda não tem conta?{' '}
          <Link component={RouterLink} to="/register">Criar conta</Link>
        </Typography>
      </Stack>
    </Container>
  )
}
