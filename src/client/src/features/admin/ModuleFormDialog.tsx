import { zodResolver } from '@hookform/resolvers/zod'
import { Alert, Box, Button, Dialog, DialogActions, DialogContent, DialogTitle, Stack, TextField } from '@mui/material'
import { useForm } from 'react-hook-form'
import { muiField } from '../../lib/forms'
import { setServerErrors } from '../../lib/problemDetails'
import { moduleSchema, type ModuleSchema } from '../../schemas/contentSchemas'
import type { Module } from '../../types/module'
import { useCreateModule, useUpdateModule } from '../modules/useModules'

type Props = {
  courseId: number
  // Com módulo = renomear. Sem módulo = criar (entra no fim do curso).
  module?: Module
  onClose: () => void
}

export default function ModuleFormDialog({ courseId, module, onClose }: Props) {
  const createModule = useCreateModule(courseId)
  const updateModule = useUpdateModule(courseId)
  const isEdit = !!module
  const isPending = createModule.isPending || updateModule.isPending

  const { register, handleSubmit, setError, formState: { errors } } = useForm<ModuleSchema>({
    resolver: zodResolver(moduleSchema),
    defaultValues: { title: module?.title ?? '' },
  })

  const onError = (error: unknown) =>
    setServerErrors(error, setError, ['title'], 'Não foi possível salvar o módulo. Tente novamente.')

  const onSubmit = (data: ModuleSchema) => {
    if (module) updateModule.mutate({ id: module.id, data }, { onSuccess: onClose, onError })
    else createModule.mutate(data, { onSuccess: onClose, onError })
  }

  return (
    <Dialog open onClose={isPending ? undefined : onClose} fullWidth maxWidth="sm">
      <Box component="form" onSubmit={handleSubmit(onSubmit)} noValidate>
        <DialogTitle>{isEdit ? 'Renomear módulo' : 'Novo módulo'}</DialogTitle>
        <DialogContent>
          <Stack spacing={2} sx={{ pt: 1 }}>
            {errors.root?.server && <Alert severity="error">{errors.root.server.message}</Alert>}
            <TextField
              label="Título"
              autoFocus
              {...muiField(register('title'))}
              error={!!errors.title}
              helperText={errors.title?.message ?? (isEdit ? undefined : 'O módulo novo entra no fim do curso.')}
            />
          </Stack>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button onClick={onClose} disabled={isPending} color="inherit">Cancelar</Button>
          <Button type="submit" variant="contained" loading={isPending}>
            {isEdit ? 'Salvar' : 'Criar módulo'}
          </Button>
        </DialogActions>
      </Box>
    </Dialog>
  )
}
