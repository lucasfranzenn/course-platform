import { Container, Typography } from '@mui/material'

// Placeholder: o login (Identity/cookies) ainda não existe na API.
export default function LoginPage() {
  return (
    <Container maxWidth="sm" sx={{ py: 10 }}>
      <Typography variant="h3" component="h1">Entrar</Typography>
      <Typography color="text.secondary" sx={{ mt: 2 }}>
        O login ainda está sendo construído.
      </Typography>
    </Container>
  )
}
