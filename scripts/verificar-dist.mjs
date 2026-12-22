// Checagens do dist gerado: links internos existentes e peso total com limite.
// Uso: npm run build && npm run check:dist
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { join, dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const raiz = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const dist = join(raiz, 'dist');
const LIMITE_BYTES = 1_500_000; // teto do dist inteiro; hoje fica bem abaixo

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
if (pesoTotal > LIMITE_BYTES) {
  console.error('ERRO: dist acima do limite de peso.');
  erros++;
}

// Links internos: href/src relativos e absolutos sob o base /consultoria
const html = readFileSync(join(dist, 'index.html'), 'utf8');
const refs = [...html.matchAll(/(?:href|src)="([^"]+)"/g)].map((m) => m[1]);
const internos = refs.filter((r) => !/^(https?:|mailto:|tel:|#|data:)/.test(r));
for (const ref of new Set(internos)) {
  const caminho = ref.split(/[?#]/)[0].replace(/^\/?consultoria\//, '').replace(/^\//, '');
  if (!caminho) continue;
  const alvo = join(dist, caminho);
  const ok = existsSync(alvo) || existsSync(join(alvo, 'index.html'));
  console.log(`${ok ? 'ok  ' : 'ERRO'} ${ref}`);
  if (!ok) erros++;
}

// Âncoras internas apontando para ids existentes
const ids = new Set([...html.matchAll(/ id="([^"]+)"/g)].map((m) => m[1]));
for (const ref of new Set(refs.filter((r) => r.startsWith('#') && r.length > 1))) {
  const ok = ids.has(ref.slice(1));
  console.log(`${ok ? 'ok  ' : 'ERRO'} ancora ${ref}`);
  if (!ok) erros++;
}

if (erros > 0) {
  console.error(`${erros} problema(s) no dist.`);
  process.exit(1);
}
console.log('dist aprovado: links internos e peso dentro do limite.');
