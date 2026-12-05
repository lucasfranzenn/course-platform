import { zodResolver } from '@hookform/resolvers/zod'
import { Alert, Box, Button, Container, Link, Stack, TextField, Typography } from '@mui/material'
import { useForm } from 'react-hook-form'
import { Navigate, Link as RouterLink, useNavigate } from 'react-router'
import { useCurrentUser, useLogin, useRegister } from '../features/account/useAccount'
import { muiField } from '../lib/forms'
import { setServerErrors } from '../lib/problemDetails'
import { registerSchema, type RegisterSchema } from '../schemas/accountSchemas'

// Campos que a API pode apontar nos erros de validação (chaves do ValidationProblemDetails).
const serverFields = ['displayName', 'email', 'password'] as const

export default function RegisterPage() {
  const navigate = useNavigate()
  const { data: currentUser } = useCurrentUser()
  const registerAccount = useRegister()
  const login = useLogin()

  const { register, handleSubmit, setError, formState: { errors } } = useForm<RegisterSchema>({
    resolver: zodResolver(registerSchema),
    defaultValues: { displayName: '', email: '', password: '', confirmPassword: '' },
  })

  if (currentUser) return <Navigate to="/courses" replace />

  // A API só cria a conta (não loga). Aqui o client já faz o login em seguida,
  // para o usuário não ter que digitar tudo de novo.
  const onSubmit = (data: RegisterSchema) =>
    registerAccount.mutate(data, {
      onSuccess: () =>
        login.mutate(
          { email: data.email, password: data.password, rememberMe: false },
          {
            onSuccess: () => navigate('/courses'),
            onError: () => navigate('/login'), // conta criada; só o login automático falhou
          },
        ),
      onError: error =>
        setServerErrors(error, setError, serverFields, 'Não foi possível criar a conta agora. Tente novamente.'),
    })

  return (
    <Container maxWidth="xs" sx={{ py: 10 }}>
      <Stack spacing={3} component="form" onSubmit={handleSubmit(onSubmit)} noValidate>
        <Box>
          <Typography variant="h3" component="h1">Criar conta</Typography>
          <Typography color="text.secondary" sx={{ mt: 1 }}>
            Cadastre-se para assinar e acessar os cursos.
          </Typography>
        </Box>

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

        <Typography color="text.secondary" sx={{ textAlign: 'center' }}>
          Já tem conta?{' '}
          <Link component={RouterLink} to="/login">Entrar</Link>
        </Typography>
      </Stack>
    </Container>
  )
}
