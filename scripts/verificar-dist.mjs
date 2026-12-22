// Checagens do dist gerado, para todas as páginas (home, hubs e internas):
// links internos e âncoras existentes, sitemap cobrindo exatamente as
// páginas, peso total e por página (HTML + JS local referenciado),
// canonical/título/descrição, um H1 por página, imagens com dimensões e
// alt, links em nova aba com rel noopener e eventos de medição presentes.
// Uso: npm run build && npm run check:dist
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { join, dirname, resolve, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const raiz = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const dist = join(raiz, 'dist');
const LIMITE_BYTES = 1_500_000; // teto do dist inteiro; hoje fica bem abaixo
// Peso por página: HTML (com CSS inline) + JS local que a página carrega.
// Imagens e fontes ficam fora porque são compartilhadas e já têm srcset.
// Tetos com folga curta sobre o tamanho atual, para pegar regressão cedo.
const LIMITE_PAGINA_HOME = 95_000;
const LIMITE_PAGINA_INTERNA = 65_000;
const BASE = '/consultoria';
const ORIGEM = 'https://julianostrozzi.github.io';

if (!existsSync(dist)) {
  console.error('dist/ nao existe. Rode npm run build antes.');
  process.exit(1);
}

function listar(dir) {
  return readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    const p = join(dir, e.name);
    return e.isDirectory() ? listar(p) : [p];
  });
}

const arquivos = listar(dist);
const pesoTotal = arquivos.reduce((soma, p) => soma + statSync(p).size, 0);
console.log(`dist: ${arquivos.length} arquivos, ${(pesoTotal / 1024).toFixed(1)} KB (limite ${(LIMITE_BYTES / 1024).toFixed(0)} KB)`);

let erros = 0;
function falhar(mensagem) {
  console.error(`ERRO ${mensagem}`);
  erros++;
}
if (pesoTotal > LIMITE_BYTES) falhar('dist acima do limite de peso.');

const paginas = arquivos.filter((p) => p.endsWith('.html')).sort();
const htmlPorPagina = new Map(paginas.map((p) => [p, readFileSync(p, 'utf8')]));
const idsPorPagina = new Map(
  paginas.map((p) => [p, new Set([...htmlPorPagina.get(p).matchAll(/ id="([^"]+)"/g)].map((m) => m[1]))]),
);

/** Resolve uma referência interna para o arquivo dentro do dist. */
function resolver(ref, paginaAtual) {
  const [caminhoBruto, fragmento] = ref.split('#');
  const caminho = caminhoBruto.split('?')[0];
  let alvo;
  if (!caminho) {
    alvo = paginaAtual;
  } else if (caminho === BASE || caminho === `${BASE}/`) {
    alvo = join(dist, 'index.html');
  } else if (caminho.startsWith(`${BASE}/`)) {
    alvo = join(dist, caminho.slice(BASE.length + 1));
  } else if (caminho.startsWith('/')) {
    alvo = join(dist, caminho.slice(1));
  } else {
    alvo = resolve(dirname(paginaAtual), caminho);
  }
  if (existsSync(alvo) && statSync(alvo).isDirectory()) alvo = join(alvo, 'index.html');
  else if (!existsSync(alvo) && existsSync(join(alvo, 'index.html'))) alvo = join(alvo, 'index.html');
  return { alvo, fragmento };
}

const titulos = new Map();
const descricoes = new Map();

for (const pagina of paginas) {
  const nome = relative(dist, pagina);
  const html = htmlPorPagina.get(pagina);
  const refs = [
    ...[...html.matchAll(/(?:href|src)="([^"]+)"/g)].map((m) => m[1]),
    ...[...html.matchAll(/(?:srcset|imagesrcset)="([^"]+)"/g)].flatMap((m) =>
      m[1].split(',').map((parte) => parte.trim().split(/\s+/)[0]),
    ),
  ];
  const internos = refs.filter((r) => r && !/^(https?:|mailto:|tel:|data:)/.test(r));
  for (const ref of new Set(internos)) {
    const { alvo, fragmento } = resolver(ref, pagina);
    let ok = existsSync(alvo);
    if (ok && fragmento && alvo.endsWith('.html')) {
      ok = idsPorPagina.get(alvo)?.has(fragmento) ?? false;
    }
    console.log(`${ok ? 'ok  ' : 'ERRO'} ${nome} -> ${ref}`);
    if (!ok) erros++;
  }

  // Peso da página: HTML + JS local referenciado (sem repetir arquivo).
  const jsDaPagina = new Set(
    internos
      .filter((r) => r.split('?')[0].endsWith('.js'))
      .map((r) => resolver(r, pagina).alvo)
      .filter((alvo) => existsSync(alvo)),
  );
  const pesoPagina =
    statSync(pagina).size + [...jsDaPagina].reduce((soma, p) => soma + statSync(p).size, 0);
  const limitePagina = nome === 'index.html' ? LIMITE_PAGINA_HOME : LIMITE_PAGINA_INTERNA;
  const pesoOk = pesoPagina <= limitePagina;
  console.log(
    `${pesoOk ? 'ok  ' : 'ERRO'} peso ${nome}: ${(pesoPagina / 1024).toFixed(1)} KB (limite ${(limitePagina / 1024).toFixed(0)} KB)`,
  );
  if (!pesoOk) erros++;

  // Estrutura e SEO básico de cada página.
  const caminhoUrl = nome.replace(/index\.html$/, '');
  const urlEsperada = `${ORIGEM}${BASE}/${caminhoUrl}`;
  const canonica = html.match(/<link rel="canonical" href="([^"]+)"/)?.[1];
  if (canonica !== urlEsperada) falhar(`${nome} canonical ${canonica ?? '(ausente)'} != ${urlEsperada}`);
  if (!/<html lang="pt-BR">/.test(html)) falhar(`${nome} sem lang="pt-BR"`);
  const h1s = [...html.matchAll(/<h1[\s>]/g)].length;
  if (h1s !== 1) falhar(`${nome} com ${h1s} H1 (esperado 1)`);
  const titulo = html.match(/<title>([^<]+)<\/title>/)?.[1]?.trim();
  if (!titulo) falhar(`${nome} sem title`);
  else if (titulos.has(titulo)) falhar(`${nome} title repetido com ${titulos.get(titulo)}`);
  else titulos.set(titulo, nome);
  const descricao = html.match(/<meta name="description" content="([^"]+)"/)?.[1]?.trim();
  if (!descricao) falhar(`${nome} sem meta description`);
  else if (descricoes.has(descricao)) falhar(`${nome} description repetida com ${descricoes.get(descricao)}`);
  else descricoes.set(descricao, nome);

  // Ids duplicados quebram âncora e medição por seção.
  const ids = [...html.matchAll(/ id="([^"]+)"/g)].map((m) => m[1]);
  const duplicados = ids.filter((id, i) => ids.indexOf(id) !== i);
  if (duplicados.length) falhar(`${nome} ids duplicados: ${[...new Set(duplicados)].join(', ')}`);

  // Imagens: dimensões para não pular o layout, alt sempre presente e no
  // máximo uma com prioridade alta por página (a foto do hero da home).
  const imgs = [...html.matchAll(/<img\b[^>]*>/g)].map((m) => m[0]);
  let prioridadeAlta = 0;
  for (const img of imgs) {
    if (!/\bwidth="\d+"/.test(img) || !/\bheight="\d+"/.test(img)) {
      falhar(`${nome} img sem width/height: ${img.slice(0, 120)}`);
    }
    if (!/\balt="/.test(img)) falhar(`${nome} img sem alt: ${img.slice(0, 120)}`);
    if (/fetchpriority="high"/.test(img)) prioridadeAlta++;
  }
  if (prioridadeAlta > 1) falhar(`${nome} com ${prioridadeAlta} imagens fetchpriority="high"`);

  // Link em nova aba sempre com rel noopener.
  for (const tag of html.matchAll(/<a\b[^>]*target="_blank"[^>]*>/g)) {
    if (!/rel="[^"]*noopener/.test(tag[0])) {
      falhar(`${nome} link target="_blank" sem noopener: ${tag[0].slice(0, 120)}`);
    }
  }
}

