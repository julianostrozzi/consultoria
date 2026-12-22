/* Medição de cliques e seções (GA4 via eventos.ts, Contact e Schedule no
   Pixel). Origem do clique: data-medicao-origem quando existe, senão o
   id da seção, cabecalho, rodape ou barra-mobile. A página vai só com o
   caminho, sem query. Origem de campanha padronizada pelo utm_source,
   como no site publicado. */

import { paginaAtual, registrarEvento } from './eventos';

function px(n: string): void {
  try {
    if (window.fbq) window.fbq('track', n);
  } catch {
    /* medição nunca quebra a página */
  }
}

function origemPadrao(v: string | null | undefined): string {
  const s = String(v || '').trim().toLowerCase().slice(0, 30);
  if (!s) return '';
  if (s === 'ig' || s.indexOf('instagram') > -1) return 'instagram';
  if (s === 'fb' || s.indexOf('facebook') > -1 || /^(m|l|lm)\.fb\b|^fb\.(com|me)$/.test(s)) return 'facebook';
  return s;
}

let src = '';
try {
  const q = new URLSearchParams(location.search).get('utm_source');
  if (q) {
    sessionStorage.setItem('strozzi_src', origemPadrao(q));
  }
  src = origemPadrao(sessionStorage.getItem('strozzi_src') || '');
} catch {
  /* sem sessionStorage, origem fica vazia */
}

/** De onde saiu o clique, em id fechado e legível no GA4. */
function origemDoClique(alvo: Element): string {
  const marcado = alvo.closest<HTMLElement>('[data-medicao-origem]');
  if (marcado?.dataset.medicaoOrigem) return marcado.dataset.medicaoOrigem;
  if (alvo.closest('#mbar')) return 'barra-mobile';
  if (alvo.closest('header')) return 'cabecalho';
  if (alvo.closest('footer')) return 'rodape';
  const secao = alvo.closest('section[id]');
  if (secao?.id) return secao.id;
  return 'pagina';
}

document.addEventListener(
  'click',
  (e) => {
    const alvo = e.target as Element | null;
    if (!alvo?.closest) return;
    const ag = alvo.closest('a[href*="calendar.app.google"]');
    if (ag) {
      registrarEvento('clique_agenda', { origem: origemDoClique(ag), pagina: paginaAtual() });
      registrarEvento('agendamento_click', { origem: src || 'direto' });
      px('Schedule');
      return;
    }
    const a = alvo.closest<HTMLAnchorElement>('a[href*="wa.me"]');
    if (a) {
      if (src && !a.dataset.srcDone) {
        a.dataset.srcDone = '1';
        a.href = a.href + encodeURIComponent(' (via ' + src + ')');
      }
      registrarEvento('clique_whatsapp', { origem: origemDoClique(a), pagina: paginaAtual() });
      registrarEvento('whatsapp_click', {
        link_text: (a.textContent || '').trim().slice(0, 60),
        // Sem a query: a mensagem pré-preenchida não vai para a medição.
        link_url: (a.getAttribute('href') || '').split('?')[0]?.slice(0, 120) ?? '',
        origem: src || 'direto',
      });
      px('Contact');
    }
  },
  true,
);

document.addEventListener(
  'toggle',
  (e) => {
    const d = e.target as HTMLDetailsElement | null;
    if (d && d.tagName === 'DETAILS' && d.open) {
      const s = d.querySelector('summary');
      registrarEvento('faq_open', { question: s ? s.textContent.trim().slice(0, 100) : '' });
    }
  },
  true,
);

/* Seções vistas: uma vez por seção com id, quando ela cruza o meio da tela. */
if ('IntersectionObserver' in window) {
  const vistas = new Set<string>();
  const observador = new IntersectionObserver(
    (entradas) => {
      entradas.forEach((entrada) => {
        const id = entrada.target.id;
        if (entrada.isIntersecting && id && !vistas.has(id)) {
          vistas.add(id);
          registrarEvento('secao_vista', { secao: id, pagina: paginaAtual() });
          observador.unobserve(entrada.target);
        }
      });
    },
    { rootMargin: '0px 0px -55% 0px' },
  );
  document.querySelectorAll('section[id], footer[id]').forEach((secao) => observador.observe(secao));
}
