// Gera src/catalogo.json e public/midia a partir do iNaturalist.
// Uso: npm run catalogo   (precisa de ffmpeg). Pode ser interrompido e retomado: usa .cache/.
// scripts/fotos-rejeitadas.json: ids de fotos em que o pássaro não aparece bem (ovos, ninho, escondido).
// scripts/rejeitados.json: ids de áudio descartados na revisão (tela #revisar do app).
import { execFile } from 'node:child_process'
import { existsSync } from 'node:fs'
import { mkdir, readFile, readdir, rename, rm, writeFile } from 'node:fs/promises'
import { createHash } from 'node:crypto'
import { promisify } from 'node:util'

const run = promisify(execFile)
const API = 'https://api.inaturalist.org/v1/'
const AVES = 3
const POR_REGIAO = 30 // espécies mais gravadas de cada região
const CLIPES = 3 // clipes por espécie
const CANDIDATOS = 7 // gravações analisadas por espécie
const MIN_OBS = 10 // observações na região para a espécie "ser de lá"
const DURACAO = 12 // segundos por clipe
const MAX_BYTES = 40e6
// Sem licenças ND: cortamos os áudios e redimensionamos as fotos.
const LICENCAS = ['cc0', 'cc-by', 'cc-by-sa', 'cc-by-nc', 'cc-by-nc-sa']
const REGIOES = {
  norte: [9316, 13328, 10033, 13332, 12596, 12597, 9181],
  nordeste: [12590, 7988, 13329, 13331, 12593, 7293, 12595, 8116, 12598],
  'centro-oeste': [12591, 12592, 8239, 7555],
  sudeste: [13330, 7302, 13333, 13334],
  sul: [12594, 9470, 7994],
}
const BRASIL = 6878
const MIDIA = 'public/midia'
const dorme = (ms) => new Promise((r) => setTimeout(r, ms))

await mkdir('.cache/api', { recursive: true })
await mkdir('.cache/audio', { recursive: true })
await mkdir(MIDIA, { recursive: true })
const rejeitados = new Set(JSON.parse(await readFile('scripts/rejeitados.json', 'utf8')).map(Number))

const fotosRuins = new Set(JSON.parse(await readFile('scripts/fotos-rejeitadas.json', 'utf8')))

async function busca(url, tentativas = 5) {
  for (let i = 0; ; i++) {
    try {
      const r = await fetch(url, { signal: AbortSignal.timeout(60_000) })
      if (r.ok) return r
      if (r.status !== 429 && r.status < 500) throw Object.assign(new Error(`HTTP ${r.status} ${url}`), { fatal: true })
      throw new Error(`HTTP ${r.status} ${url}`)
    } catch (e) {
      if (e.fatal || i >= tentativas - 1) throw e
      await dorme(2000 * 2 ** i)
    }
  }
}

// O iNaturalist pede ~1 requisição por segundo: a API é chamada em fila.
let fila = Promise.resolve()
async function api(caminho, params) {
  const url = API + caminho + '?' + new URLSearchParams(params)
  const arq = `.cache/api/${createHash('sha1').update(url).digest('hex')}.json`
  if (existsSync(arq)) return JSON.parse(await readFile(arq, 'utf8'))
  const p = fila.then(async () => {
    const d = await (await busca(url)).json()
    await writeFile(arq, JSON.stringify(d))
    await dorme(1000)
    return d
  })
  fila = p.catch(() => {})
  return p
}

async function emParalelo(itens, n, f) {
  const saida = new Array(itens.length)
  let i = 0
  await Promise.all(Array.from({ length: n }, async () => {
    while (i < itens.length) { const k = i++; saida[k] = await f(itens[k], k) }
  }))
  return saida
}

// Energia (dB) por faixa de 500 Hz a cada 1/4 s. Medir por faixa separa o canto do vento, rio e insetos.
const TAXA = 16000, N = 512, FAIXAS = 15
const HANN = Float64Array.from({ length: N }, (_, i) => 0.5 - 0.5 * Math.cos((2 * Math.PI * i) / N))
function fft(re, im) {
  for (let i = 1, j = 0; i < N; i++) {
    let b = N >> 1
    for (; j & b; b >>= 1) j ^= b
    j ^= b
    if (i < j) { [re[i], re[j]] = [re[j], re[i]]; [im[i], im[j]] = [im[j], im[i]] }
  }
  for (let t = 2; t <= N; t <<= 1) {
    for (let k = 0; k < t / 2; k++) {
      const c = Math.cos((-2 * Math.PI * k) / t), s = Math.sin((-2 * Math.PI * k) / t)
      for (let i = k; i < N; i += t) {
        const j = i + t / 2, x = re[j] * c - im[j] * s, y = re[j] * s + im[j] * c
        re[j] = re[i] - x; im[j] = im[i] - y; re[i] += x; im[i] += y
      }
    }
  }
}
function espectro(a) {
  const Q = TAXA / 4, faixas = Array.from({ length: FAIXAS }, () => [])
  for (let i = 0; i + Q <= a.length; i += Q) {
    const e = new Float64Array(FAIXAS)
    for (let f = i; f + N <= i + Q; f += N) {
      const re = Float64Array.from(HANN, (h, k) => h * a[f + k]), im = new Float64Array(N)
      fft(re, im)
      for (let k = 16; k < 16 + FAIXAS * 16; k++) e[(k >> 4) - 1] += re[k] ** 2 + im[k] ** 2
    }
    e.forEach((x, b) => faixas[b].push(10 * Math.log10(x + 1)))
  }
  return faixas
}

