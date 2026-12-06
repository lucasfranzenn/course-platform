import { Accordion, AccordionDetails, AccordionSummary, Box, Container, Typography } from '@mui/material'
import { ease } from '../../styles/motion'

type Faq = { question: string; answer: string }

// Só perguntas sobre como a plataforma funciona de verdade (assinatura, checkout e perfil).
const faqs: Faq[] = [
  {
    question: 'A assinatura dá acesso a quais cursos?',
    answer: 'A todos. É um plano único: assinou, liberou todos os cursos da plataforma, inclusive os que forem lançados depois.',
  },
  {
    question: 'Preciso criar uma conta antes de assinar?',
    answer: 'Não precisa fazer isso antes. No checkout você cria a conta (ou entra na sua) e paga na mesma página.',
  },
  {
    question: 'Posso pausar em vez de cancelar?',
    answer:
      'Pode, pelo seu perfil. Pausando, você continua com acesso até o fim do mês já pago e retoma quando quiser. Cancelando, o acesso aos cursos acaba.',
  },
  {
    question: 'Tem fidelidade?',
    answer: 'Não. Você cancela quando quiser, pelo próprio site.',
  },
]

export default function FaqSection() {
  return (
    <Box component="section" id="faq" sx={{ pt: { xs: 8, md: 10 }, pb: { xs: 12, md: 18 }, scrollMarginTop: 72 }}>
      {/* Coluna estreita e centralizada: depois de seções largas e assimétricas, a leitura desacelera aqui */}
      <Container maxWidth="md">
        <Typography variant="h2" sx={{ fontSize: { xs: '2.2rem', md: '3rem' }, letterSpacing: '-0.035em', fontWeight: 600, mb: 5 }}>
          Dúvidas
        </Typography>

        <Box sx={{ borderTop: '1px solid rgba(244, 241, 237, 0.16)' }}>
          {faqs.map(faq => (
            <Accordion
              key={faq.question}
              disableGutters
              square
              sx={{
                // Sólido de propósito: o vidro fica só na escada, no plano e na navbar.
                bgcolor: 'transparent',
                backdropFilter: 'none',
                border: 'none',
                borderBottom: '1px solid rgba(244, 241, 237, 0.16)',
                '&::before': { display: 'none' },
              }}
            >
              <AccordionSummary
                expandIcon={
                  <Box component="span" aria-hidden sx={{ fontSize: '1.7rem', lineHeight: 1, fontWeight: 300 }}>
                    +
                  </Box>
                }
                sx={{
                  px: 0,
                  py: 1.5,
                  // O "+" gira 45° e vira "×": mostra que está aberto. 200ms, ease-out, só transform.
                  '& .MuiAccordionSummary-expandIconWrapper': { color: 'text.primary', transition: `transform 200ms ${ease.out}` },
                  '& .MuiAccordionSummary-expandIconWrapper.Mui-expanded': { transform: 'rotate(45deg)' },
                }}
              >
                <Typography component="h3" sx={{ fontFamily: theme => theme.typography.h1.fontFamily, fontWeight: 500, fontSize: { xs: '1.15rem', md: '1.35rem' } }}>
                  {faq.question}
                </Typography>
              </AccordionSummary>
              <AccordionDetails sx={{ px: 0, pt: 0, pb: 3.5 }}>
                <Typography color="text.secondary" sx={{ maxWidth: '60ch', lineHeight: 1.7 }}>
                  {faq.answer}
                </Typography>
              </AccordionDetails>
            </Accordion>
          ))}
        </Box>
      </Container>
    </Box>
  )
}
