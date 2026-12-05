import { AppBar, Box, Button, Container, Toolbar, Typography } from '@mui/material'
import { Link, NavLink } from 'react-router'
import { config } from '../../lib/config'

export default function Navbar() {
  return (
    <AppBar position="sticky">
      <Container maxWidth="lg">
        <Toolbar disableGutters sx={{ gap: 1 }}>
          <Typography
            variant="h6"
            component={Link}
            to="/"
            sx={{ color: 'text.primary', textDecoration: 'none', mr: 3 }}
          >
            {config.appName}
          </Typography>

          <Button component={NavLink} to="/courses" color="inherit">
            Cursos
          </Button>

          {/* Empurra o login para o canto direito */}
          <Box sx={{ flexGrow: 1 }} />

          <Button component={Link} to="/login" variant="outlined" color="inherit">
            Entrar
          </Button>
        </Toolbar>
      </Container>
    </AppBar>
  )
}
