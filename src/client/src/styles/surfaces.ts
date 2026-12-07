// Materiais e formas da home. Cada um tem um motivo escrito; nada aqui é padrão "por padrão".

/**
 * Vidro líquido: translúcido, com a borda de cima pegando luz (como o Liquid Glass do iOS).
 * Usado só onde existe algo atrás para refratar: a escada de elos, o card do plano e a navbar.
 * O resto da página fica sólido, senão nada se destaca.
 */
export const glass = {
  background: 'linear-gradient(180deg, rgba(255, 255, 255, 0.11) 0%, rgba(255, 255, 255, 0.035) 100%)',
  backdropFilter: 'blur(18px) saturate(1.8)',
  WebkitBackdropFilter: 'blur(18px) saturate(1.8)',
  // Borda de luz: forte em cima, quase nada nas laterais, sombra fina embaixo.
  boxShadow:
    'inset 0 1px 0 rgba(255, 255, 255, 0.32), inset 1px 0 0 rgba(255, 255, 255, 0.07), inset -1px 0 0 rgba(255, 255, 255, 0.04), inset 0 -1px 0 rgba(0, 0, 0, 0.25)',
  // Quem pediu menos transparência no sistema recebe uma superfície sólida.
  '@media (prefers-reduced-transparency: reduce)': {
    background: '#1d1e22',
    backdropFilter: 'none',
    WebkitBackdropFilter: 'none',
  },
}

/**
 * Pílula de vidro líquido da navbar.
 * Mais escura que o `glass`: a navbar passa por cima do hero escuro E do papel claro,
 * e o texto creme precisa continuar legível nos dois. A sombra de fora descola a pílula da página.
 */
export const liquidPill = {
  borderRadius: 999,
  background: 'linear-gradient(180deg, rgba(40, 41, 47, 0.62) 0%, rgba(20, 21, 24, 0.58) 100%)',
  backdropFilter: 'blur(16px) saturate(1.8)',
  WebkitBackdropFilter: 'blur(16px) saturate(1.8)',
  boxShadow:
    'inset 0 1px 0 rgba(255, 255, 255, 0.22), inset 0 -1px 0 rgba(255, 255, 255, 0.05), 0 0 0 1px rgba(255, 255, 255, 0.07), 0 12px 32px -12px rgba(0, 0, 0, 0.55)',
  '@media (prefers-reduced-transparency: reduce)': {
    background: '#1d1e22',
    backdropFilter: 'none',
    WebkitBackdropFilter: 'none',
  },
}

/**
 * Canto chanfrado (cortado em diagonal), no lugar do arredondamento de sempre.
 * É o motivo de identidade do site: lembra a linguagem angular da interface do Valorant.
 * Fica só no CTA principal e no card do plano, para continuar significando "ação importante".
 */
export function chamfer(size: number) {
  return {
    borderRadius: 0,
    clipPath: `polygon(${size}px 0, 100% 0, 100% calc(100% - ${size}px), calc(100% - ${size}px) 100%, 0 100%, 0 ${size}px)`,
  }
}

/**
 * Reflexo que segue o mouse por cima do vidro. Lê as variáveis --sx/--sy que o
 * useSpecular escreve no próprio elemento (não no pai, para não recalcular a árvore inteira).
 */
export const specular = {
  position: 'relative',
  '&::before': {
    content: '""',
    position: 'absolute',
    inset: 0,
    pointerEvents: 'none',
    opacity: 0,
    transition: 'opacity 300ms ease',
    background: 'radial-gradient(320px circle at var(--sx, 50%) var(--sy, 0%), rgba(255, 255, 255, 0.14), transparent 60%)',
  },
  '@media (hover: hover) and (pointer: fine)': {
    '&:hover::before': { opacity: 1 },
  },
} as const

// ---------------------------------------------------------------------------
// Texturas. Tudo é SVG inline (data URI): nenhuma imagem extra para baixar, e o navegador
// rasteriza cada ladrilho uma vez só e repete.

