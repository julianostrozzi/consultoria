# Site STROZZI (Astro + TypeScript)

Migração técnica do site aprovado em 22/12/2026, sem mudar visual, textos nem
preços da home. A fonte aprovada era uma página única com CSS e scripts
inline; aqui o mesmo conteúdo vive em componentes Astro, CSS em arquivo
próprio e scripts em TypeScript.

Em 22/12/2026 o site ganhou as páginas de serviço e de marketplace (mais os
hubs `/servicos/` e `/marketplaces/`), reaproveitando componentes e
identidade aprovados. A home só ganhou navegação e links internos discretos:
links de Serviços e Marketplaces no header e no rodapé, canais clicáveis na
faixa de canais e atalho para a página de cada serviço nos cards de pacotes.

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

- `src/pages/index.astro`: monta a home com os componentes, na ordem aprovada.
- `src/pages/servicos/` e `src/pages/marketplaces/`: uma página por arquivo,
  declarando os dados tipados da página (título, descrição, conteúdo, FAQ,
  relacionados). Os `index.astro` de cada pasta são os hubs.
- `src/dados/paginas.ts`: tipos das páginas internas e constantes (agenda,
  WhatsApp, base e helpers de link).
- `src/layouts/Base.astro`: `<head>` aprovado (metas, OG, JSON-LD, GA4,
  preloads). Sem props sai o head da home; as páginas internas passam
  título, descrição, caminho e JSON-LD próprio (WebPage ou CollectionPage,
  BreadcrumbList, Service quando cabe e FAQPage da página).
- `src/components/`: uma seção por arquivo (Header, Hero, Triagem, Metodo,
  Pacotes, Prova, Manifesto, Pensamento, Sobre, Agendar, Faq, CtaFinal,
  Rodape), mais `PaginaInterna` e `PaginaHub`, que montam as páginas novas
  reaproveitando Header, Rodape, CtaFinal e as classes aprovadas. Header,
  Rodape e CtaFinal aceitam props opcionais; sem props, saem como aprovados.
- `src/styles/global.css`: o CSS aprovado, sem Tailwind, com um bloco final
  para links internos, rodapé e páginas internas.
- `src/scripts/`: comportamento em TypeScript (`triagem` guiada em 3 passos,
  `interacoes` com reveal, barra mobile e FAQ, `eventos` com a medição
  tipada, `medicao` com cliques e seções, `terceiros` com Clarity e Pixel
  em tempo ocioso).
- `public/`: `fontes/`, `img/`, `favicon.svg`, `apple-touch-icon.png` e
  `robots.txt`, copiados como estão para o `dist/`.
- `scripts/verificar-dist.mjs`: checagem usada no CI (links internos e
  âncoras de todas as páginas, sitemap exato, peso total e por página,
  canonical/título/descrição, um H1, imagens com dimensões e eventos de
  medição presentes no build).
- `capturas/`: prova visual da migração (não vai para o repositório).

## Decisões da migração

- **Caminhos: home relativa, páginas internas absolutas sob a base.** O
  aprovado usa `img/` e `favicon.svg` relativos e a home continua assim. Nas
  páginas internas, assets e links internos usam `/consultoria/...`
  (via `import.meta.env.BASE_URL`), porque caminho relativo só resolve na
  raiz. As fontes no CSS também são absolutas sob a base
  (`/consultoria/fontes/...`): o CSS vai inline em toda página e a URL da
  fonte resolve contra o documento, então o caminho relativo quebraria nas
  subpáginas. Se um dia houver domínio próprio, trocar `site`, remover o
  `base` e ajustar os caminhos `/consultoria/` do CSS.
- **CSS inline no HTML final** (`build.inlineStylesheets: 'always'`), como no
  aprovado: a primeira pintura não espera uma requisição extra. No build
  aparecem avisos do Vite de que as fontes "didn't resolve at build time":
  é esperado, o caminho fica como está e resolve no navegador.
