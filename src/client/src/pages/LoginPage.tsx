import { useState } from 'react'
import { zodResolver } from '@hookform/resolvers/zod'
import { Alert, Box, Button, Checkbox, Container, FormControlLabel, Link, Stack, TextField, Typography } from '@mui/material'
import { Controller, useForm } from 'react-hook-form'
import { Navigate, Link as RouterLink, useNavigate } from 'react-router'
import { useCurrentUser, useLogin } from '../features/account/useAccount'
import { muiField } from '../lib/forms'
import { getProblem } from '../lib/problemDetails'
import { loginSchema, type LoginSchema } from '../schemas/accountSchemas'

// A API diferencia os casos pelo status (AccountEndpoints.LoginFailed); a mensagem em português é nossa.
function loginErrorMessage(error: unknown) {
  switch (getProblem(error)?.status) {
    case 401: return 'E-mail ou senha inválidos.'
    case 429: return 'Muitas tentativas erradas. Tente de novo em alguns minutos.'
    case 403: return 'Esta conta ainda não pode entrar.'
    default: return 'Não foi possível entrar agora. Tente novamente.'
  }
}

export default function LoginPage() {
  const navigate = useNavigate()
  const { data: currentUser } = useCurrentUser()
  const login = useLogin()
  // Estado só da tela, não do formulário: não vai para o zod nem para a API.
  const [showPassword, setShowPassword] = useState(false)

  const { register, control, handleSubmit, formState: { errors } } = useForm<LoginSchema>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: '', password: '', rememberMe: false },
  })

  // Já logado não tem o que fazer aqui. O perfil é a página principal de quem está logado.
  if (currentUser) return <Navigate to="/profile" replace />

  const onSubmit = (data: LoginSchema) =>
    login.mutate(data, { onSuccess: () => navigate('/profile') })

  return (
    <Container maxWidth="xs" sx={{ py: 10 }}>
      <Stack spacing={3} component="form" onSubmit={handleSubmit(onSubmit)} noValidate>
        <Box>
          <Typography variant="h3" component="h1">Entrar</Typography>
          <Typography color="text.secondary" sx={{ mt: 1 }}>
            Acesse seus cursos.
          </Typography>
        </Box>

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

        <Typography color="text.secondary" sx={{ textAlign: 'center' }}>
          Ainda não tem conta?{' '}
          <Link component={RouterLink} to="/register">Criar conta</Link>
        </Typography>
      </Stack>
    </Container>
  )
}
