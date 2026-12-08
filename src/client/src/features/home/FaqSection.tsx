import { Accordion, AccordionDetails, AccordionSummary, Box, Button, Typography } from '@mui/material'
import { btn, cwx, easeNk, fonts, hairline, nk, radius, sectionPad, type } from '../../styles/nunaki'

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
    <Box component="section" id="faq" sx={{ bgcolor: nk.white, px: sectionPad, pt: cwx(6, 64), pb: cwx(5, 56), scrollMarginTop: 85 }}>
      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: { xs: '1fr', md: 'minmax(0, 0.8fr) minmax(0, 1.6fr)' },
          gap: cwx(2.6, 24),
          alignItems: 'start',
        }}
      >
        <Box>
          <Typography sx={{ ...type.eyebrow, color: nk.ink60, mb: cwx(1, 12) }}>Antes de assinar</Typography>
          {/* Título de seção (.sh) com ponto final, como o "Escolha por marca." da Nunaki */}
          <Typography component="h2" sx={{ ...type.sh, fontFamily: fonts.sans, color: nk.ink, m: 0 }}>
            Dúvidas.
          </Typography>
        </Box>

        <Box sx={{ display: 'grid', gap: cwx(0.6, 8) }}>
          {faqs.map(faq => (
            <Accordion
              key={faq.question}
              disableGutters
              elevation={0}
              sx={{
                // Card de kit da Nunaki: branco, hairline inset, raio 12.96.
                bgcolor: nk.white,
                boxShadow: hairline,
                borderRadius: `${radius.card} !important`,
                overflow: 'hidden',
                '&::before': { display: 'none' },
              }}
            >
              <AccordionSummary
                expandIcon={
                  // Botão-ícone circular da Nunaki: 27×27, borda 25%
                  <Box
                    component="span"
                    aria-hidden
                    sx={{
                      width: 27,
                      height: 27,
                      borderRadius: '50%',
                      border: `1px solid ${nk.ink25}`,
                      display: 'grid',
                      placeItems: 'center',
                      fontSize: 16,
                      lineHeight: 1,
                      color: nk.ink,
                    }}
                  >
                    +
                  </Box>
                }
                sx={{
                  px: cwx(1.32, 16),
                  py: cwx(0.3, 4),
                  // O "+" gira 45° e vira "×": mostra que está aberto.
                  '& .MuiAccordionSummary-content': { mr: 1.5 },
                  '& .MuiAccordionSummary-expandIconWrapper': { transition: `transform .3s ${easeNk}` },
                  '& .MuiAccordionSummary-expandIconWrapper.Mui-expanded': { transform: 'rotate(45deg)' },
                }}
              >
                <Typography component="h3" sx={{ fontFamily: fonts.sans, fontWeight: 600, fontSize: cwx(1.2, 16), letterSpacing: '-0.01em', color: nk.ink }}>
                  {faq.question}
                </Typography>
              </AccordionSummary>
              <AccordionDetails sx={{ px: cwx(1.32, 16), pt: 0, pb: cwx(1.32, 16) }}>
                <Typography sx={{ ...type.cardText, color: nk.ink60, maxWidth: '60ch' }}>{faq.answer}</Typography>
              </AccordionDetails>
            </Accordion>
          ))}
        </Box>
      </Box>

      {/* Faixa escura arredondada no fim (o "Não achou a marca? Pedir um modelo →" da Nunaki) */}
      <Box
        sx={{
          mt: cwx(4, 40),
          bgcolor: nk.ink,
          borderRadius: radius.card,
          px: cwx(1.8, 20),
          py: cwx(1.5, 20),
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          gap: 2,
        }}
      >
        <Typography sx={{ fontFamily: fonts.sans, fontWeight: 650, fontSize: cwx(1.4, 18), letterSpacing: '-0.02em', color: nk.white }}>
          Ainda pensando?
        </Typography>
        <Typography sx={{ fontSize: cwx(0.95, 13), color: nk.onDark72, flex: 1, minWidth: 200 }}>
          Assine, teste o primeiro mês e cancele pelo perfil se não for para você.
        </Typography>
        <Button href="#plano" sx={btn.primarySmall}>
          Assinar agora →
        </Button>
      </Box>
    </Box>
  )
}
