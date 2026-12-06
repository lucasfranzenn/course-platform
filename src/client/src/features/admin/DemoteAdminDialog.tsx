import { Alert, Button, Dialog, DialogActions, DialogContent, DialogContentText, DialogTitle } from '@mui/material'
import { getProblem } from '../../lib/problemDetails'
import type { User } from '../../types/user'
import { useDemoteAdmin } from './useAdmins'

type Props = {
  admin: User
  onClose: () => void
}

function demoteErrorMessage(error: unknown) {
  switch (getProblem(error)?.status) {
    case 409: return 'O admin original não pode ser rebaixado.'
    case 404: return 'Esta pessoa já não é admin.'
    default: return 'Não foi possível rebaixar. Tente novamente.'
  }
}

export default function DemoteAdminDialog({ admin, onClose }: Props) {
  const demote = useDemoteAdmin()

  return (
    <Dialog open onClose={demote.isPending ? undefined : onClose} maxWidth="xs" fullWidth>
      <DialogTitle>Rebaixar a usuário?</DialogTitle>
      <DialogContent>
        <DialogContentText>
          <strong>{admin.displayName}</strong> ({admin.email}) deixa de ser admin e não poderá mais gerenciar cursos.
          A conta continua existindo como aluno. Pode levar até 1 minuto para o acesso ser cortado.
        </DialogContentText>
        {demote.isError && <Alert severity="error" sx={{ mt: 2 }}>{demoteErrorMessage(demote.error)}</Alert>}
      </DialogContent>
      <DialogActions sx={{ px: 3, pb: 2 }}>
        <Button onClick={onClose} disabled={demote.isPending} color="inherit">Cancelar</Button>
        <Button
          color="error"
          variant="contained"
          loading={demote.isPending}
          onClick={() => demote.mutate(admin.id, { onSuccess: onClose })}
        >
          Rebaixar
        </Button>
      </DialogActions>
    </Dialog>
  )
}
