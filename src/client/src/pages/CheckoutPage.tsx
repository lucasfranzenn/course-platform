import { useState } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { Box, Button, CircularProgress, Paper, Tab, Tabs, Typography } from '@mui/material'
import { Link as RouterLink, useNavigate } from 'react-router'
import PageHeader from '../components/layout/PageHeader'
import LoginForm from '../features/account/LoginForm'
import RegisterForm from '../features/account/RegisterForm'
import { isStudent } from '../features/account/roles'
import { accountKeys, useCurrentUser, useLogout } from '../features/account/useAccount'
import PlanSummary from '../features/payments/PlanSummary'
import SubscriptionCheckout from '../features/payments/SubscriptionCheckout'
import { paymentKeys } from '../features/payments/useSubscription'
import { cwx, fonts, nk, pagePad, type } from '../styles/nunaki'

type AccountTab = 'register' | 'login'

const steps = ['Conta', 'Pagamento']

/** Etapas em pills mono: a concluída ganha ✓, a atual fica azul (chip ativo da Nunaki), a próxima fica com borda. */
function StepPills({ active }: { active: number }) {
  return (
    <Box component="ol" aria-label="Etapas" sx={{ listStyle: 'none', p: 0, m: 0, mb: cwx(1.8, 20), display: 'flex', alignItems: 'center', gap: 1 }}>
      {steps.map((label, index) => {
        const done = index < active
        const current = index === active
        return (
          <Box component="li" key={label} sx={{ display: 'flex', alignItems: 'center', gap: 1 }} aria-current={current ? 'step' : undefined}>
            {index > 0 && <Box aria-hidden sx={{ width: 24, height: '1px', bgcolor: nk.ink16 }} />}
            <Box
              sx={{
                ...type.eyebrow,
                fontSize: 11,
                px: '14px',
                py: '7px',
                borderRadius: '99px',
                border: '1px solid',
                borderColor: current ? nk.blue : nk.ink16,
                bgcolor: current ? nk.blue : done ? nk.white : 'transparent',
                color: current ? nk.white : done ? nk.ink : nk.ink60,
              }}
            >
              {done ? '✓' : String(index + 1).padStart(2, '0')} {label}
            </Box>
          </Box>
        )
      })}
    </Box>
  )
}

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
    <Box sx={pagePad}>
      <PageHeader
        eyebrow="Assinatura · checkout"
        title="Assinatura."
        subtitle="Crie sua conta (ou entre) e pague na mesma página. Os dados do cartão ficam com o Stripe."
      />

      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: { xs: 'minmax(0, 1fr)', md: 'minmax(0, 1.5fr) minmax(0, 1fr)' },
          gap: cwx(2.4, 24),
          alignItems: 'start',
        }}
      >
        <Box>
          <StepPills active={currentUser ? 1 : 0} />

          {currentUser ? (
            <>
              <Paper
                sx={{ p: cwx(1.2, 14), pl: cwx(1.5, 18), mb: 1.5, display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 1 }}
              >
                <Typography sx={{ ...type.cardText, color: nk.ink60 }}>
                  Assinando como{' '}
                  <Box component="strong" sx={{ color: nk.ink, fontWeight: 600 }}>
                    {currentUser.displayName}
                  </Box>{' '}
                  ({currentUser.email})
                </Typography>
                <Button size="small" onClick={() => logout.mutate()} loading={logout.isPending}>
                  Não é você? Sair
                </Button>
              </Paper>

              {/* Quem já é aluno não paga de novo (a API também barra, com 409). */}
              {isStudent(currentUser) ? (
                <Paper sx={{ p: cwx(2.4, 28), textAlign: 'center' }}>
                  <Typography sx={{ ...type.eyebrow, color: nk.ink60 }}>Assinatura ativa</Typography>
                  <Typography component="p" sx={{ ...type.cardTitle, fontFamily: fonts.sans, mt: 1 }}>
                    Você já é aluno.
                  </Typography>
                  <Typography sx={{ ...type.cardText, color: nk.ink60, mt: 1, mb: 3 }}>
                    Sua assinatura está ativa e todos os cursos estão liberados.
                  </Typography>
                  <Button component={RouterLink} to="/courses" variant="contained">
                    Ver cursos
                  </Button>
                </Paper>
              ) : (
                // O formulário do Stripe num card branco. key: trocando de usuário, ele é montado do zero com uma sessão nova.
                <Paper sx={{ p: { xs: 1, sm: 2 }, overflow: 'hidden' }}>
                  <SubscriptionCheckout key={currentUser.id} onComplete={handleCheckoutComplete} />
                </Paper>
              )}
            </>
          ) : (
            <Paper sx={{ p: cwx(2, 22) }}>
              {/* Abas = chips da Nunaki (tema): ativo azul, o outro com borda. */}
              <Tabs value={accountTab} onChange={(_, tab: AccountTab) => setAccountTab(tab)} sx={{ mb: cwx(2, 24) }}>
                <Tab value="register" label="Criar conta" />
                <Tab value="login" label="Já tenho conta" />
              </Tabs>

              {accountTab === 'register' ? <RegisterForm onAutoLoginFailed={() => setAccountTab('login')} /> : <LoginForm />}
            </Paper>
          )}
        </Box>

        {/* Resumo do que está sendo assinado, fixo ao lado no desktop (abaixo da navbar). */}
        <Box sx={{ position: { md: 'sticky' }, top: { md: 80 } }}>
          <PlanSummary />
        </Box>
      </Box>
    </Box>
  )
}
