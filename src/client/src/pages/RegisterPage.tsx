import { Box, Container, Link, Stack, Typography } from '@mui/material'
import { Navigate, Link as RouterLink, useNavigate } from 'react-router'
import RegisterForm from '../features/account/RegisterForm'
import { useCurrentUser } from '../features/account/useAccount'

export default function RegisterPage() {
  const navigate = useNavigate()
  const { data: currentUser } = useCurrentUser()

  if (currentUser) return <Navigate to="/courses" replace />

  return (
    <Container maxWidth="xs" sx={{ py: 10 }}>
      <Stack spacing={3}>
        <Box>
          <Typography variant="h3" component="h1">Criar conta</Typography>
          <Typography color="text.secondary" sx={{ mt: 1 }}>
            Cadastre-se para assinar e acessar os cursos.
          </Typography>
        </Box>

        <RegisterForm
          onSuccess={() => navigate('/courses')}
          onAutoLoginFailed={() => navigate('/login')} // conta criada; só o login automático falhou
        />

        <Typography color="text.secondary" sx={{ textAlign: 'center' }}>
          Já tem conta?{' '}
          <Link component={RouterLink} to="/login">Entrar</Link>
        </Typography>
      </Stack>
    </Container>
  )
}
