/** PDF sem biblioteca: cada página vira uma imagem JPEG em alta resolução dentro de um PDF simples. */
import { ALTURA, LARGURA } from './folha'

const texto = (s: string) => new TextEncoder().encode(s)

/** Monta o PDF a partir dos JPEGs (`w` e `h` em pixels), cada um ocupando uma página A4 inteira. */
export function montaPdf(paginas: { jpeg: Uint8Array; w: number; h: number }[], titulo = 'Note'): Uint8Array {
  const partes: Uint8Array[] = [], inicios: number[] = []
  let tamanho = 0
  const poe = (b: Uint8Array) => { partes.push(b); tamanho += b.length }
  const objeto = (n: number, corpo: Uint8Array[] | string) => {
    inicios[n] = tamanho
    poe(texto(`${n} 0 obj\n`))
    for (const b of typeof corpo === 'string' ? [texto(corpo)] : corpo) poe(b)
    poe(texto('\nendobj\n'))
  }
  poe(texto('%PDF-1.4\n%\xE2\xE3\xCF\xD3\n'))
  const n = paginas.length, pagina = (i: number) => 4 + i * 3
  const limpo = titulo.replace(/[^\x20-\x7E]/g, '').replace(/[()\\]/g, '')
  objeto(1, '<< /Type /Catalog /Pages 2 0 R >>')
  objeto(2, `<< /Type /Pages /Kids [${paginas.map((_, i) => `${pagina(i)} 0 R`).join(' ')}] /Count ${n} >>`)
  objeto(3, `<< /Title (${limpo}) /Producer (Note) >>`)
  paginas.forEach((p, i) => {
    const k = pagina(i), conteudo = `q ${LARGURA} 0 0 ${ALTURA} 0 0 cm /Im${i} Do Q`
    objeto(k, `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${LARGURA} ${ALTURA}] /Resources << /XObject << /Im${i} ${k + 2} 0 R >> >> /Contents ${k + 1} 0 R >>`)
    objeto(k + 1, `<< /Length ${conteudo.length} >>\nstream\n${conteudo}\nendstream`)
    objeto(k + 2, [texto(`<< /Type /XObject /Subtype /Image /Width ${p.w} /Height ${p.h} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${p.jpeg.length} >>\nstream\n`), p.jpeg, texto('\nendstream')])
  })
  const total = 4 + n * 3, xref = tamanho
  let tabela = `xref\n0 ${total}\n0000000000 65535 f \n`
  for (let i = 1; i < total; i++) tabela += `${String(inicios[i]).padStart(10, '0')} 00000 n \n`
  poe(texto(`${tabela}trailer\n<< /Size ${total} /Root 1 0 R /Info 3 0 R >>\nstartxref\n${xref}\n%%EOF\n`))
  const saida = new Uint8Array(tamanho)
  let o = 0
  for (const b of partes) { saida.set(b, o); o += b.length }
  return saida
}

/** Desenha cada página SVG num canvas e devolve o PDF. */
export async function pdfDasFolhas(folhas: string[], titulo: string, escala = 2.5): Promise<Blob> {
  const paginas = []
  for (const svg of folhas) {
    const url = URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml' }))
    try {
      const img = new Image()
      img.src = url
      await img.decode()
      const c = document.createElement('canvas')
      c.width = Math.round(LARGURA * escala); c.height = Math.round(ALTURA * escala)
      const g = c.getContext('2d')!
      g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height)
      g.drawImage(img, 0, 0, c.width, c.height)
      const blob = await new Promise<Blob>((ok, erro) => c.toBlob((b) => (b ? ok(b) : erro(new Error('sem imagem'))), 'image/jpeg', 0.9))
      paginas.push({ jpeg: new Uint8Array(await blob.arrayBuffer()), w: c.width, h: c.height })
    } finally { URL.revokeObjectURL(url) }
  }
  return new Blob([montaPdf(paginas, titulo) as BlobPart], { type: 'application/pdf' })
}

/** Baixa um arquivo com o nome dado. */
export function baixa(blob: Blob, nome: string) {
  const url = URL.createObjectURL(blob), a = document.createElement('a')
  a.href = url; a.download = nome
  document.body.append(a); a.click(); a.remove()
  setTimeout(() => URL.revokeObjectURL(url), 10_000)
}
export const nomeDeArquivo = (titulo: string, ext: string) => `${titulo.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^\w -]+/g, '').trim().replace(/\s+/g, '-').toLowerCase() || 'musica'}.${ext}`
