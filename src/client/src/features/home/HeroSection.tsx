import { Box, Button, Container, Stack, Typography } from '@mui/material'

// Primeira dobra: promessa + CTA principal (rola até o plano) + CTA secundário (rola até "o que você aprende").
export default function HeroSection() {
  return (
    <Box component="section" id="inicio" sx={{ py: { xs: 10, md: 16 }, scrollMarginTop: 64 }}>
      <Container maxWidth="md" sx={{ textAlign: 'center' }}>
        <Typography
          variant="h2"
          component="h1"
          sx={{ fontSize: { xs: '2.4rem', md: '3.6rem' }, lineHeight: 1.08 }}
        >
          Sua mira não é o problema.{' '}
          <Box component="span" sx={{ color: 'primary.main' }}>
            Sua rotina é.
          </Box>
        </Typography>

        <Typography
          color="text.secondary"
          sx={{ fontSize: { xs: '1.05rem', md: '1.25rem' }, mt: 3, maxWidth: 620, mx: 'auto' }}
        >
          Uma assinatura, todos os cursos de Valorant: fundamentos, mapas, agentes e a rotina de
          treino que separa quem fica parado no elo de quem sobe.
        </Typography>

        <Stack
          direction={{ xs: 'column', sm: 'row' }}
          spacing={2}
          sx={{ justifyContent: 'center', mt: 5 }}
        >
          <Button href="#plano" variant="contained" size="large">
            Começar agora
          </Button>
          <Button href="#o-que-voce-aprende" variant="outlined" color="inherit" size="large">
            Saber mais
          </Button>
        </Stack>
      </Container>
    </Box>
  )
}
