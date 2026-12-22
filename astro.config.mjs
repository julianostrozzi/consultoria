// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

// Decisao de caminhos (migracao 22/12/2026): o HTML aprovado usa caminhos
// relativos (fontes/, img/, favicon.svg). Eles foram mantidos identicos nos
// componentes e no CSS, porque funcionam tanto em /consultoria/ (GitHub
// Pages) quanto na raiz, sem depender do base. O base abaixo so prefixa os
// assets gerados pelo Astro (_astro/*.js) e as URLs do sitemap.
export default defineConfig({
  site: 'https://julianostrozzi.github.io',
  base: '/consultoria',
  compressHTML: true,
  build: {
    // O CSS aprovado era inline no <head> e referencia fontes/ por caminho
    // relativo ao documento. Inline mantem esse comportamento exato (e a
    // primeira pintura sem requisicao extra de CSS), igual ao aprovado.
    inlineStylesheets: 'always',
  },
  integrations: [
    // Com base, a integracao gera /consultoria e /consultoria/; fica so a
    // forma canonica com barra, igual ao canonical aprovado.
    sitemap({ filter: (page) => page.endsWith('/consultoria/') }),
  ],
});
