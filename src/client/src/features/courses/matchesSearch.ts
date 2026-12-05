// Decide se um curso aparece no resultado da busca da navbar.
// Fica separado da página para dar para testar sozinho e trocar a regra sem mexer na tela.
//
// title: título do curso, como vem da API (ex.: "Mira e Crosshair Placement")
// search: o que o usuário digitou, já sem espaços nas pontas (ex.: "mira")
// Retorna true se o curso deve aparecer.
export function matchesSearch(title: string, search: string): boolean {
  // TODO: melhorar a regra de comparação.
  // Versão provisória: diferencia maiúsculas/minúsculas e acentos ("mira" não acha "Mira").
  return title.includes(search)
}
