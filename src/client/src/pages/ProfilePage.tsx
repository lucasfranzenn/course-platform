import { Box, Button, CircularProgress, Paper, Typography } from '@mui/material'
import { Link, Navigate } from 'react-router'
import PageHeader from '../components/layout/PageHeader'
import { isAdmin, isStudent } from '../features/account/roles'
import { useCurrentUser } from '../features/account/useAccount'
import SubscriptionCard from '../features/payments/SubscriptionCard'
import { badge, cwx, fonts, nk, pagePad, radius, type } from '../styles/nunaki'

// Dados da conta e estado da assinatura. Editar perfil vem depois.
export default function ProfilePage() {
  const { data: user, isPending } = useCurrentUser()

  // Ainda perguntando à API se tem alguém logado: não dá para decidir nada.
  if (isPending)
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', py: 10 }}>
        <CircularProgress />
      </Box>
    )

  if (!user) return <Navigate to="/login" replace />

  // Sem assinatura ativa não é Aluno: é só "Usuário" (vê o catálogo, mas não abre os cursos).
  const accountType = isAdmin(user) ? 'Administrador' : isStudent(user) ? 'Aluno' : 'Usuário'
  const firstName = user.displayName.split(' ')[0]

  const details = [
    { label: 'Nome', value: user.displayName },
    { label: 'E-mail', value: user.email },
  ]

  return (
    <Box sx={pagePad}>
      <PageHeader eyebrow="Minha conta" title={`Olá, ${firstName}.`} subtitle="Seus dados e sua assinatura num lugar só." />

      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: { xs: 'minmax(0, 1fr)', md: 'minmax(0, 1fr) minmax(0, 1.3fr)' },
          gap: cwx(0.9, 12),
          alignItems: 'start',
        }}
      >
        <Paper sx={{ p: cwx(1.5, 20) }}>
          <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 1, mb: cwx(1, 12) }}>
            <Typography component="h2" sx={{ ...type.cardTitle, fontFamily: fonts.sans, m: 0 }}>
              Conta
            </Typography>
            {/* Tipo de conta como pill (azul para Aluno e Admin, contorno para quem ainda não assinou) */}
            <Box
              component="span"
              sx={
                accountType === 'Usuário'
                  ? { ...badge, bgcolor: 'transparent', color: nk.ink, boxShadow: `inset 0 0 0 1px ${nk.ink16}` }
                  : badge
              }
            >
              {accountType}
            </Box>
          </Box>

          {details.map(item => (
            <Box key={item.label} sx={{ py: cwx(0.84, 12), borderTop: `1px solid ${nk.ink8}` }}>
              <Typography sx={{ ...type.eyebrow, fontSize: 10, color: nk.ink60 }}>{item.label}</Typography>
              <Typography sx={{ ...type.cardText, color: nk.ink, mt: 0.25, overflowWrap: 'anywhere' }}>{item.value}</Typography>
            </Box>
          ))}
        </Paper>

        <SubscriptionCard userId={user.id} />
      </Box>

      {/* Atalho para os cursos: a faixa escura arredondada da Nunaki. */}
      <Box
        sx={{
          mt: cwx(0.9, 12),
          bgcolor: nk.ink,
          borderRadius: radius.card,
          px: cwx(1.8, 20),
          py: cwx(1.3, 16),
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          gap: 2,
        }}
      >
        <Typography sx={{ fontFamily: fonts.sans, fontWeight: 650, fontSize: cwx(1.3, 17), letterSpacing: '-0.02em', color: nk.white }}>
          Bora treinar?
        </Typography>
        <Typography sx={{ fontSize: cwx(0.95, 13), color: nk.onDark72, flex: 1, minWidth: 200 }}>
          Fundamentos, mapas, agentes e rotina de treino: um degrau por vez.
        </Typography>
        <Button component={Link} to="/courses" variant="contained">
          Ver cursos →
        </Button>
      </Box>
    </Box>
  )
}
