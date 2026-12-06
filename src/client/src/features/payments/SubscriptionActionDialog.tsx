import { Alert, Button, Dialog, DialogActions, DialogContent, DialogContentText, DialogTitle } from '@mui/material'
import type { Subscription } from '../../types/payment'
import { formatDate } from '../../utils/formatDate'
import { useSubscriptionAction } from './useSubscription'

// Só as ações que pedem confirmação. Renovar não pede: não tira nada do aluno.
export type ConfirmableAction = 'pause' | 'cancel'

type Props = {
  action: ConfirmableAction
  subscription: Subscription
  userId: string
  onClose: () => void
}

// Confirmação antes de pausar ou cancelar. O texto deixa claro até quando o aluno ainda tem acesso.
export default function SubscriptionActionDialog({ action, subscription, userId, onClose }: Props) {
  const subscriptionAction = useSubscriptionAction(userId)
  const periodEnd = subscription.currentPeriodEnd ? formatDate(subscription.currentPeriodEnd) : null
  const isPause = action === 'pause'

  return (
    <Dialog open onClose={subscriptionAction.isPending ? undefined : onClose} maxWidth="xs" fullWidth>
      <DialogTitle>{isPause ? 'Pausar assinatura?' : 'Cancelar assinatura?'}</DialogTitle>
      <DialogContent>
        <DialogContentText>
          {isPause ? (
            <>
              Não vamos cobrar a próxima mensalidade. Seus cursos continuam liberados
              {periodEnd ? <> até <strong>{periodEnd}</strong></> : ' até o fim do período pago'}, e até lá
              você pode renovar quando quiser.
            </>
          ) : (
            <>
              Você perde o acesso aos cursos <strong>agora</strong>
              {periodEnd && <>, mesmo com o período pago até {periodEnd}</>}. O valor dos dias restantes
              não é devolvido. Para voltar depois, é preciso assinar de novo.
            </>
          )}
        </DialogContentText>
        {subscriptionAction.isError && (
          <Alert severity="error" sx={{ mt: 2 }}>
            Não foi possível {isPause ? 'pausar' : 'cancelar'} a assinatura. Tente novamente.
          </Alert>
        )}
      </DialogContent>
      <DialogActions sx={{ px: 3, pb: 2 }}>
        <Button onClick={onClose} disabled={subscriptionAction.isPending} color="inherit">Voltar</Button>
        <Button
          color={isPause ? 'warning' : 'error'}
          variant="contained"
          loading={subscriptionAction.isPending}
          onClick={() => subscriptionAction.mutate(action, { onSuccess: onClose })}
        >
          {isPause ? 'Pausar' : 'Cancelar assinatura'}
        </Button>
      </DialogActions>
    </Dialog>
  )
}
