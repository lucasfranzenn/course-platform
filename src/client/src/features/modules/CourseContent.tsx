import { Accordion, AccordionDetails, AccordionSummary, Alert, Box, Button, Skeleton, Stack, Typography } from '@mui/material'
import { ease } from '../../styles/motion'
import { useModules } from './useModules'

type Props = {
  courseId: number
}

// Seta para baixo. Inline porque o projeto não usa @mui/icons-material (um pacote inteiro por um ícone).
function Chevron() {
  return (
    <Box
      component="svg"
      viewBox="0 0 24 24"
      aria-hidden
      sx={{ width: 20, height: 20, fill: 'none', stroke: 'currentColor', strokeWidth: 2, strokeLinecap: 'round', strokeLinejoin: 'round' }}
    >
      <path d="m6 9 6 6 6-6" />
    </Box>
  )
}

// Coluna "Conteúdo do curso": um acordeão por módulo, na ordem do curso.
// Cada módulo abre e fecha sozinho (vários podem ficar abertos), como na Udemy.
export default function CourseContent({ courseId }: Props) {
  const { data: modules = [], isPending, isError, refetch } = useModules(courseId)

  return (
    <Box component="aside" aria-labelledby="course-content-title">
      {/* Cabeçalho com o sublinhado de "aba ativa" */}
      <Box sx={{ px: 2.5, pt: 2.5, borderBottom: 1, borderColor: 'divider' }}>
        <Typography
          id="course-content-title"
          component="h2"
          sx={{ display: 'inline-block', fontWeight: 600, pb: 1.25, borderBottom: 2, borderColor: 'text.primary', mb: '-1px' }}
        >
          Conteúdo do curso
        </Typography>
      </Box>

      {isPending ? (
        <Stack spacing={0.5} sx={{ p: 2.5 }}>
          {[0, 1, 2].map(i => (
            <Skeleton key={i} variant="rectangular" height={56} />
          ))}
        </Stack>
      ) : isError ? (
        <Box sx={{ p: 2.5 }}>
          <Alert severity="error" action={<Button color="inherit" size="small" onClick={() => refetch()}>Tentar de novo</Button>}>
            Não foi possível carregar os módulos.
          </Alert>
        </Box>
      ) : modules.length === 0 ? (
        <Typography color="text.secondary" sx={{ p: 2.5 }}>
          Este curso ainda não tem módulos.
        </Typography>
      ) : (
        modules.map((module, index) => (
          <Accordion
            key={module.id}
            // O primeiro já vem aberto: quem chega na página vê por onde começar.
            defaultExpanded={index === 0}
            disableGutters
            square
            // O conteúdo fechado não é montado: com muitos módulos (e, depois, muitas aulas) a página abre mais leve.
            slotProps={{ transition: { unmountOnExit: true } }}
            sx={{
              bgcolor: 'transparent',
              backdropFilter: 'none',
              border: 'none',
              borderBottom: 1,
              borderColor: 'divider',
              '&::before': { display: 'none' },
            }}
          >
            <AccordionSummary
              expandIcon={<Chevron />}
              sx={{
                px: 2.5,
                py: 1,
                alignItems: 'flex-start',
                // Faixa um pouco mais clara: separa o título do módulo das aulas que vão ficar embaixo.
                bgcolor: 'rgba(255, 255, 255, 0.035)',
                transition: 'background-color 200ms ease',
                '@media (hover: hover)': { '&:hover': { bgcolor: 'rgba(255, 255, 255, 0.06)' } },
                '& .MuiAccordionSummary-content': { my: 1 },
                '& .MuiAccordionSummary-expandIconWrapper': {
                  color: 'text.secondary',
                  mt: 1,
                  transition: `transform 200ms ${ease.out}`,
                },
              }}
            >
              <Typography component="h3" sx={{ fontWeight: 600, lineHeight: 1.35 }}>
                Seção {module.order}: {module.title}
              </Typography>
            </AccordionSummary>
            <AccordionDetails sx={{ px: 2.5, py: 2 }}>
              {/* As aulas entram aqui quando existirem na API. */}
              <Typography variant="body2" color="text.secondary">
                Nenhuma aula neste módulo ainda.
              </Typography>
            </AccordionDetails>
          </Accordion>
        ))
      )}
    </Box>
  )
}
