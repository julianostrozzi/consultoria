# Site STROZZI (Astro + TypeScript)

Migração técnica do site aprovado em 22/12/2026, sem mudar visual, textos nem
preços. A fonte aprovada era uma página única com CSS e scripts inline; aqui o
mesmo conteúdo vive em componentes Astro, CSS em arquivo próprio e scripts em
TypeScript.

## Como rodar

Requer Node 24 (mínimo 22.23.4, exigência do Astro 7).

```bash
npm ci
npm run dev       # desenvolvimento
npm run check     # astro check (tipos)
npm run build     # gera dist/
npm run preview   # serve o dist/ localmente
npm run check:dist  # links internos e peso do dist (depois do build)
```

## Como publicar (GitHub Pages)

1. Subir este projeto para o repositório `julianostrozzi/consultoria`
   (branch própria primeiro, para revisar).
2. Em Settings > Pages, trocar a fonte para **GitHub Actions**.
3. Merge na `main` dispara `.github/workflows/deploy.yml`, que faz build e
   publica o `dist/` com as actions oficiais do Pages.
4. Os binários (fontes woff2, imagens WebP, `og.jpg`, `apple-touch-icon.png`)
   continuam versionados onde já estavam (raiz, `fontes/`, `img/`); os
   workflows copiam esses arquivos para `public/` antes do build, sem
   duplicar binário no repositório.

Pull requests e branches rodam `.github/workflows/ci.yml` (install, check,
build, links internos e peso). O Dependabot atualiza npm e actions toda
segunda-feira.

## O que cada pasta faz

- `src/pages/index.astro`: monta a página com os componentes, na ordem aprovada.
- `src/layouts/Base.astro`: `<head>` aprovado (metas, OG, JSON-LD, GA4, preloads).
- `src/components/`: uma seção por arquivo (Header, Hero, Triagem, Metodo,
  Pacotes, Prova, Manifesto, Pensamento, Sobre, Agendar, Faq, CtaFinal, Rodape).
  O HTML dentro deles é o trecho exato da página aprovada.
- `src/styles/global.css`: o CSS aprovado, idêntico, sem Tailwind nesta rodada.
- `src/scripts/`: comportamento em TypeScript (`triagem`, `interacoes` com
  reveal, barra mobile e FAQ, `medicao` com eventos GA4/Pixel, `terceiros`
  com Clarity e Pixel em tempo ocioso).
- `public/`: `fontes/`, `img/`, `favicon.svg`, `apple-touch-icon.png` e
  `robots.txt`, copiados como estão para o `dist/`.
- `scripts/verificar-dist.mjs`: checagem usada no CI.
- `capturas/`: prova visual da migração (não vai para o repositório).

## Decisões da migração

- **Caminhos relativos mantidos.** O aprovado usa `fontes/`, `img/` e
  `favicon.svg` relativos; continuam idênticos nos componentes e no CSS.
  O `base: '/consultoria'` do `astro.config.mjs` só prefixa o JS gerado
  (`_astro/`) e as URLs do sitemap. Assim a página funciona em
  `/consultoria/` e também na raiz, se um dia houver domínio próprio
  (nesse caso, trocar `site` e remover o `base`).
- **CSS inline no HTML final** (`build.inlineStylesheets: 'always'`), como no
  aprovado: o CSS referencia `fontes/` relativo ao documento e a primeira
  pintura não espera uma requisição extra. No build aparecem avisos do Vite
  de que `fontes/*.woff2` "didn't resolve at build time": é esperado, o
  caminho fica como está e resolve no navegador.
- **`is:inline` só no `<head>`**: o script que marca `js` e respeita
  `?medicao=off` precisa rodar antes da pintura, o snippet do GA4 e o
  JSON-LD precisam sair verbatim. Todo o resto é TypeScript processado.
- **`compressHTML: true`**: conferido por captura, sem diferença visual.
- **Sitemap** pela integração oficial `@astrojs/sitemap`, com filtro para
  sair só a URL canônica `https://julianostrozzi.github.io/consultoria/`
  (com `base`, a integração gerava também a forma sem barra final).
  `robots.txt` novo em `public/`, apontando para o sitemap. A prévia não
  tinha nenhum dos dois.
- **Prova da migração** (22/12/2026, Chromium local, externos bloqueados):
  capturas desktop 1440 e mobile 390 de hero, pacotes e CTA final ficaram
  byte a byte idênticas às do aprovado; textos visíveis idênticos; primeira
  carga desktop de 172.611 bytes em 9 requisições (aprovado) para 166.762
  bytes em 10 requisições (Astro, o JS virou arquivo próprio). Sem gzip;
  no Pages os dois encolhem.
