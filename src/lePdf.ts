/** Texto de um PDF, linha por linha. O leitor de PDF só é baixado quando alguém abre um. */
export async function textoDoPdf(arquivo: File): Promise<string> {
  const [pdfjs, { default: trabalhador }] = await Promise.all([import('pdfjs-dist'), import('pdfjs-dist/build/pdf.worker.min.mjs?url')])
  pdfjs.GlobalWorkerOptions.workerSrc = trabalhador
  const doc = await pdfjs.getDocument({ data: new Uint8Array(await arquivo.arrayBuffer()) }).promise
  let texto = ''
  for (let n = 1; n <= doc.numPages; n++) {
    for (const item of (await (await doc.getPage(n)).getTextContent()).items) {
      if ('str' in item) texto += item.str + (item.hasEOL ? '\n' : '')
    }
    texto += '\n'
  }
  return texto
}
