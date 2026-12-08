import { Alert, Button, Dialog, DialogActions, DialogContent, DialogContentText, DialogTitle } from '@mui/material'
import type { Module } from '../../types/module'
import { useDeleteModule } from '../modules/useModules'

type Props = {
  courseId: number
  module: Module
  onClose: () => void
}

// Confirmação: o módulo sai com todas as aulas e os vídeos delas (cascata no banco + pastas apagadas na API).
export default function DeleteModuleDialog({ courseId, module, onClose }: Props) {
  const deleteModule = useDeleteModule(courseId)

  return (
    <Dialog open onClose={deleteModule.isPending ? undefined : onClose} maxWidth="xs" fullWidth>
      <DialogTitle>Excluir módulo?</DialogTitle>
      <DialogContent>
        <DialogContentText>
          A <strong>Seção {module.order}: {module.title}</strong> será excluída junto com todas as aulas e os vídeos dela.
          Os módulos seguintes sobem uma posição. Não dá para desfazer.
        </DialogContentText>
        {deleteModule.isError && (
          <Alert severity="error" sx={{ mt: 2 }}>Não foi possível excluir o módulo. Tente novamente.</Alert>
        )}
      </DialogContent>
      <DialogActions sx={{ px: 3, pb: 2 }}>
        <Button onClick={onClose} disabled={deleteModule.isPending} color="inherit">Cancelar</Button>
        <Button
          color="error"
          variant="contained"
          loading={deleteModule.isPending}
          onClick={() => deleteModule.mutate(module.id, { onSuccess: onClose })}
        >
          Excluir
        </Button>
      </DialogActions>
    </Dialog>
  )
}
