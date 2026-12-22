/* Clarity e Pixel só depois da pintura, em tempo ocioso; ?medicao=off desliga.
   Mesmos IDs e mesma regra do site aprovado, reescritos tipados. */

function medicaoDesligada(): boolean {
  try { return localStorage.getItem('strozzi_ga_off') === '1'; } catch { return false; }
}

function carregarClarity(): void {
  if (medicaoDesligada()) return;
  window.clarity = window.clarity || ((...args: unknown[]) => { (window.clarity!.q = window.clarity!.q || []).push(args); });
  const t = document.createElement('script');
  t.async = true;
  t.src = 'https://www.clarity.ms/tag/z7x486pkl9';
  const y = document.getElementsByTagName('script')[0];
  y?.parentNode?.insertBefore(t, y);
}

function carregarPixel(): void {
  if (medicaoDesligada() || window.fbq) return;
  const n: NonNullable<Window['fbq']> = (...args: unknown[]) => {
    if (n.callMethod) n.callMethod(...args);
    else (n.queue = n.queue || []).push(args);
  };
  window.fbq = n;
  if (!window._fbq) window._fbq = n;
  n.push = n;
  n.loaded = true;
  n.version = '2.0';
  n.queue = [];
  const t = document.createElement('script');
  t.async = true;
  t.src = 'https://connect.facebook.net/en_US/fbevents.js';
  const s = document.getElementsByTagName('script')[0];
  s?.parentNode?.insertBefore(t, s);
  window.fbq('init', '4795001357395961');
  window.fbq('track', 'PageView');
}

function carregar(): void {
  carregarClarity();
  carregarPixel();
}

if ('requestIdleCallback' in window) requestIdleCallback(carregar, { timeout: 3000 });
else setTimeout(carregar, 1500);
