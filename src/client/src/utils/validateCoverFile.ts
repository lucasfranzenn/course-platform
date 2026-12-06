// Confere o arquivo da capa ANTES de mandar para a API.
// Retorna a mensagem de erro para mostrar ao admin, ou null se o arquivo pode subir.
// A API valida de novo (SetCoursePhotoCommandValidator: só imagem, até 5 MB). Se mudar lá, mude aqui.

const MAX_BYTES = 5 * 1024 * 1024 // 5 MB, igual ao back

// A capa aparece em 370x130. Aceitamos até 4x isso: cobre telas retina (2x) com folga.
// Acima disso é só peso a mais para o Cloudinary guardar e o aluno baixar.
const MAX_WIDTH = 370 * 4 // 1480
const MAX_HEIGHT = 130 * 4 // 520

function formatMegabytes(bytes: number) {
  return `${(bytes / 1024 / 1024).toFixed(1).replace('.', ',')} MB`
}

export async function validateCoverFile(file: File): Promise<string | null> {
  // 1. Checagens baratas primeiro: não precisam abrir a imagem.
  // O accept="image/*" do input não garante nada: no seletor dá para escolher "Todos os arquivos".
  if (!file.type.startsWith('image/')) return 'O arquivo precisa ser uma imagem.'
  if (file.size === 0) return 'O arquivo está vazio.'
  if (file.size > MAX_BYTES) return `A imagem tem ${formatMegabytes(file.size)}. O máximo é 5 MB.`

  // 2. Dimensões: só dá para saber decodificando a imagem.
  // createImageBitmap lê direto do File, sem criar <img> nem URL temporária.
  let width: number
  let height: number
  try {
    const bitmap = await createImageBitmap(file)
    ;({ width, height } = bitmap)
    bitmap.close() // libera a memória da imagem decodificada na hora
  } catch {
    // Arquivo corrompido ou formato que o navegador não decodifica (ex.: SVG, HEIC em alguns navegadores).
    return 'Não foi possível ler a imagem. Tente outro arquivo (JPG, PNG ou WebP).'
  }

  if (width > MAX_WIDTH || height > MAX_HEIGHT)
    return `A imagem tem ${width}x${height} px. O máximo é ${MAX_WIDTH}x${MAX_HEIGHT} px (a capa aparece em 370x130).`

  return null
}
