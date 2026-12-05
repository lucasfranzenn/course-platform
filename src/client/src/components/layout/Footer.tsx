import { Box, Container, Typography } from '@mui/material'
import { config } from '../../lib/config'

export default function Footer() {
  return (
    <Box component="footer" sx={{ borderTop: 1, borderColor: 'divider', py: 4, mt: 'auto' }}>
      <Container maxWidth="lg">
        <Typography variant="body2" color="text.secondary">
          © {new Date().getFullYear()} {config.appName}. Todos os direitos reservados.
        </Typography>
        <Typography variant="body2" color="text.secondary">
          Não afiliado à Riot Games. Valorant é marca registrada da Riot Games, Inc.
        </Typography>
      </Container>
    </Box>
  )
}
