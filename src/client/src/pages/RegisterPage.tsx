import { Link } from '@mui/material'
import { Navigate, Link as RouterLink, useNavigate } from 'react-router'
import AuthLayout from '../features/account/AuthLayout'
import RegisterForm from '../features/account/RegisterForm'
import { useCurrentUser } from '../features/account/useAccount'

export default function RegisterPage() {
  const navigate = useNavigate()
  const { data: currentUser } = useCurrentUser()

  if (currentUser) return <Navigate to="/courses" replace />

  return (
    <AuthLayout
      eyebrow="Criar conta"
      title="Crie sua conta."
      subtitle="Cadastre-se para assinar e acessar os cursos."
      footer={
        <>
          Já tem conta?{' '}
          <Link component={RouterLink} to="/login">
            Entrar
          </Link>
        </>
      }
    >
      <RegisterForm
        onSuccess={() => navigate('/courses')}
        onAutoLoginFailed={() => navigate('/login')} // conta criada; só o login automático falhou
      />
    </AuthLayout>
  )
}
