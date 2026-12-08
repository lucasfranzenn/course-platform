import { useState } from 'react'
import { Box, Button, Divider, Menu, MenuItem, SvgIcon } from '@mui/material'
import { Link, useNavigate } from 'react-router'
import { isAdmin, isOwner } from '../../features/account/roles'
import { useLogout } from '../../features/account/useAccount'
import type { User } from '../../types/user'

// Ícone de menu (três barras) desenhado direto, sem instalar @mui/icons-material só por ele.
function MenuIcon() {
  return (
    <SvgIcon fontSize="small">
      <path d="M3 18h18v-2H3v2zm0-5h18v-2H3v2zm0-7v2h18V6H3z" />
    </SvgIcon>
  )
}

// Botão "Olá, {nome} ☰" na navbar que abre o menu da conta.
export default function UserMenu({ user }: { user: User }) {
  // Âncora do dropdown: null = fechado
  const [anchor, setAnchor] = useState<HTMLElement | null>(null)
  const navigate = useNavigate()
  const logout = useLogout()

  const close = () => setAnchor(null)

  const handleLogout = () => {
    close()
    // Navega antes: quando o logout termina, o cache vira null e este menu some da tela.
    // Se a navegação ficasse num callback do mutate, ela poderia não rodar com o componente já desmontado.
    navigate('/')
    logout.mutate()
  }

  return (
    <>
      <Button
        color="inherit"
        variant="outlined"
        endIcon={<MenuIcon />}
        onClick={e => setAnchor(e.currentTarget)}
        aria-haspopup="menu"
        aria-controls={anchor ? 'user-menu' : undefined}
        aria-expanded={anchor !== null}
        aria-label={`Menu da conta de ${user.displayName}`}
        // No celular fica só o ícone (a navbar precisa do espaço para a busca); a partir do sm aparece o nome.
        sx={{ maxWidth: { xs: 'none', sm: 260 }, minWidth: 0, px: { xs: 1.5, sm: 2 }, '& .MuiButton-endIcon': { ml: { xs: 0, sm: 1 } } }}
      >
        {/* Nome comprido não quebra a navbar: corta com reticências */}
        <Box component="span" sx={{ display: { xs: 'none', sm: 'inline' }, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
          Olá, {user.displayName}
        </Box>
      </Button>

      <Menu
        id="user-menu"
        anchorEl={anchor}
        open={anchor !== null}
        onClose={close}
        // Abre alinhado pela direita do botão, para não sair da tela
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
        transformOrigin={{ vertical: 'top', horizontal: 'right' }}
        slotProps={{ paper: { sx: { mt: 1, minWidth: 200 } } }}
      >
        <MenuItem component={Link} to="/profile" onClick={close}>
          Ver meu perfil
        </MenuItem>
        <MenuItem component={Link} to="/courses" onClick={close}>
          Ver cursos
        </MenuItem>
        {/* Só admin vê. Item solto (sem Fragment): o Menu do MUI não aceita Fragment como filho. */}
        {isAdmin(user) && (
          <MenuItem component={Link} to="/admin/courses" onClick={close}>
            Gerenciar cursos
          </MenuItem>
        )}
        {/* O Owner também tem a role Admin (AdminSeeder), então vê os dois itens, nesta ordem. */}
        {isOwner(user) && (
          <MenuItem component={Link} to="/admin/admins" onClick={close}>
            Gerenciar admins
          </MenuItem>
        )}
        <Divider />
        <MenuItem onClick={handleLogout} disabled={logout.isPending} sx={{ color: 'error.main' }}>
          Sair
        </MenuItem>
      </Menu>
    </>
  )
}
