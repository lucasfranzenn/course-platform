import { Button, Card, CardContent, Container, Typography } from '@mui/material'

// Ponte entre o conteúdo e o plano: para quem já se convenceu, leva direto à assinatura.
export default function CtaSection() {
  return (
    <Container component="section" maxWidth="md" sx={{ py: { xs: 4, md: 6 } }}>
      <Card>
        <CardContent sx={{ p: { xs: 4, md: 6 }, textAlign: 'center' }}>
          <Typography variant="h4" component="h2">
            Pronto para subir de elo?
          </Typography>
          <Typography color="text.secondary" sx={{ mt: 2, mb: 4 }}>
            Uma assinatura libera todos os cursos. Você assiste no seu ritmo.
          </Typography>
          <Button href="#plano" variant="contained" size="large">
            Quero evoluir
          </Button>
        </CardContent>
      </Card>
    </Container>
  )
}
