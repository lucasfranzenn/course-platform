import { zodResolver } from '@hookform/resolvers/zod'
import { Alert, Box, Button, Paper, Stack, TextField, Typography } from '@mui/material'
import { useForm } from 'react-hook-form'
import { cwx, fonts, nk, type } from '../../styles/nunaki'
import { muiField } from '../../lib/forms'
import { getProblem, setServerErrors } from '../../lib/problemDetails'
import { promoteAdminSchema, type PromoteAdminSchema } from '../../schemas/adminSchemas'
import { usePromoteAdmin } from './useAdmins'

export default function PromoteAdminForm() {
  const promote = usePromoteAdmin()

  const { register, handleSubmit, setError, reset, formState: { errors } } = useForm<PromoteAdminSchema>({
    resolver: zodResolver(promoteAdminSchema),
    defaultValues: { email: '' },
  })

  const onSubmit = (data: PromoteAdminSchema) =>
    promote.mutate(data, {
      // Limpa o campo para a próxima promoção; a mensagem de sucesso usa o promote.data.
      onSuccess: () => reset(),
      onError: error => {
        // 404 = não existe conta com esse e-mail. É o erro mais comum aqui, então ganha mensagem própria no campo.
        if (getProblem(error)?.status === 404) {
          setError('email', { message: 'Nenhuma conta com esse e-mail. A pessoa precisa se cadastrar antes.' })
          return
        }
        setServerErrors(error, setError, ['email'], 'Não foi possível promover. Tente novamente.')
      },
    })

  return (
    <Paper sx={{ p: cwx(1.5, 20) }}>
      <Stack spacing={2} component="form" onSubmit={handleSubmit(onSubmit)} noValidate>
        <Box>
          <Typography sx={{ ...type.eyebrow, fontSize: 10, color: nk.ink60 }}>Novo acesso</Typography>
          <Typography component="h2" sx={{ ...type.cardTitle, fontFamily: fonts.sans, mt: 0.5 }}>
            Promover a admin
          </Typography>
        </Box>
        <Typography variant="body2" color="text.secondary">
          Informe o e-mail de uma conta já cadastrada. O novo admin poderá gerenciar os cursos.
        </Typography>

        {errors.root?.server && <Alert severity="error">{errors.root.server.message}</Alert>}
        {promote.isSuccess && (
          <Alert severity="success">{promote.data.displayName} agora é admin.</Alert>
        )}

        <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} sx={{ alignItems: { sm: 'flex-start' } }}>
          <TextField
            label="E-mail"
            type="email"
            autoComplete="off"
            fullWidth
            {...muiField(register('email'))}
            error={!!errors.email}
            helperText={errors.email?.message}
          />
          {/* Altura do TextField: o botão fica alinhado com o campo mesmo quando aparece o helperText */}
          <Button type="submit" variant="contained" loading={promote.isPending} sx={{ flexShrink: 0, height: 56 }}>
            Promover
          </Button>
        </Stack>
      </Stack>
    </Paper>
  )
}