/** Transforma um SVG em url() utilizável no CSS (o encode cuida de #, aspas e <>). */
function svgUrl(svg: string) {
  return `url("data:image/svg+xml,${encodeURIComponent(svg)}")`
}

/**
 * Grão fino a 9%: ruído fractal em cinza. Quebra o "liso de tela" que denuncia gradiente digital
 * e evita faixas (banding) nos degradês escuros.
 */
export const grain = {
  image: svgUrl(
    '<svg xmlns="http://www.w3.org/2000/svg" width="180" height="180">' +
      '<filter id="g"><feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="3" stitchTiles="stitch"/>' +
      '<feColorMatrix type="saturate" values="0"/></filter>' +
      '<rect width="100%" height="100%" filter="url(#g)" opacity="0.09"/></svg>',
  ),
  size: '180px 180px',
}

/**
 * Metal escovado: o mesmo ruído, mas com frequência quase zero na horizontal e alta na vertical.
 * O resultado são riscos longos e finos na horizontal, como o escovado de uma chapa.
 */
export const brushed = {
  image: svgUrl(
    '<svg xmlns="http://www.w3.org/2000/svg" width="640" height="320">' +
      '<filter id="b"><feTurbulence type="fractalNoise" baseFrequency="0.0015 0.55" numOctaves="2" stitchTiles="stitch"/>' +
      '<feColorMatrix type="saturate" values="0"/></filter>' +
      '<rect width="100%" height="100%" filter="url(#b)" opacity="0.05"/></svg>',
  ),
  size: '640px 320px',
  // Reflexo largo e diagonal da chapa + escurecimento para baixo: dá volume sem parecer foto de metal.
  sheen:
    'linear-gradient(100deg, rgba(255, 255, 255, 0.03) 0%, transparent 32%, rgba(255, 255, 255, 0.025) 55%, transparent 78%), ' +
    'linear-gradient(180deg, rgba(255, 255, 255, 0.015), rgba(0, 0, 0, 0.22))',
}

/**
 * Placa de metal: o grafite escovado do hero recortado em um card. Usada no card do plano,
 * que fica sobre o papel claro: um bloco escuro ali é o ponto de maior contraste da página.
 */
export const plate = {
  backgroundColor: '#17181b',
  backgroundImage: `${grain.image}, ${brushed.image}, ${brushed.sheen}`,
  backgroundSize: `${grain.size}, ${brushed.size}, 100% 100%, 100% 100%`,
  // Fio de luz na borda de cima + sombra longa e suave sobre o papel.
  boxShadow: 'inset 0 1px 0 rgba(255, 255, 255, 0.14), 0 30px 60px -30px rgba(27, 25, 22, 0.55)',
}

/** Gerador pseudoaleatório com semente (mulberry32): o mosaico sai idêntico em todo carregamento. */
function seeded(seed: number) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

type Rgb = [number, number, number]
const toRgb = (hex: string): Rgb => [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16)) as Rgb

/**
 * Mosaico low-poly: triângulos irregulares que vão do grafite escuro (esquerda) a um cinza médio (direita).
 * Como funciona:
 * 1. Uma grade com colunas e linhas de larguras sorteadas (é isso que deixa os triângulos de tamanhos diferentes).
 * 2. Cada cruzamento da grade é empurrado ao acaso, no máximo 40% da célula vizinha menor,
 *    então dois vértices nunca se cruzam e o mosaico nunca "dobra". Os vértices da borda só deslizam ao longo dela.
 * 3. Cada célula vira dois triângulos, com a diagonal sorteada.
 * 4. A cor de cada triângulo vem da posição horizontal do centro dele + uma variação pequena de brilho,
 *    que é o que dá a sensação de facetas pegando luz.
 */