// Sitemap precisa listar exatamente a URL canônica de cada página gerada,
// o índice precisa apontar para ele e o robots.txt para o índice.
const sitemap = arquivos.find((p) => /sitemap-\d+\.xml$/.test(p));
if (!sitemap) {
  falhar('sitemap-*.xml nao encontrado no dist.');
} else {
  const xml = readFileSync(sitemap, 'utf8');
  const urlsNoSitemap = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
  const urlsEsperadas = paginas.map(
    (p) => `${ORIGEM}${BASE}/${relative(dist, p).replace(/index\.html$/, '')}`,
  );
  for (const url of urlsEsperadas) {
    const ok = urlsNoSitemap.includes(url);
    console.log(`${ok ? 'ok  ' : 'ERRO'} sitemap ${url}`);
    if (!ok) erros++;
  }
  for (const url of urlsNoSitemap) {
    if (!urlsEsperadas.includes(url)) falhar(`sitemap com URL sem página: ${url}`);
  }
  const indice = join(dist, 'sitemap-index.xml');
  if (!existsSync(indice) || !readFileSync(indice, 'utf8').includes(relative(dist, sitemap))) {
    falhar('sitemap-index.xml ausente ou sem apontar para o sitemap.');
  }
  const robots = join(dist, 'robots.txt');
  if (!existsSync(robots) || !/sitemap-index\.xml/.test(readFileSync(robots, 'utf8'))) {
    falhar('robots.txt ausente ou sem apontar para o sitemap-index.xml.');
  }
}

// Triagem e medição precisam estar no build: se um refactor apagar um
// evento ou o atalho de pular a triagem, o CI acusa aqui.
const jsTotal = arquivos
  .filter((p) => p.endsWith('.js'))
  .map((p) => readFileSync(p, 'utf8'))
  .join('\n');
for (const evento of [
  'triagem_iniciada',
  'triagem_passo',
  'triagem_concluida',
  'clique_whatsapp',
  'clique_agenda',
  'secao_vista',
]) {
  if (!jsTotal.includes(evento)) falhar(`evento ${evento} nao encontrado no JS do dist.`);
}
const home = htmlPorPagina.get(join(dist, 'index.html')) ?? '';
if (!home.includes('id="triagem"')) falhar('home sem a triagem (id="triagem").');
if (!home.includes('data-medicao-origem="triagem-pular"')) {
  falhar('home sem o atalho de pular a triagem para o WhatsApp.');
}
if (!jsTotal.includes('triagem-resultado')) falhar('JS sem a origem triagem-resultado.');

if (erros > 0) {
  console.error(`${erros} problema(s) no dist.`);
  process.exit(1);
}
console.log(
  'dist aprovado: links internos, ancoras, sitemap, peso total e por pagina, SEO basico, imagens e medicao.',
);