- **Nav com Serviços e Marketplaces.** Com dois links a mais, os links do
  header só cabem a partir de 1150px (antes 1000px); abaixo disso vale o
  padrão mobile aprovado, com marca e CTAs.
- **`is:inline` só no `<head>`**: o script que marca `js` e respeita
  `?medicao=off` precisa rodar antes da pintura, o snippet do GA4 e o
  JSON-LD precisam sair verbatim. Todo o resto é TypeScript processado.
- **`compressHTML: true`**: conferido por captura, sem diferença visual.
- **Sitemap** pela integração oficial `@astrojs/sitemap`, com filtro para
  sair só a forma canônica com barra final de cada página (com `base`, a
  integração gera também a forma sem barra). `robots.txt` em `public/`,
  apontando para o sitemap.
- **Prova da migração** (22/12/2026, Chromium local, externos bloqueados):
  capturas desktop 1440 e mobile 390 de hero, pacotes e CTA final ficaram
  byte a byte idênticas às do aprovado; textos visíveis idênticos; primeira
  carga desktop de 172.611 bytes em 9 requisições (aprovado) para 166.762
  bytes em 10 requisições (Astro, o JS virou arquivo próprio). Sem gzip;
  no Pages os dois encolhem.

## Páginas internas (22/12/2026)

- Serviços: `/servicos/` (hub), `/servicos/diagnostico-express/`,
  `/servicos/setup-de-ecommerce/`,
  `/servicos/acompanhamento-e-consultoria/`.
- Marketplaces: `/marketplaces/` (hub), `/marketplaces/mercado-livre/`,
  `/marketplaces/shopee/`, `/marketplaces/amazon/`,
  `/marketplaces/magalu/`, `/marketplaces/americanas/`,
  `/marketplaces/loja-propria/`.
- Cada página tem title e description próprios mirando busca real, H1 claro,
  conteúdo específico do serviço ou canal, FAQ curta, CTA único da conversa
  gratuita de 15 minutos e WhatsApp com mensagem citando a página.
- Regras de texto das páginas novas: preços só os confirmados (Diagnóstico
  Express a partir de R$ 340, consultoria por hora a partir de R$ 170/h,
  acompanhamento a partir de R$ 765/mês, Setup e operação sob consulta),
  nenhum travessão, nenhuma taxa de marketplace cravada em número (o texto
  manda conferir a tabela vigente do canal) e nenhum caso ou resultado
  inventado.
- Prova desta rodada (22/12/2026, Chromium local servindo o `dist/`):
  capturas em `capturas/` da página do Mercado Livre (desktop e mobile), do
  hub de serviços e da home com a navegação nova; texto visível da home
  conferido por diff, só com as inserções de navegação e links.

## Triagem guiada (22/12/2026)

A triagem da home virou um caminho guiado em 3 passos, só no navegador:
momento (não vendo online, vendo pouco, já vendo e quero organizar), canal
(Mercado Livre, Shopee, Amazon, Magalu, Americanas, loja própria ou ainda
não sei) e dor principal (começar do zero, anúncio que não vende, operação
bagunçada, preço e margem, reputação e prazo ou outro). Um passo por vez,
botões grandes, voltar sem perder as respostas, progresso discreto com
`progressbar`, foco no título de cada passo e atalho visível para chamar
direto no WhatsApp sem responder. Sem JavaScript, ficam os três caminhos
do `noscript`, como no aprovado.

O resultado mostra o resumo das três respostas, recomenda um caminho
(Diagnóstico Express, Setup ou acompanhamento, conforme momento e dor),
linka a página do serviço e a página do canal (hub de marketplaces quando
o canal é "ainda não sei"), traz a agenda da conversa gratuita de 15
minutos e o WhatsApp com mensagem pré-preenchida citando momento, canal e
dor em frase natural. Preços citados são só os confirmados (Diagnóstico a
partir de R$ 340, acompanhamento a partir de R$ 765/mês, Setup sob
consulta) e o resultado lembra que não há promessa de resultado.

