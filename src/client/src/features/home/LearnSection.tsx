import { Box, Card, CardContent, Container, Typography } from '@mui/material'

const topics = [
  { title: 'Fundamentos', text: 'Movimentação, posicionamento de mira e economia: a base que todo elo alto domina.' },
  { title: 'Mapas', text: 'Rotações, pontos de controle e como jogar cada lado de cada mapa do pool.' },
  { title: 'Agentes', text: 'A função de cada classe, quando usar cada utilitária e como montar uma composição.' },
  { title: 'Rotina de treino', text: 'Um plano de treino que cabe no seu dia, para evoluir sem jogar 10 horas por dia.' },
]

export default function LearnSection() {
  return (
    // scrollMarginTop: o título não fica escondido atrás da navbar fixa ao clicar em "Saber mais"
    <Box component="section" id="o-que-voce-aprende" sx={{ py: { xs: 8, md: 12 }, scrollMarginTop: 64 }}>
      <Container maxWidth="lg">
        <Typography variant="h3" component="h2" sx={{ textAlign: 'center', mb: 6 }}>
          O que você vai aprender
        </Typography>

        <Box sx={{ display: 'grid', gap: 2, gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr', md: 'repeat(4, 1fr)' } }}>
          {topics.map((topic, index) => (
            <Card key={topic.title}>
              <CardContent sx={{ p: 3 }}>
                <Typography variant="overline" color="warning.main">
                  {String(index + 1).padStart(2, '0')}
                </Typography>
                <Typography variant="h6" component="h3" gutterBottom>
                  {topic.title}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  {topic.text}
                </Typography>
              </CardContent>
            </Card>
          ))}
        </Box>
      </Container>
    </Box>
  )
}