function lowPolyMosaic({ width = 1600, height = 900, cols = 10, rows = 5, from = '#111215', to = '#36383d', seed = 11 }) {
  const rand = seeded(seed)

  const cuts = (n: number, total: number) => {
    const raw = Array.from({ length: n }, () => 0.45 + rand() * 1.1)
    const sum = raw.reduce((a, b) => a + b, 0)
    let acc = 0
    return [0, ...raw.map(r => (acc += (r / sum) * total))]
  }
  const xs = cuts(cols, width)
  const ys = cuts(rows, height)

  const jitter = (cut: number[], i: number) => {
    if (i === 0 || i === cut.length - 1) return 0
    const room = Math.min(cut[i] - cut[i - 1], cut[i + 1] - cut[i])
    return (rand() - 0.5) * room * 0.8
  }
  const pts = ys.map((y, j) => xs.map((x, i) => [x + jitter(xs, i), y + jitter(ys, j)] as const))

  const a = toRgb(from)
  const b = toRgb(to)
  const n = (v: number) => +v.toFixed(1)
  let paths = ''
  const tri = (p: (readonly [number, number])[]) => {
    const t = (p[0][0] + p[1][0] + p[2][0]) / 3 / width
    const shade = 1 + (rand() - 0.5) * 0.2
    const rgb = a.map((c, k) => Math.round(Math.min(255, (c + (b[k] - c) * t) * shade))).join(',')
    // Traço da mesma cor: tapa a linha fina de antialiasing que aparece entre triângulos vizinhos.
    paths += `<path d="M${p.map(([x, y]) => `${n(x)} ${n(y)}`).join('L')}Z" fill="rgb(${rgb})" stroke="rgb(${rgb})" stroke-width="1"/>`
  }

  for (let j = 0; j < rows; j++) {
    for (let i = 0; i < cols; i++) {
      const tl = pts[j][i], tr = pts[j][i + 1], bl = pts[j + 1][i], br = pts[j + 1][i + 1]
      if (rand() < 0.5) {
        tri([tl, tr, br])
        tri([tl, br, bl])
      } else {
        tri([tl, tr, bl])
        tri([tr, br, bl])
      }
    }
  }

  // preserveAspectRatio="none": estica para o tamanho do hero, então o escuro→claro sempre vai de borda a borda.
  return svgUrl(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" preserveAspectRatio="none">${paths}</svg>`,
  )
}

export const heroMosaic = lowPolyMosaic({})

/**
 * Textura de rascunho/aquarela para o papel: pinceladas secas, em várias direções, com pouca tinta.
 * - Direção: um "campo de fluxo" feito de senos/cossenos com o período do ladrilho. As pinceladas
 *   giram em redemoinhos (como na referência) e o ladrilho emenda sem costura ao repetir.
 * - Pincel seco: cada pincelada é desenhada "deitada" num sistema de coordenadas girado, e o filtro #dry
 *   recorta riscos de ruído esticado nesse sistema. Os riscos seguem a direção de cada pincelada.
 * - Aguada: manchas largas com degradê radial por baixo de tudo (o "aquarela").
 * - Costura: pinceladas que saem por uma borda são desenhadas de novo do lado oposto (deslocadas ±size).
 */
