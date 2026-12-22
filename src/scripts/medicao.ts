/* Medição: whatsapp_click e agendamento_click (GA4), Contact e Schedule (Pixel), faq_open.
   Mesmo código do site publicado (origem padronizada pelo utm_source). */

function ev(n: string, p?: Record<string, string>): void {
  try { if (window.gtag) window.gtag('event', n, p || {}); } catch { /* medição nunca quebra a página */ }
}
function px(n: string): void {
  try { if (window.fbq) window.fbq('track', n); } catch { /* idem */ }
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
  if (q) { sessionStorage.setItem('strozzi_src', origemPadrao(q)); }
  src = origemPadrao(sessionStorage.getItem('strozzi_src') || '');
} catch { /* sem sessionStorage, origem fica vazia */ }

document.addEventListener('click', (e) => {
  const alvo = e.target as Element | null;
  const ag = alvo?.closest?.('a[href*="calendar.app.google"]');
  if (ag) { ev('agendamento_click', { origem: src || 'direto' }); px('Schedule'); return; }
  const a = alvo?.closest?.<HTMLAnchorElement>('a[href*="wa.me"]');
  if (a) {
    if (src && !a.dataset.srcDone) { a.dataset.srcDone = '1'; a.href = a.href + encodeURIComponent(' (via ' + src + ')'); }
    ev('whatsapp_click', {
      link_text: (a.textContent || '').trim().slice(0, 60),
      link_url: (a.getAttribute('href') || '').slice(0, 120),
      origem: src || 'direto',
    });
    px('Contact');
  }
}, true);

document.addEventListener('toggle', (e) => {
  const d = e.target as HTMLDetailsElement | null;
  if (d && d.tagName === 'DETAILS' && d.open) {
    const s = d.querySelector('summary');
    ev('faq_open', { question: s ? s.textContent.trim().slice(0, 100) : '' });
  }
}, true);
