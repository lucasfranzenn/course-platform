import { Box, Card, CardContent, Container, Typography } from '@mui/material'

type Feedback = { name: string; rank: string; text: string }

// Só depoimentos reais de alunos entram aqui. Enquanto a lista estiver vazia, a seção mostra "Em breve".
const feedbacks: Feedback[] = []

export default function FeedbackSection() {
  return (
    <Box component="section" id="feedback" sx={{ py: { xs: 8, md: 12 }, scrollMarginTop: 64 }}>
      <Container maxWidth="lg">
        <Typography variant="h3" component="h2" sx={{ textAlign: 'center', mb: 6 }}>
          O que dizem os alunos
        </Typography>

        {feedbacks.length === 0 ? (
          <Typography color="text.secondary" sx={{ textAlign: 'center' }}>
            Em breve, os depoimentos das primeiras turmas.
          </Typography>
        ) : (
          <Box sx={{ display: 'grid', gap: 2, gridTemplateColumns: { xs: '1fr', md: 'repeat(3, 1fr)' } }}>
            {feedbacks.map(feedback => (
              <Card key={feedback.name}>
                <CardContent sx={{ p: 3 }}>
                  <Typography sx={{ mb: 2 }}>“{feedback.text}”</Typography>
                  <Typography variant="subtitle2">{feedback.name}</Typography>
                  <Typography variant="body2" color="warning.main">
                    {feedback.rank}
                  </Typography>
                </CardContent>
              </Card>
            ))}
          </Box>
        )}
      </Container>
    </Box>
  )
}
