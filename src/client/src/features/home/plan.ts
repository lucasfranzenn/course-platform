// Plano único: uma assinatura dá acesso a todos os cursos.
// Fica fora do PlanSection porque o CTA do hero também mostra o preço.
export const plan = {
  // definir o preço mensal. Enquanto for null, o card mostra "Em breve".
  monthlyPrice: 199 as number | null,
  benefits: [
    'Todos os cursos da plataforma, inclusive os que forem lançados depois',
    'Assista no seu ritmo, quantas vezes quiser',
    'Pause ou cancele pelo seu perfil, sem fidelidade',
  ],
}