function sketchSvg({ size = 900, strokes = 170, washes = 14, ink = '84, 72, 60', seed = 5 } = {}) {
  const rand = seeded(seed)
  const TAU = Math.PI * 2
  const flow = (x: number, y: number) =>
    1.3 * Math.sin((TAU * x) / size) + 1.1 * Math.cos((TAU * y) / size) + 0.7 * Math.sin((TAU * (x + y)) / size)
  const n = (v: number) => Math.round(v)
  const offsets = (x: number, y: number, reach: number) => {
    const out: [number, number][] = []
    for (const dx of [-size, 0, size]) {
      for (const dy of [-size, 0, size]) {
        if (x + dx + reach < 0 || x + dx - reach > size || y + dy + reach < 0 || y + dy - reach > size) continue
        out.push([dx, dy])
      }
    }
    return out
  }

  let body = ''
  for (let i = 0; i < washes; i++) {
    const x = rand() * size
    const y = rand() * size
    const rx = 140 + rand() * 220
    const ry = 60 + rand() * 110
    const rot = n((flow(x, y) * 180) / Math.PI)
    const op = (0.04 + rand() * 0.05).toFixed(2)
    for (const [dx, dy] of offsets(x, y, rx)) {
      const cx = n(x + dx)
      const cy = n(y + dy)
      body += `<ellipse cx="${cx}" cy="${cy}" rx="${n(rx)}" ry="${n(ry)}" transform="rotate(${rot} ${cx} ${cy})" fill="url(#wash)" fill-opacity="${op}"/>`
    }
  }

  for (let i = 0; i < strokes; i++) {
    const x = rand() * size
    const y = rand() * size
    const deg = n(((flow(x, y) + (rand() - 0.5) * 0.6) * 180) / Math.PI)
    const len = 90 + rand() * 230
    const w = 18 + rand() * 46
    const bend = n((rand() - 0.5) * len * 0.4)
    // ~1/3 das pinceladas são claras: na referência, o branco "raspa" por cima do cinza.
    const light = rand() < 0.35
    const op = (light ? 0.3 + rand() * 0.3 : 0.04 + rand() * 0.07).toFixed(2)
    // Ponto aleatório do ruído: sem isso, todas as pinceladas teriam exatamente os mesmos riscos.
    const ox = n(rand() * 2000)
    const oy = n(rand() * 2000)
    const a = n(len / 2)
    const h = w / 2
    const k = n(a * 0.45)
    const c = n(h * 1.45)
    // Corpo largo e curvo, pontas rombudas; o início é mais grosso que o fim, como quem apoia o pincel.
    const d =
      `M${ox - a} ${n(oy - h * 0.55)}C${ox - k} ${oy + bend - c} ${ox + k} ${oy + bend - c} ${ox + a} ${n(oy - h * 0.2)}` +
      `L${ox + a} ${n(oy + h * 0.2)}C${ox + k} ${oy + bend + c} ${ox - k} ${oy + bend + c} ${ox - a} ${n(oy + h * 0.55)}Z`
    const path = `<path d="${d}" fill="${light ? '#fff' : `rgb(${ink})`}" fill-opacity="${op}" filter="url(#dry)"/>`
    for (const [dx, dy] of offsets(x, y, a + w + Math.abs(bend))) {
      body += `<g transform="translate(${n(x + dx)} ${n(y + dy)}) rotate(${deg}) translate(${-ox} ${-oy})">${path}</g>`
    }
  }

  return (
    `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}">` +
    `<radialGradient id="wash"><stop offset="0" stop-color="rgb(${ink})"/><stop offset="1" stop-color="rgb(${ink})" stop-opacity="0"/></radialGradient>` +
    // Ruído quase sem variação no eixo da pincelada e muita no eixo da largura = riscos de cerda.
    '<filter id="dry" x="-5%" y="-10%" width="110%" height="120%">' +
    '<feTurbulence type="fractalNoise" baseFrequency="0.008 0.28" numOctaves="2" seed="2"/>' +
    '<feColorMatrix values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 3.2 0 0 0 -1.2"/>' +
    '<feComposite in="SourceGraphic" operator="in"/>' +
    '</filter>' +
    `<g>${body}</g></svg>`
  )
}

/**
 * Papel off-white com o rascunho por cima. O SVG (~70 KB) vira uma URL de Blob em vez de data URI:
 * o CSS gerado guarda só "blob:...", e não 100 KB de texto codificado dentro de uma regra de estilo.
 */
const sketchUrl = URL.createObjectURL(new Blob([sketchSvg()], { type: 'image/svg+xml' }))

// Força do rascunho: um véu da própria cor do papel por cima da textura.
// 0 = textura cheia, 1 = papel liso. É o único número a mexer para deixar mais ou menos aparente.
const paperVeil = 0.4

export const paper = {
  backgroundColor: '#FFF6EA',
  backgroundImage: `linear-gradient(rgba(255, 246, 234, ${paperVeil}), rgba(255, 246, 234, ${paperVeil})), url(${sketchUrl})`,
  backgroundSize: '100% 100%, 900px 900px',
}
