import { zodResolver } from '@hookform/resolvers/zod'
import { Alert, Button, Stack, TextField } from '@mui/material'
import { useForm } from 'react-hook-form'
import { muiField } from '../../lib/forms'
import { setServerErrors } from '../../lib/problemDetails'
import { registerSchema, type RegisterSchema } from '../../schemas/accountSchemas'
import { useLogin, useRegister } from './useAccount'

// Campos que a API pode apontar nos erros de validação (chaves do ValidationProblemDetails).
const serverFields = ['displayName', 'email', 'password'] as const

type RegisterFormProps = {
  // Conta criada E logada.
  onSuccess?: () => void
  // Conta criada, mas o login automático falhou: quem usa decide (ir para o /login, trocar de aba...).
  onAutoLoginFailed?: () => void
}

// Formulário de cadastro sem a "moldura" da página: usado no /register e na etapa de conta do /checkout.
export default function RegisterForm({ onSuccess, onAutoLoginFailed }: RegisterFormProps) {
  const registerAccount = useRegister()
  const login = useLogin()

  const { register, handleSubmit, setError, formState: { errors } } = useForm<RegisterSchema>({
    resolver: zodResolver(registerSchema),
    defaultValues: { displayName: '', email: '', password: '', confirmPassword: '' },
  })

  // A API só cria a conta (não loga). Aqui o client já faz o login em seguida,
  // para o usuário não ter que digitar tudo de novo.
  const onSubmit = (data: RegisterSchema) =>
    registerAccount.mutate(data, {
      onSuccess: () =>
        login.mutate(
          { email: data.email, password: data.password, rememberMe: false },
          { onSuccess, onError: onAutoLoginFailed },
        ),
      onError: error =>
        setServerErrors(error, setError, serverFields, 'Não foi possível criar a conta agora. Tente novamente.'),
    })

  return (
    <Stack spacing={3} component="form" onSubmit={handleSubmit(onSubmit)} noValidate>
      {errors.root?.server && <Alert severity="error">{errors.root.server.message}</Alert>}

      <TextField
        label="Nome"
        autoComplete="name"
        autoFocus
        {...muiField(register('displayName'))}
        error={!!errors.displayName}
        helperText={errors.displayName?.message}
      />
      <TextField
        label="E-mail"
        type="email"
        autoComplete="email"
        {...muiField(register('email'))}
        error={!!errors.email}
        helperText={errors.email?.message}
      />
      <TextField
        label="Senha"
        type="password"
        autoComplete="new-password"
        {...muiField(register('password'))}
        error={!!errors.password}
        helperText={errors.password?.message}
      />
      <TextField
        label="Confirmar senha"
        type="password"
        autoComplete="new-password"
        {...muiField(register('confirmPassword'))}
        error={!!errors.confirmPassword}
        helperText={errors.confirmPassword?.message}
      />

      <Button
        type="submit"
        variant="contained"
        size="large"
        loading={registerAccount.isPending || login.isPending}
      >
        Criar conta
      </Button>
    </Stack>
  )
}