// Na faixa em que o canto mais se destaca, mede o contraste (dB) e acha a janela com mais canto.
function analisa(pcm) {
  const faixas = espectro(new Int16Array(pcm.buffer.slice(pcm.byteOffset, pcm.byteOffset + (pcm.length & ~1))))
  if (faixas[0].length < 8) return null
  let melhor = null
  for (const db of faixas) {
    const ord = [...db].sort((x, y) => x - y), q = (p) => ord[Math.floor(p * (ord.length - 1))]
    const contraste = q(0.95) - q(0.2)
    if (!melhor || contraste > melhor.contraste) melhor = { contraste, piso: q(0.2) + 6, db }
  }
  const { contraste, piso, db } = melhor
  const n = Math.min(DURACAO * 4, db.length)
  let maior = -1, ini = 0
  for (let i = 0; i + n <= db.length; i++) {
    let s = 0
    for (let j = i; j < i + n; j++) s += Math.max(0, db[j] - piso)
    if (s > maior) { maior = s; ini = i }
  }
  return { contraste, inicio: ini / 4 }
}

async function preparaAudio(s) {
  const meta = `.cache/audio/${s.id}.json`, mp3 = `.cache/audio/${s.id}.mp3`
  if (existsSync(meta)) return JSON.parse(await readFile(meta, 'utf8'))
  const bruto = `.cache/audio/${s.id}.orig`
  let res = null
  const r = await busca(s.url, 1)
  if (Number(r.headers.get('content-length') ?? 0) <= MAX_BYTES) {
    await writeFile(bruto, Buffer.from(await r.arrayBuffer()))
    try {
      const base = ['-v', 'error', '-nostdin', '-t', '180', '-i', bruto, '-vn', '-ac', '1']
      const { stdout } = await run('ffmpeg', [...base, '-af', 'highpass=f=400', '-ar', '16000', '-f', 's16le', '-'],
        { encoding: 'buffer', maxBuffer: 64e6 })
      res = analisa(stdout)
      if (res) {
        await run('ffmpeg', ['-v', 'error', '-nostdin', '-y', '-ss', String(res.inicio), '-t', String(DURACAO), '-i', bruto,
          '-vn', '-ac', '1', '-ar', '44100', '-map_metadata', '-1',
          '-af', 'highpass=f=150,loudnorm=I=-18:TP=-2:LRA=11,afade=t=in:d=0.05', '-ar', '44100', '-b:a', '96k', mp3])
      }
    } catch (e) {
      res = null
      console.warn(`  áudio ${s.id} ilegível: ${String(e.message).split('\n')[0]}`)
    }
    await rm(bruto, { force: true })
  }
  await writeFile(meta, JSON.stringify(res))
  return res
}

const fotoOk = (p) => p && !fotosRuins.has(p.id) && LICENCAS.includes(p.license_code) && !(p.flags?.length)
const pt = { locale: 'pt-BR', preferred_place_id: BRASIL }
const comSom = { taxon_id: AVES, sounds: true, quality_grade: 'research', sound_license: LICENCAS.join(',') }

// 1. Espécies mais gravadas de cada região
const especies = new Map()
for (const lugares of Object.values(REGIOES)) {
  const d = await api('observations/species_counts', { place_id: lugares.join(','), ...comSom, ...pt, per_page: 60 })
  d.results.filter((x) => x.taxon.rank === 'species' && x.taxon.preferred_common_name)
    .slice(0, POR_REGIAO).forEach((x) => especies.set(x.taxon.id, x.taxon))
}
const ids = [...especies.keys()]
console.log(`${ids.length} espécies candidatas`)

// 2. Presença e frequência por região (todas as observações, com ou sem som)
const freq = {}
for (const [r, lugares] of Object.entries({ brasil: [BRASIL], ...REGIOES })) {
  const d = await api('observations/species_counts', { place_id: lugares.join(','), taxon_id: ids.join(','), quality_grade: 'research', per_page: 500 })
  freq[r] = new Map(d.results.map((x) => [x.taxon.id, x.count]))
}

