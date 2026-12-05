import { Box, Button, Card, CardContent, Container, Divider, Stack, Typography } from '@mui/material'
import { Link } from 'react-router'
import { config } from '../../lib/config'
import { formatCurrency } from '../../utils/formatCurrency'

// Plano único: uma assinatura dá acesso a todos os cursos.
const plan = {
  // definir o preço mensal. Enquanto for null, o card mostra "Em breve".
  monthlyPrice: 199 as number | null,
  benefits: [
    'Acesso a todos os cursos da plataforma',
    'Novas aulas incluídas, sem custo extra',
    'Assista no seu ritmo, quantas vezes quiser',
    'Cancele quando quiser',
  ],
}

export default function PlanSection() {
  return (
    <Box component="section" id="plano" sx={{ py: { xs: 8, md: 12 }, scrollMarginTop: 64 }}>
      <Container maxWidth="sm">
        <Typography variant="h3" component="h2" sx={{ textAlign: 'center' }}>
          Um plano, todos os cursos
        </Typography>
        <Typography color="text.secondary" sx={{ textAlign: 'center', mt: 2, mb: 6 }}>
          Sem pagar curso por curso: assine uma vez e libere tudo.
        </Typography>

        <Card sx={{ borderColor: 'primary.main' }}>
          <CardContent sx={{ p: { xs: 4, md: 5 } }}>
            <Typography variant="overline" color="primary.main">
              {config.appName}
            </Typography>

            <Box sx={{ my: 2 }}>
              {plan.monthlyPrice === null ? (
                <Typography variant="h3" component="p">Em breve</Typography>
              ) : (
                <Typography variant="h3" component="p">
                  {formatCurrency(plan.monthlyPrice)}
                  <Typography component="span" color="text.secondary" sx={{ ml: 1 }}>
                    /mês
                  </Typography>
                </Typography>
              )}
            </Box>

            <Divider sx={{ my: 3 }} />

            <Stack component="ul" spacing={1.5} sx={{ listStyle: 'none', p: 0, m: 0 }}>
              {plan.benefits.map(benefit => (
                <Typography component="li" key={benefit} sx={{ display: 'flex', gap: 1.5 }}>
                  <Box component="span" sx={{ color: 'warning.main' }}>✓</Box>
                  {benefit}
                </Typography>
              ))}
            </Stack>

            {/* Fluxo: criar conta / entrar -> checkout do Stripe. Por enquanto só leva ao login. */}
            <Button component={Link} to="/login" variant="contained" size="large" fullWidth sx={{ mt: 4 }}>
              Assinar
            </Button>
          </CardContent>
        </Card>
      </Container>
    </Box>
  )
}
