/* Triagem momento × dor (estado só no cliente) */

interface Momento {
  id: string;
  label: string;
  titulo: string;
  texto: (dor: string) => string;
  msg: (dor: string) => string;
}

interface Dor {
  id: string;
  label: string;
  frase: string;
}

const wrap = document.getElementById('triagem');
const card = document.getElementById('tcard');

if (wrap && card) {
  const AGENDA = 'https://calendar.app.google/VEY8WR7DD1QH2AjC9';
  const momentos: Momento[] = [
    {id:'nao-vende',label:'Ainda não vende online',titulo:'Seu caminho: começar estruturado',
     texto:(d)=>'Você ainda não vende online e o que mais pesa é '+d+'. O caminho típico é o Diagnóstico Express para definir canal e ordem de entrada e, fazendo sentido, o Setup Completo em um plano de 30 dias.',
     msg:(d)=>'Oi Juliano, fiz a triagem no seu site: ainda não vendo online e o que mais pesa é '+d+'. Quero agendar a conversa gratuita de 15 minutos.'},
    {id:'poucos-canais',label:'Vende em 1 ou 2 canais',titulo:'Seu caminho: organizar e ampliar',
     texto:(d)=>'Você já vende em poucos canais e o que mais pesa é '+d+'. O caminho típico começa pelo Diagnóstico Express dos anúncios e do canal atual. Depois, Setup Parcial ou acompanhamento, conforme o que o diagnóstico mostrar.',
     msg:(d)=>'Oi Juliano, fiz a triagem no seu site: vendo em 1 ou 2 canais e o que mais pesa é '+d+'. Quero agendar a conversa gratuita de 15 minutos.'},
    {id:'travada',label:'Vende, mas a operação está travada',titulo:'Seu caminho: destravar a operação',
     texto:(d)=>'Você já vende, mas a operação está travada, e o que mais pesa é '+d+'. O caminho típico é diagnosticar onde a venda escapa e organizar rotina e indicadores, com acompanhamento mensal ou operação dos canais, se faltar tempo.',
     msg:(d)=>'Oi Juliano, fiz a triagem no seu site: já vendo, mas a operação está travada, e o que mais pesa é '+d+'. Quero agendar a conversa gratuita de 15 minutos.'}
  ];
  const dores: Dor[] = [
    {id:'comecar',label:'Começar do jeito certo',frase:'começar do jeito certo, sem gastar na ordem errada'},
    {id:'anuncio',label:'Anúncio que não aparece nem converte',frase:'anúncio que não aparece nem converte'},
    {id:'operacao',label:'Operação bagunçada: catálogo, estoque, pedidos',frase:'a operação bagunçada, com catálogo, estoque e pedidos espalhados'},
    {id:'tempo',label:'Falta de tempo para cuidar disso',frase:'a falta de tempo para cuidar dos canais'}
  ];
  let momento: Momento | null = null;

  function ev(n: string, p?: Record<string, string>): void {
    try { if (window.gtag) window.gtag('event', n, p || {}); } catch { /* medição nunca quebra a página */ }
  }

  function pergunta1(): void {
    momento = null;
    card!.className = 'tcard fade';
    card!.innerHTML = '<p class="tprog">Pergunta 1 de 2</p><p class="tq" id="tq1">Hoje, a sua empresa…</p><div class="topts" role="group" aria-labelledby="tq1">' +
      momentos.map((m, i) => '<button type="button" class="topt" data-m="' + i + '">' + m.label + '</button>').join('') + '</div>';
    card!.querySelectorAll('[data-m]').forEach((b) => {
      b.addEventListener('click', () => {
        momento = momentos[Number(b.getAttribute('data-m'))] ?? null;
        if (momento) ev('triagem_momento', { momento: momento.id });
        pergunta2();
      });
    });
  }

  function pergunta2(): void {
    card!.className = 'tcard fade';
    card!.innerHTML = '<p class="tprog">Pergunta 2 de 2</p><p class="tq" id="tq2">O que mais pesa agora?</p><div class="topts" role="group" aria-labelledby="tq2">' +
      dores.map((d, i) => '<button type="button" class="topt" data-d="' + i + '">' + d.label + '</button>').join('') +
      '</div><button type="button" class="refazer" id="t-voltar">← Voltar</button>';
    card!.querySelectorAll('[data-d]').forEach((b) => {
      b.addEventListener('click', () => {
        const dor = dores[Number(b.getAttribute('data-d'))];
        if (!dor || !momento) return;
        ev('triagem_dor', { momento: momento.id, dor: dor.id });
        resultado(dor);
      });
    });
    document.getElementById('t-voltar')?.addEventListener('click', pergunta1);
    const first = card!.querySelector<HTMLElement>('[data-d]');
    if (first) first.focus({ preventScroll: true });
  }

  function resultado(dor: Dor): void {
    if (!momento) return;
    const atual = momento;
    const wa = 'https://wa.me/5527992693208?text=' + encodeURIComponent(atual.msg(dor.frase));
    card!.className = 'tcard tresult fade';
    card!.innerHTML = '<div aria-live="polite"><h3 tabindex="-1" id="t-res">' + atual.titulo + '</h3><p>' + atual.texto(dor.frase) + '</p>' +
      '<div class="ctas"><a class="btn" id="t-agenda" href="' + AGENDA + '" target="_blank" rel="noopener">Agendar conversa gratuita de 15 min<span class="sr"> (abre em nova aba)</span></a>' +
      '<a class="btn ghost" id="t-wa" href="' + wa + '" target="_blank" rel="noopener">Chamar no WhatsApp<span class="sr"> (abre em nova aba)</span></a></div>' +
      '<button type="button" class="refazer" id="t-refazer">Refazer a triagem</button></div>';
    document.getElementById('t-agenda')?.addEventListener('click', () => { ev('triagem_resultado_click', { momento: atual.id, dor: dor.id, destino: 'agenda' }); });
    document.getElementById('t-wa')?.addEventListener('click', () => { ev('triagem_resultado_click', { momento: atual.id, dor: dor.id, destino: 'whatsapp' }); });
    document.getElementById('t-refazer')?.addEventListener('click', pergunta1);
    document.getElementById('t-res')?.focus({ preventScroll: true });
  }

  wrap.hidden = false;
  pergunta1();
}
