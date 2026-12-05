import { Accordion, AccordionDetails, AccordionSummary, Box, Container, Typography } from '@mui/material'

type Faq = { question: string; answer: string }

// As duas primeiras repetem o que o card do plano já promete.
const faqs: Faq[] = [
  {
    question: 'A assinatura dá acesso a quais cursos?',
    answer: 'A todos. É um plano único: assinou, liberou todos os cursos da plataforma, inclusive os que forem lançados depois.',
  },
  {
    question: 'Posso cancelar quando quiser?',
    answer: 'Pode. Não há fidelidade.',
  },
]

export default function FaqSection() {
  return (
    <Box component="section" id="faq" sx={{ py: { xs: 8, md: 12 }, scrollMarginTop: 64 }}>
      <Container maxWidth="md">
        <Typography variant="h3" component="h2" sx={{ textAlign: 'center', mb: 6 }}>
          Perguntas frequentes
        </Typography>

        {faqs.map(faq => (
          <Accordion key={faq.question} disableGutters>
            <AccordionSummary expandIcon={<Box component="span">+</Box>}>
              <Typography variant="subtitle1" component="h3">
                {faq.question}
              </Typography>
            </AccordionSummary>
            <AccordionDetails>
              <Typography color="text.secondary">{faq.answer}</Typography>
            </AccordionDetails>
          </Accordion>
        ))}
      </Container>
    </Box>
  )
}
