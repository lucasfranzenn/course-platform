import { Box, Button, Typography } from '@mui/material'
import { Link } from 'react-router'
import iron from '../assets/ranks/iron.png'
import { cwx, fonts, nk, pagePad, type } from '../styles/nunaki'

/**
 * Endereço que não existe. O "404" usa o número de destaque da Nunaki (o "5,0": 103.68px, peso 650, -0.04em),
 * e o ícone do Ferro apagado faz a piada do elo perdido.
 */
export default function NotFoundPage() {
  return (
    <Box sx={{ ...pagePad, minHeight: { md: 'calc(100svh - 68px - 160px)' }, display: 'flex', alignItems: 'center' }}>
      <Box sx={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: cwx(4, 32) }}>
        <Box
          component="img"
          src={iron}
          alt=""
          width={256}
          height={256}
          sx={{ width: cwx(14, 140), height: 'auto', filter: 'grayscale(1)', opacity: 0.35, transform: 'rotate(-8deg)' }}
        />
        <Box sx={{ maxWidth: 520 }}>
          <Typography sx={{ ...type.eyebrow, color: nk.red }}>Erro 404 · página não encontrada</Typography>
          <Typography component="p" aria-hidden sx={{ ...type.number, fontFamily: fonts.sans, color: nk.ink, mt: cwx(1, 10) }}>
            404
          </Typography>
          <Typography component="h1" sx={{ ...type.h3, fontFamily: fonts.sans, color: nk.ink, mt: cwx(1.2, 12) }}>
            Perdeu o elo?
          </Typography>
          <Typography sx={{ ...type.body, color: nk.ink60, mt: 1 }}>
            O endereço que você abriu não existe. Volte para o início ou continue a subida pelo catálogo.
          </Typography>
          <Box sx={{ mt: cwx(2, 24), display: 'flex', flexWrap: 'wrap', gap: 1.5 }}>
            <Button component={Link} to="/" variant="contained" size="large">
              Voltar ao início
            </Button>
            <Button component={Link} to="/courses" variant="outlined" size="large">
              Ver cursos
            </Button>
          </Box>
        </Box>
      </Box>
    </Box>
  )
}
