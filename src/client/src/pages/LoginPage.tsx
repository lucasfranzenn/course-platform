import { Link } from '@mui/material'
import { Navigate, Link as RouterLink, useNavigate } from 'react-router'
import AuthLayout from '../features/account/AuthLayout'
import LoginForm from '../features/account/LoginForm'
import { useCurrentUser } from '../features/account/useAccount'

export default function LoginPage() {
  const navigate = useNavigate()
  const { data: currentUser } = useCurrentUser()

  // Já logado não tem o que fazer aqui. O perfil é a página principal de quem está logado.
  if (currentUser) return <Navigate to="/profile" replace />

  return (
    <AuthLayout
      eyebrow="Entrar"
      title="Bem-vindo de volta."
      subtitle="Acesse seus cursos."
      footer={
        <>
          Ainda não tem conta?{' '}
          <Link component={RouterLink} to="/register">
            Criar conta
          </Link>
        </>
      }
    >
      <LoginForm onSuccess={() => navigate('/profile')} />
    </AuthLayout>
  )
}
