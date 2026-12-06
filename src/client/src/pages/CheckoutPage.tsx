import { useState } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { Box, Button, CircularProgress, Container, Paper, Stack, Step, StepLabel, Stepper, Tab, Tabs, Typography } from '@mui/material'
import { Link as RouterLink, useNavigate } from 'react-router'
import LoginForm from '../features/account/LoginForm'
import RegisterForm from '../features/account/RegisterForm'
import { isStudent } from '../features/account/roles'
import { accountKeys, useCurrentUser, useLogout } from '../features/account/useAccount'
import SubscriptionCheckout from '../features/payments/SubscriptionCheckout'
import { paymentKeys } from '../features/payments/useSubscription'

type AccountTab = 'register' | 'login'

// Assinatura em duas etapas na mesma página: 1) conta (criar ou entrar)  2) pagamento.
// A etapa sai do estado do login: quando o login/cadastro dá certo, o useLogin grava o usuário no cache,
// esta página renderiza de novo e já mostra o pagamento. Não precisa navegar nem guardar "etapa atual".
export default function CheckoutPage() {
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const { data: currentUser, isPending } = useCurrentUser()
  const logout = useLogout()
  // Quem chega pelo "Assinar" na home normalmente ainda não tem conta: começa no cadastro.
  const [accountTab, setAccountTab] = useState<AccountTab>('register')

  // Pagamento confirmado no formulário: o usuário vira Aluno e vai para os cursos.
  // Quem dá a role Aluno é a API, pelo webhook do Stripe (o client não decide isso: daria para forjar).
  // Aqui só invalidamos o /me, para o client buscar as roles de novo, e seguimos para /courses.
  const handleCheckoutComplete = () => {
    void queryClient.invalidateQueries({ queryKey: accountKeys.currentUser })
    // A assinatura no perfil também mudou: busca de novo quando a página for aberta.
    void queryClient.invalidateQueries({ queryKey: paymentKeys.allSubscriptions })
    navigate('/courses')
  }

  if (isPending)
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', py: 10 }}>
        <CircularProgress />
      </Box>
    )

  return (
    <Container maxWidth="md" sx={{ py: 8 }}>
      <Typography variant="h3" component="h1">Assinatura</Typography>

      <Stepper activeStep={currentUser ? 1 : 0} alternativeLabel sx={{ my: 5 }}>
        <Step><StepLabel>Conta</StepLabel></Step>
        <Step><StepLabel>Pagamento</StepLabel></Step>
      </Stepper>

      {currentUser ? (
        <Stack spacing={3}>
          <Typography color="text.secondary">
            Assinando como <strong>{currentUser.displayName}</strong> ({currentUser.email}).{' '}
            <Button size="small" onClick={() => logout.mutate()} loading={logout.isPending}>
              Não é você? Sair
            </Button>
          </Typography>

          {/* Quem já é aluno não paga de novo (a API também barra, com 409). */}
          {isStudent(currentUser) ? (
            <Paper variant="outlined" sx={{ p: 4, textAlign: 'center' }}>
              <Typography variant="h5" component="p">Você já é aluno.</Typography>
              <Typography color="text.secondary" sx={{ mt: 1, mb: 3 }}>
                Sua assinatura está ativa e todos os cursos estão liberados.
              </Typography>
              <Button component={RouterLink} to="/courses" variant="contained">Ver cursos</Button>
            </Paper>
          ) : (
            // key: se trocar de usuário, o formulário do Stripe é montado do zero com uma sessão nova.
            <SubscriptionCheckout key={currentUser.id} onComplete={handleCheckoutComplete} />
          )}
        </Stack>
      ) : (
        <Paper variant="outlined" sx={{ maxWidth: 444, mx: 'auto', p: 4 }}>
          <Tabs value={accountTab} onChange={(_, tab: AccountTab) => setAccountTab(tab)} variant="fullWidth" sx={{ mb: 4 }}>
            <Tab value="register" label="Criar conta" />
            <Tab value="login" label="Já tenho conta" />
          </Tabs>

          {accountTab === 'register'
            ? <RegisterForm onAutoLoginFailed={() => setAccountTab('login')} />
            : <LoginForm />}
        </Paper>
      )}
    </Container>
  )
}
