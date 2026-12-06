// O Cloudinary transforma a imagem pela própria URL: o que vem depois de "/upload/" são as instruções.
// c_fill recorta para preencher o quadrado, q_auto:low aceita qualidade menor e f_auto escolhe o formato
// mais leve que o navegador suporta (webp/avif). Pedimos o dobro do tamanho exibido por causa de telas retina.
// URL que não é do Cloudinary (ou já transformada de outro jeito) volta sem mudança.
export function cloudinaryThumbnail(url: string, displaySize: number) {
  const marker = '/image/upload/'
  if (!url.includes('res.cloudinary.com') || !url.includes(marker)) return url

  const size = displaySize * 2
  return url.replace(marker, `${marker}c_fill,w_${size},h_${size},q_auto:low,f_auto/`)
}
