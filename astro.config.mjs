// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

// Decisao de caminhos (migracao 22/12/2026, revista nas paginas internas):
// a home aprovada usa caminhos relativos (img/, favicon.svg) e eles foram
// mantidos nela. Nas paginas internas, assets e links internos usam a base
// absoluta (/consultoria/...), porque caminho relativo so resolve na raiz.
// As fontes no CSS tambem sao absolutas sob a base, pelo mesmo motivo: o
// CSS vai inline em toda pagina e a URL da fonte resolve contra o documento.
// Se um dia houver dominio proprio, trocar site, remover o base e ajustar
// os caminhos /consultoria/ do CSS.
export default defineConfig({
  site: 'https://julianostrozzi.github.io',
  base: '/consultoria',
  compressHTML: true,
  build: {
    // O CSS aprovado era inline no <head>. Inline mantem a primeira
    // pintura sem requisicao extra de CSS, igual ao aprovado.
    inlineStylesheets: 'always',
  },
  integrations: [
    // Com base, a integracao gera cada pagina com e sem barra final; fica
    // so a forma canonica com barra, igual aos canonicals.
    sitemap({ filter: (page) => page.endsWith('/') }),
  ],
});
