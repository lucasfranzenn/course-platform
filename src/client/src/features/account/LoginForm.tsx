import { useState } from 'react'
import { zodResolver } from '@hookform/resolvers/zod'
import { Alert, Box, Button, Checkbox, FormControlLabel, Stack, TextField } from '@mui/material'
import { Controller, useForm } from 'react-hook-form'
import { muiField } from '../../lib/forms'
import { getProblem } from '../../lib/problemDetails'
import { loginSchema, type LoginSchema } from '../../schemas/accountSchemas'
import { useLogin } from './useAccount'

// A API diferencia os casos pelo status (AccountEndpoints.LoginFailed); a mensagem em português é nossa.
function loginErrorMessage(error: unknown) {
  switch (getProblem(error)?.status) {
    case 401: return 'E-mail ou senha inválidos.'
    case 429: return 'Muitas tentativas erradas. Tente de novo em alguns minutos.'
    case 403: return 'Esta conta ainda não pode entrar.'
    default: return 'Não foi possível entrar agora. Tente novamente.'
  }
}

type LoginFormProps = {
  // O que fazer depois de entrar: a página de login navega; o checkout só segue para o pagamento.
  onSuccess?: () => void
}

// Formulário de login sem a "moldura" da página: usado no /login e na etapa de conta do /checkout.
export default function LoginForm({ onSuccess }: LoginFormProps) {
  const login = useLogin()
  // Estado só da tela, não do formulário: não vai para o zod nem para a API.
  const [showPassword, setShowPassword] = useState(false)

  const { register, control, handleSubmit, formState: { errors } } = useForm<LoginSchema>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: '', password: '', rememberMe: false },
  })

  const onSubmit = (data: LoginSchema) => login.mutate(data, { onSuccess })

  return (
    <Stack spacing={3} component="form" onSubmit={handleSubmit(onSubmit)} noValidate>
      {login.isError && <Alert severity="error">{loginErrorMessage(login.error)}</Alert>}

      <TextField
        label="E-mail"
        type="email"
        autoComplete="email"
        autoFocus
        {...muiField(register('email'))}
        error={!!errors.email}
        helperText={errors.email?.message}
      />
      <TextField
        label="Senha"
        type={showPassword ? 'text' : 'password'}
        autoComplete="current-password"
        {...muiField(register('password'))}
        error={!!errors.password}
        helperText={errors.password?.message}
      />
      {/* As duas checkboxes ficam juntas numa Box própria. Fora dela, o Stack zera a margem dos filhos
          e tirava o recuo negativo (-11px) que o FormControlLabel usa para alinhar o quadradinho na borda,
          por isso uma ficava mais para dentro que a outra. Aqui as duas recebem o mesmo tratamento. */}
      <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start', mt: '8px !important' }}>
        <FormControlLabel
          label="Mostrar senha"
          control={<Checkbox checked={showPassword} onChange={(_, checked) => setShowPassword(checked)} />}
        />
        {/* Checkbox do MUI não tem inputRef: o register não consegue ler o valor dele e mandava "on"
            em vez de true, o zod recusava e o envio parava em silêncio. O Controller trabalha com o boolean direto. */}
        <Controller
          name="rememberMe"
          control={control}
          render={({ field }) => (
            <FormControlLabel
              label="Manter conectado"
              control={
                <Checkbox
                  name={field.name}
                  checked={field.value}
                  onChange={(_, checked) => field.onChange(checked)}
                  onBlur={field.onBlur}
                />
              }
            />
          )}
        />
      </Box>

      <Button type="submit" variant="contained" size="large" loading={login.isPending}>
        Entrar
      </Button>
    </Stack>
  )
}
