import { Button, Container, Stack, Typography } from '@mui/material'
import { Link } from 'react-router'

export default function NotFoundPage() {
  return (
    <Container maxWidth="lg" sx={{ py: 10 }}>
      <Stack spacing={2} sx={{ alignItems: 'flex-start' }}>
        <Typography variant="h3" component="h1">Página não encontrada</Typography>
        <Typography color="text.secondary">O endereço que você abriu não existe.</Typography>
        <Button component={Link} to="/" variant="contained">Voltar ao início</Button>
      </Stack>
    </Container>
  )
}
