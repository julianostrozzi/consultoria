/* Reveal suave + fio de progresso do método + barra mobile + FAQ uma por vez */

const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const els = document.querySelectorAll('.rv');
if (reduced || !('IntersectionObserver' in window)) {
  els.forEach((e) => { e.classList.add('in-view'); });
} else {
  const io = new IntersectionObserver((es) => {
    es.forEach((en) => {
      if (en.isIntersecting) { en.target.classList.add('in-view'); io.unobserve(en.target); }
    });
  }, { threshold: .12 });
  els.forEach((e) => { io.observe(e); });
}

const fio = document.getElementById('metodo-fio');
const metodo = document.getElementById('metodo');
function progresso(): void {
  if (!fio || !metodo) return;
  const r = metodo.getBoundingClientRect();
  const vh = window.innerHeight;
  let p = (vh - r.top) / (r.height + vh);
  p = Math.max(0, Math.min(1, p));
  fio.style.width = (p * 100).toFixed(1) + '%';
}

const mbar = document.getElementById('mbar');
const hero = document.getElementById('inicio');
const esconde = ['agendar', 'fechamento', 'contato'].map((id) => document.getElementById(id));
function barra(): void {
  if (!mbar) return;
  // Nas páginas internas não há hero da home: a barra aparece depois da dobra.
  const passouHero = hero ? hero.getBoundingClientRect().bottom < 0 : window.scrollY > 420;
  let emZona = esconde.some((el) => {
    if (!el) return false;
    const r = el.getBoundingClientRect();
    return r.top < window.innerHeight && r.bottom > 0;
  });
  const tres = document.querySelector('.tresult');
  if (tres) {
    const tr = tres.getBoundingClientRect();
    if (tr.top < window.innerHeight && tr.bottom > 0) emZona = true;
  }
  mbar.classList.toggle('on', passouHero && !emZona);
  mbar.setAttribute('aria-hidden', mbar.classList.contains('on') ? 'false' : 'true');
}

let tick = false;
function onScroll(): void {
  if (tick) return;
  tick = true;
  requestAnimationFrame(() => { progresso(); barra(); tick = false; });
}
window.addEventListener('scroll', onScroll, { passive: true });
window.addEventListener('resize', onScroll);
progresso();
barra();

if (!reduced) {
  document.querySelectorAll<HTMLAnchorElement>('a[href^="#"]').forEach((a) => {
    a.addEventListener('click', (e) => {
      const id = a.getAttribute('href')?.slice(1);
      const el = id ? document.getElementById(id) : null;
      if (el) {
        e.preventDefault();
        el.scrollIntoView({ behavior: 'smooth', block: 'start' });
        history.pushState(null, '', '#' + id);
      }
    });
  });
}

document.querySelectorAll<HTMLDetailsElement>('.faq details').forEach((d) => {
  d.addEventListener('toggle', () => {
    if (d.open) {
      document.querySelectorAll<HTMLDetailsElement>('.faq details[open]').forEach((o) => {
        if (o !== d) o.open = false;
      });
    }
  });
});
