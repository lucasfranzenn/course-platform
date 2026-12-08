// Decide se um curso aparece no resultado da busca da navbar.
// Fica separado da página para dar para testar sozinho e trocar a regra sem mexer na tela.
//
// Regra: busca aproximada (fuzzy), sem diferenciar maiúsculas/minúsculas nem acentos.
// Cada palavra digitada precisa aparecer em algum trecho do título, aceitando alguns erros
// de digitação (quantos depende do tamanho da palavra: ver maxTypos).
// A ordem das palavras não importa: "crosshair mira" acha "Mira e Crosshair Placement".

// Tira acentos e caixa: "Táticas de Mira" -> "taticas de mira".
// NFD separa a letra do acento ("á" vira "a" + "´") e o replace apaga os acentos soltos.
function normalize(text: string): string {
  return text.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase()
}

// Menor número de edições para `word` aparecer em algum trecho de `text`.
// Edições que contam 1 erro cada: inserir, apagar ou trocar uma letra, e inverter duas
// letras vizinhas ("mria" -> "mira"). É o Damerau-Levenshtein (variante OSA) com o truque
// do algoritmo de Sellers: a primeira linha é toda 0, então a palavra pode começar em
// qualquer posição do texto de graça.
// Ex.: bestSubstringDistance("crosshar", "mira e crosshair") = 1 (falta um "i").
//      bestSubstringDistance("mria", "mira e crosshair") = 1 (r e i invertidos).
function bestSubstringDistance(word: string, text: string): number {
  // Linha i = custo de casar as i primeiras letras de `word` terminando na posição j do texto.
  // Guardamos duas linhas para trás: a inversão olha a linha i-2.
  let beforePrev: number[] = []
  let prev: number[] = new Array(text.length + 1).fill(0)

  for (let i = 1; i <= word.length; i++) {
    const curr: number[] = [i] // texto vazio: só apagando as i letras
    for (let j = 1; j <= text.length; j++) {
      const swapCost = word[i - 1] === text[j - 1] ? 0 : 1
      curr[j] = Math.min(
        prev[j] + 1, // letra a mais na busca
        curr[j - 1] + 1, // letra faltando na busca
        prev[j - 1] + swapCost, // mesma letra (0) ou letra trocada (1)
      )

      // Duas letras vizinhas invertidas: "ri" na busca contra "ir" no texto.
      const isTransposed = i > 1 && j > 1 && word[i - 1] === text[j - 2] && word[i - 2] === text[j - 1]
      if (isTransposed) {
        curr[j] = Math.min(curr[j], beforePrev[j - 2] + 1)
      }
    }
    beforePrev = prev
    prev = curr
  }

  // A palavra pode terminar em qualquer posição do texto: fica o melhor fim.
  return Math.min(...prev)
}

// Quantos erros de digitação aceitar numa palavra da busca, pelo tamanho dela.
// wordLength: tamanho da palavra digitada, já normalizada (ex.: "mira" = 4)
export function maxTypos(wordLength: number): number {
  // Até 3/4 erros, mas só em palavras longas o bastante para aguentar isso.
  // Em palavra curta a tolerância cai: com 3 erros em "mira" bastaria 1 letra certa,
  // e qualquer título com "m", "i", "r" ou "a" apareceria na busca.
  if (wordLength <= 3) return 0 // "ad", "sov": erro aqui já vira outra palavra
  if (wordLength <= 5) return 1 // "mira", "sovaa"
  if (wordLength <= 7) return 2 // "retake", "spikes"
  if (wordLength <= 10) return 3 // "crosshair", "placement"
  return 4 // "posicionamento", "crosshairplacement"
}

// title: título do curso, como vem da API (ex.: "Mira e Crosshair Placement")
// search: o que o usuário digitou, já sem espaços nas pontas (ex.: "mira")
// Retorna true se o curso deve aparecer.
export function matchesSearch(title: string, search: string): boolean {
  const normalizedTitle = normalize(title)
  const words = normalize(search).split(/\s+/).filter(Boolean)

  return words.every(word => bestSubstringDistance(word, normalizedTitle) <= maxTypos(word.length))
}