## Medição: eventos (GA4 e Clarity)

Eventos tipados em `src/scripts/eventos.ts`. Cada evento vai para o GA4
com parâmetros e para o Clarity como evento nomeado. Só entram ids
fechados de escolha, o caminho da página (sem query) e a origem do
clique: nenhum dado pessoal e nenhum texto livre. Se `gtag` ou `clarity`
não existirem (bloqueador, `?medicao=off`), registrar vira no-op.

| Evento | Quando | Parâmetros |
| --- | --- | --- |
| `triagem_iniciada` | primeira resposta da triagem (1x por carregamento) | `pagina` |
| `triagem_passo` | cada resposta | `passo` (momento, canal ou dor), `escolha` (id) |
| `triagem_concluida` | resultado exibido | `momento`, `canal`, `dor`, `servico` recomendado |
| `clique_whatsapp` | clique em link `wa.me` | `origem`, `pagina` |
| `clique_agenda` | clique em link da agenda | `origem`, `pagina` |
| `secao_vista` | seção com id cruza o meio da tela (1x por seção) | `secao`, `pagina` |

`origem` é o `data-medicao-origem` do link quando existe
(`triagem-resultado`, `triagem-pular`), senão o id da seção (`inicio`,
`momento`, `pacotes`...), `cabecalho`, `rodape` ou `barra-mobile`. Assim
dá para ler conversão por seção e por página, inclusive nas internas.

Nomes legados do site publicado continuam saindo para não quebrar o
histórico: `whatsapp_click` (agora com `link_url` sem a query, para a
mensagem pré-preenchida não ir para a medição), `agendamento_click` e
`faq_open`, além de Contact e Schedule no Pixel. Os antigos
`triagem_momento`, `triagem_dor` e `triagem_resultado_click` foram
substituídos pelos eventos da tabela acima.

## Qualidade automática (22/12/2026)

- **Imagens**: dimensões e `srcset` já estavam corretos e foram conferidos
  contra os arquivos (recorte 360/480/720, painel 560/1000). Entrou só
  `decoding="async"` nas imagens raster. Não houve otimização nova no
  build de propósito: os binários vivem fora de `public/` no repositório
  e o CI copia uma lista fechada de arquivos, então gerar variantes novas
  exigiria mudar esse fluxo. O `check:dist` agora cobra `width`, `height`
  e `alt` em toda imagem e no máximo um `fetchpriority="high"` por página.
- **Transição entre páginas**: fade curto de 0,18s via View Transitions
  do navegador (`@view-transition` no CSS, sem JavaScript e sem roteador
  do Astro, para não mexer no ciclo de vida dos scripts). Navegador sem
  suporte troca de página como sempre e `prefers-reduced-motion` desliga
  a transição por completo.
- **Checagens do dist** (`npm run check:dist`, também no CI): links
  internos e âncoras de todas as páginas, sitemap listando exatamente as
  páginas geradas (índice e `robots.txt` apontando para ele), peso total
  (teto de 1.500.000 bytes, sem afrouxar) e peso por página (HTML com CSS
  inline + JS local: home até 95.000 bytes, internas até 65.000),
  canonical igual à URL da página, título e descrição únicos, um H1,
  `lang="pt-BR"`, ids sem duplicar, links em nova aba com
  `rel="noopener"` e presença dos eventos de medição e da triagem no
  build.
- **Prova desta rodada** (22/12/2026, Chromium local servindo o `dist/`,
  externos bloqueados): fluxo completo da triagem com voltar, refazer,
  teclado (Enter avança, foco no título), três combinações de resultado
  com mensagem de WhatsApp conferida letra a letra, eventos capturados,
  mobile 390 sem rolagem horizontal e barra mobile recolhida no
  resultado. Capturas em `capturas/triagem-*.png` (desktop e mobile,
  passo e resultado).
