import { Alert, Box, Button, Chip, CircularProgress, Paper, Stack, Typography } from '@mui/material'
import { useState } from 'react'
import { Link as RouterLink } from 'react-router'
import { cwx, fonts, nk, type } from '../../styles/nunaki'
import { formatDate } from '../../utils/formatDate'
import SubscriptionActionDialog, { type ConfirmableAction } from './SubscriptionActionDialog'
import { describeSubscription, hasUpcomingCharge, isPausedUntilPeriodEnd } from './subscriptionStatus'
import { useSubscription, useSubscriptionAction } from './useSubscription'

type SubscriptionCardProps = {
  userId: string
}

// Rótulo mono (eyebrow do DESIGN.md) e linha com hairline em cima, como as linhas de dados do card da conta.
const label = { ...type.eyebrow, fontSize: 10, color: nk.ink60 }
const row = { pt: 1.5, borderTop: `1px solid ${nk.ink8}`, display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 1 }

// Bloco "Assinatura" do perfil: status, próxima cobrança e as ações (pausar, renovar, cancelar).
// O estado vem do nosso banco, que o webhook do Stripe mantém atualizado.
export default function SubscriptionCard({ userId }: SubscriptionCardProps) {
  const { data: subscription, isPending, isError } = useSubscription(userId)
  // Renovar não tem diálogo: a mutation fica aqui para o botão mostrar o loading e o erro.
  const resume = useSubscriptionAction(userId)
  // Qual confirmação está aberta (null = nenhuma).
  const [confirming, setConfirming] = useState<ConfirmableAction | null>(null)

  return (
    <Paper sx={{ p: cwx(1.5, 20) }}>
      <Stack spacing={2}>
        <Typography component="h2" sx={{ ...type.cardTitle, fontFamily: fonts.sans, m: 0 }}>
          Assinatura
        </Typography>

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
            <Box sx={row}>
              <Typography sx={label}>Status</Typography>
              <Chip
                label={describeSubscription(subscription).label}
                color={describeSubscription(subscription).color}
                size="small"
              />
            </Box>

            {hasUpcomingCharge(subscription) && subscription.currentPeriodEnd && (
              <Box sx={row}>
                <Typography sx={label}>Próxima cobrança</Typography>
                <Typography>{formatDate(subscription.currentPeriodEnd)}</Typography>
              </Box>
            )}

            {/* Pausada: não cobra mais, mas os cursos seguem liberados até o fim do período pago. */}
            {isPausedUntilPeriodEnd(subscription) && subscription.currentPeriodEnd && (
              <Box sx={row}>
                <Typography sx={label}>Acesso até</Typography>
                <Typography>{formatDate(subscription.currentPeriodEnd)}</Typography>
              </Box>
            )}

            {isPausedUntilPeriodEnd(subscription) && (
              <Alert severity="info">
                Sua assinatura está pausada e não será renovada. Se quiser continuar depois dessa data,
                é só renovar.
              </Alert>
            )}

            {/* PastDue ainda dá acesso (período de tolerância), mas o aluno precisa saber que a cobrança falhou. */}
            {subscription.status === 'PastDue' && (
              <Alert severity="warning">
                Não conseguimos cobrar a renovação. Vamos tentar de novo nos próximos dias e,
                enquanto isso, seus cursos continuam liberados.
              </Alert>
            )}

            {resume.isError && (
              <Alert severity="error">Não foi possível renovar a assinatura. Tente novamente.</Alert>
            )}

            {/* Os botões aparecem conforme a regra da API (canPause/canResume/canCancel). */}
            <Stack direction="row" spacing={1} useFlexGap sx={{ flexWrap: 'wrap' }}>
              {subscription.canResume && (
                <Button variant="contained" loading={resume.isPending} onClick={() => resume.mutate('resume')}>
                  Renovar assinatura
                </Button>
              )}
              {subscription.canPause && (
                <Button variant="outlined" color="warning" onClick={() => setConfirming('pause')}>
                  Pausar
                </Button>
              )}
              {subscription.canCancel && (
                <Button variant="text" color="error" onClick={() => setConfirming('cancel')}>
                  Cancelar assinatura
                </Button>
              )}

              {/* Sem acesso (cancelada, não paga...): o caminho de volta é assinar de novo. */}
              {!subscription.grantsAccess && (
                <Button component={RouterLink} to="/checkout" variant="contained">Assinar de novo</Button>
              )}
            </Stack>

            {confirming && (
              <SubscriptionActionDialog
                action={confirming}
                subscription={subscription}
                userId={userId}
                onClose={() => setConfirming(null)}
              />
            )}
          </>
        )}
      </Stack>
    </Paper>
  )
}
