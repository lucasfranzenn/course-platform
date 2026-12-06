import { Alert, Box, Button, Chip, CircularProgress, Paper, Stack, Typography } from '@mui/material'
import { Link as RouterLink } from 'react-router'
import { formatDate } from '../../utils/formatDate'
import { describeSubscriptionStatus, hasUpcomingCharge } from './subscriptionStatus'
import { useSubscription } from './useSubscription'

type SubscriptionCardProps = {
  userId: string
}

// Bloco "Assinatura" do perfil: status e próxima cobrança.
// O estado vem do nosso banco, que o webhook do Stripe mantém atualizado.
export default function SubscriptionCard({ userId }: SubscriptionCardProps) {
  const { data: subscription, isPending, isError } = useSubscription(userId)

  return (
    <Paper sx={{ p: 3 }}>
      <Stack spacing={2}>
        <Typography variant="h5" component="h2">Assinatura</Typography>

        {isPending ? (
          <Box sx={{ display: 'flex', justifyContent: 'center', py: 2 }}>
            <CircularProgress size={28} />
          </Box>
        ) : isError ? (
          <Alert severity="error">Não foi possível carregar sua assinatura. Tente de novo mais tarde.</Alert>
        ) : !subscription ? (
          <>
            <Typography color="text.secondary">Você ainda não tem uma assinatura.</Typography>
            <Box>
              <Button component={RouterLink} to="/checkout" variant="contained">Assinar</Button>
            </Box>
          </>
        ) : (
          <>
            <Box>
              <Typography variant="body2" color="text.secondary">Status</Typography>
              <Chip
                label={describeSubscriptionStatus(subscription.status).label}
                color={describeSubscriptionStatus(subscription.status).color}
                size="small"
                sx={{ mt: 0.5 }}
              />
            </Box>

            {hasUpcomingCharge(subscription.status) && subscription.currentPeriodEnd && (
              <Box>
                <Typography variant="body2" color="text.secondary">Próxima cobrança</Typography>
                <Typography>{formatDate(subscription.currentPeriodEnd)}</Typography>
              </Box>
            )}

            {/* PastDue ainda dá acesso (período de tolerância), mas o aluno precisa saber que a cobrança falhou. */}
            {subscription.status === 'PastDue' && (
              <Alert severity="warning">
                Não conseguimos cobrar a renovação. Vamos tentar de novo nos próximos dias e,
                enquanto isso, seus cursos continuam liberados.
              </Alert>
            )}

            {/* Sem acesso (cancelada, não paga...): o caminho de volta é assinar de novo. */}
            {!subscription.grantsAccess && (
              <Box>
                <Button component={RouterLink} to="/checkout" variant="contained">Assinar de novo</Button>
              </Box>
            )}
          </>
        )}
      </Stack>
    </Paper>
  )
}
