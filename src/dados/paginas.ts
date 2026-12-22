/* Tipos e constantes das páginas internas (serviços e marketplaces).
   Cada página em src/pages/ declara os próprios dados neste formato e o
   componente PaginaInterna.astro monta o HTML. Texto novo sem travessão,
   preços só os confirmados e nenhum número inventado. */

export const AGENDA_URL = 'https://calendar.app.google/VEY8WR7DD1QH2AjC9';
export const WHATS_NUMERO = '5527992693208';
export const SITE_URL = 'https://julianostrozzi.github.io/consultoria/';

/** Base do Astro com barra final garantida: '/consultoria/'. */
export const BASE = import.meta.env.BASE_URL.endsWith('/')
  ? import.meta.env.BASE_URL
  : `${import.meta.env.BASE_URL}/`;

/** Link interno a partir da raiz do site: linkInterno('servicos/'). */
export function linkInterno(caminho: string): string {
  return `${BASE}${caminho}`;
}

/** WhatsApp com mensagem pré-preenchida citando a página de origem. */
export function linkWhats(mensagem: string): string {
  return `https://wa.me/${WHATS_NUMERO}?text=${encodeURIComponent(mensagem)}`;
}

export interface Cartao {
  titulo: string;
  texto: string;
}

export interface Passo {
  titulo: string;
  texto: string;
  quando?: string;
}

export interface Pergunta {
  pergunta: string;
  resposta: string;
}

export interface Relacionado {
  rotulo: string;
  titulo: string;
  texto: string;
  /** Caminho a partir da raiz, ex.: 'marketplaces/shopee/'. */
  caminho: string;
}

export interface PrecoPagina {
  rotulo: string;
  valor: string;
  nota: string;
}

export interface DadosPaginaInterna {
  /** Caminho a partir da raiz, ex.: 'servicos/diagnostico-express/'. */
  caminho: string;
  secao: 'servicos' | 'marketplaces';
  secaoRotulo: string;
  nomeCurto: string;
  tituloSeo: string;
  descricaoSeo: string;
  eyebrow: string;
  h1: string;
  lead: string;
  mensagemWhats: string;
  contextoTitulo: string;
  contexto: string[];
  paraQuemTitulo: string;
  paraQuem: Cartao[];
  comoFuncionaTitulo: string;
  comoFuncionaLead: string;
  passos: Passo[];
  errosTitulo: string;
  erros: Cartao[];
  strozziTitulo: string;
  strozziTexto: string;
  strozziItens: string[];
  preco: PrecoPagina;
  faqTitulo: string;
  faq: Pergunta[];
  relacionados: Relacionado[];
  /** Nome e descrição do Service no JSON-LD; preço só quando confirmado. */
  servicoSchema: {
    nome: string;
    descricao: string;
    precoMinimo?: number;
    unidade?: string;
  };
  ctaTexto: string;
}

export interface DadosPaginaHub {
  caminho: string;
  secao: 'servicos' | 'marketplaces';
  secaoRotulo: string;
  tituloSeo: string;
  descricaoSeo: string;
  eyebrow: string;
  h1: string;
  lead: string;
  mensagemWhats: string;
  cartoesTitulo: string;
  cartoes: Relacionado[];
  escolhaTitulo: string;
  escolha: Cartao[];
  faqTitulo: string;
  faq: Pergunta[];
  outroHub: Relacionado;
  ctaTexto: string;
}