// 3. Mídia
const feitas = await emParalelo(ids, 6, async (id) => {
  const t = especies.get(id)
  let foto = t.default_photo, fonte = `https://www.inaturalist.org/photos/${foto?.id}`
  if (!fotoOk(foto)) {
    const d = await api(`taxa/${id}`, pt)
    foto = d.results[0]?.taxon_photos?.map((x) => x.photo).find(fotoOk)
  }
  if (!foto) {
    const d = await api('observations', { taxon_id: id, place_id: BRASIL, photos: true, quality_grade: 'research', photo_license: LICENCAS.join(','), order_by: 'votes', per_page: 10 })
    foto = d.results.flatMap((o) => o.photos).find(fotoOk)
  }
  if (!foto) return console.warn(`- ${t.name}: sem foto licenciada`)
  fonte = `https://www.inaturalist.org/photos/${foto.id}`

  const d = await api('observations', { ...comSom, taxon_id: id, place_id: BRASIL, order_by: 'votes', per_page: 60 })
  const todos = d.results.flatMap((o) => o.sounds.filter((s) => LICENCAS.includes(s.license_code) && s.file_url && !s.hidden && !s.flags?.length && !rejeitados.has(s.id))
    .slice(0, 1).map((s) => ({ id: s.id, url: s.file_url, credito: s.attribution, licenca: s.license_code, fonte: o.uri, autor: o.user.id })))
  // Autores variados primeiro, para os clipes não soarem todos iguais
  const vistos = new Map()
  const cand = todos.map((s) => { const n = vistos.get(s.autor) ?? 0; vistos.set(s.autor, n + 1); return { ...s, n } })
    .sort((a, b) => a.n - b.n).slice(0, CANDIDATOS)
  const bons = []
  for (const s of cand) {
    try { const a = await preparaAudio(s); if (a) bons.push({ ...s, ...a }) } catch (e) { console.warn(`  áudio ${s.id}: ${e.message}`) }
  }
  bons.sort((a, b) => b.contraste - a.contraste)
  const sons = bons.filter((s) => s.contraste >= 8).slice(0, CLIPES)
  if (sons.length < 2) return console.warn(`- ${t.name}: só ${sons.length} áudio(s) bom(ns)`)

  const arqFoto = `${MIDIA}/f${foto.id}.jpg`
  if (!existsSync(arqFoto)) {
    const bruto = `.cache/f${foto.id}.orig`, tmp = `.cache/f${foto.id}.jpg`
    await writeFile(bruto, Buffer.from(await (await busca(foto.url.replace('/square.', '/large.'))).arrayBuffer()))
    await run('ffmpeg', ['-v', 'error', '-nostdin', '-y', '-i', bruto, '-vf', "scale='min(900,iw)':-2", '-frames:v', '1', '-q:v', '4', '-map_metadata', '-1', tmp])
    await rename(tmp, arqFoto)
    await rm(bruto)
  }
  for (const s of sons) await writeFile(`${MIDIA}/s${s.id}.mp3`, await readFile(`.cache/audio/${s.id}.mp3`))
  const nome = t.preferred_common_name
  return {
    id, nome: nome[0].toUpperCase() + nome.slice(1).toLowerCase(), cientifico: t.name,
    freq: Object.fromEntries(Object.entries(freq).map(([r, m]) => [r, m.get(id) ?? 0]).filter(([, n]) => n >= MIN_OBS)),
    foto: { arquivo: `f${foto.id}.jpg`, credito: foto.attribution, licenca: foto.license_code, fonte },
    sons: sons.map((s) => ({ id: s.id, arquivo: `s${s.id}.mp3`, credito: s.credito, licenca: s.licenca, fonte: s.fonte, contraste: Math.round(s.contraste) })),
  }
})

const catalogo = feitas.filter(Boolean).sort((a, b) => (b.freq.brasil ?? 0) - (a.freq.brasil ?? 0))
if (catalogo.length < 20) throw new Error(`Só ${catalogo.length} espécies: catálogo não gravado`)
await writeFile('src/catalogo.json', JSON.stringify(catalogo, null, 1) + '\n')
const usados = new Set(catalogo.flatMap((e) => [e.foto.arquivo, ...e.sons.map((s) => s.arquivo)]))
for (const f of await readdir(MIDIA)) if (/^[fs]\d+\.(jpg|mp3)$/.test(f) && !usados.has(f)) await rm(`${MIDIA}/${f}`)
console.log(`${catalogo.length} espécies, ${catalogo.reduce((n, e) => n + e.sons.length, 0)} áudios`)
for (const r of Object.keys(freq)) console.log(`  ${r}: ${catalogo.filter((e) => e.freq[r]).length}`)
