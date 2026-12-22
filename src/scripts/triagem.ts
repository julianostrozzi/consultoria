/* Triagem guiada em 3 passos (momento, canal, dor), estado só no cliente.
   Resultado: caminho recomendado (página de serviço), página do canal,
   agenda da conversa gratuita e WhatsApp com o contexto na mensagem.
   Um passo por vez, botões grandes, voltar sem perder as respostas e
   foco no título de cada passo para quem navega por teclado. */

import { AGENDA_URL, linkInterno, linkWhats } from '../dados/paginas';
import { paginaAtual, registrarEvento } from './eventos';

type MomentoId = 'nao-vendo' | 'vendo-pouco' | 'ja-vendo-organizar';
type CanalId =
  | 'mercado-livre'
  | 'shopee'
  | 'amazon'
  | 'magalu'
  | 'americanas'
  | 'loja-propria'
  | 'nao-sei';
type DorId =
  | 'comecar-do-zero'
  | 'anuncio-que-nao-vende'
  | 'operacao-baguncada'
  | 'preco-e-margem'
  | 'reputacao-e-prazo'
  | 'outro';
type ServicoId = 'diagnostico-express' | 'setup-de-ecommerce' | 'acompanhamento-e-consultoria';
type Passo = 'momento' | 'canal' | 'dor';

interface Opcao<Id extends string> {
  id: Id;
  rotulo: string;
}

interface Momento extends Opcao<MomentoId> {
  /** Como o momento entra no texto do resultado: "Você contou que ...". */
  frase: string;
}

interface Canal extends Opcao<CanalId> {
  /** Página do canal; null quando ainda não sabe (vai para o hub). */
  caminho: string | null;
  /** Frase para quem ainda não vende: "penso em começar pelo Mercado Livre". */
  fraseComeco: string;
  /** Frase para quem já vende: "o canal que quero olhar primeiro é o Mercado Livre". */
  fraseOlhar: string;
  /** Completa "A conversa já parte ... como canal em foco". */
  fraseFoco: string;
  /** Rótulo do link para a página do canal no resultado. */
  rotuloPagina: string;
}

interface Dor extends Opcao<DorId> {
  /** Completa "o que mais pesa para mim é ...". */
  frase: string;
}

const momentos: Momento[] = [
  { id: 'nao-vendo', rotulo: 'Não vendo online ainda', frase: 'ainda não vende online' },
  { id: 'vendo-pouco', rotulo: 'Vendo pouco', frase: 'vende pouco online' },
  {
    id: 'ja-vendo-organizar',
    rotulo: 'Já vendo e quero organizar',
    frase: 'já vende online e quer organizar a operação',
  },
];

const canais: Canal[] = [
  {
    id: 'mercado-livre',
    rotulo: 'Mercado Livre',
    caminho: 'marketplaces/mercado-livre/',
    fraseComeco: 'penso em começar pelo Mercado Livre',
    fraseOlhar: 'o canal que quero olhar primeiro é o Mercado Livre',
    fraseFoco: 'do Mercado Livre',
    rotuloPagina: 'Como trabalho no Mercado Livre',
  },
  {
    id: 'shopee',
    rotulo: 'Shopee',
    caminho: 'marketplaces/shopee/',
    fraseComeco: 'penso em começar pela Shopee',
    fraseOlhar: 'o canal que quero olhar primeiro é a Shopee',
    fraseFoco: 'da Shopee',
    rotuloPagina: 'Como trabalho na Shopee',
  },
  {
    id: 'amazon',
    rotulo: 'Amazon',
    caminho: 'marketplaces/amazon/',
    fraseComeco: 'penso em começar pela Amazon',
    fraseOlhar: 'o canal que quero olhar primeiro é a Amazon',
    fraseFoco: 'da Amazon',
    rotuloPagina: 'Como trabalho na Amazon',
  },
  {
    id: 'magalu',
    rotulo: 'Magalu',
    caminho: 'marketplaces/magalu/',
    fraseComeco: 'penso em começar pelo Magalu',
    fraseOlhar: 'o canal que quero olhar primeiro é o Magalu',
    fraseFoco: 'do Magalu',
    rotuloPagina: 'Como trabalho no Magalu',
  },
  {
    id: 'americanas',
    rotulo: 'Americanas',
    caminho: 'marketplaces/americanas/',
    fraseComeco: 'penso em começar pela Americanas',
    fraseOlhar: 'o canal que quero olhar primeiro é a Americanas',
    fraseFoco: 'da Americanas',
    rotuloPagina: 'Como trabalho na Americanas',
  },
  {
    id: 'loja-propria',
    rotulo: 'Loja própria',
    caminho: 'marketplaces/loja-propria/',
    fraseComeco: 'penso em começar com uma loja própria',
    fraseOlhar: 'o canal que quero olhar primeiro é a loja própria',
    fraseFoco: 'da loja própria',
    rotuloPagina: 'Como trabalho com loja própria',
  },
  {
    id: 'nao-sei',
    rotulo: 'Ainda não sei',
    caminho: null,
    fraseComeco: 'ainda não sei por qual canal começar',
    fraseOlhar: 'ainda não sei qual canal priorizar',
    fraseFoco: '',
    rotuloPagina: '',
  },
];

const dores: Dor[] = [
  { id: 'comecar-do-zero', rotulo: 'Começar do zero', frase: 'começar do zero, sem gastar na ordem errada' },
  { id: 'anuncio-que-nao-vende', rotulo: 'Anúncio que não vende', frase: 'anúncio que não aparece nem vende' },
  {
    id: 'operacao-baguncada',
    rotulo: 'Operação bagunçada',
    frase: 'a operação bagunçada, com catálogo, estoque e pedidos espalhados',
  },
  { id: 'preco-e-margem', rotulo: 'Preço e margem', frase: 'preço e margem, sem saber se a conta fecha' },
  {
    id: 'reputacao-e-prazo',
    rotulo: 'Reputação e prazo',
    frase: 'reputação e prazo de envio, com medo de perder posição no canal',
  },
  { id: 'outro', rotulo: 'Outro', frase: 'outro ponto, que prefiro te contar na conversa' },
];

const servicos: Record<
  ServicoId,
  { caminho: string; rotuloLink: string; titulo: string; texto: string }
> = {
  'diagnostico-express': {
    caminho: 'servicos/diagnostico-express/',
    rotuloLink: 'Como funciona o Diagnóstico Express (a partir de R$ 340)',
    titulo: 'Seu caminho: começar pelo Diagnóstico Express',
    texto:
      'O primeiro passo é olhar o cenário com calma antes de gastar mais. No Diagnóstico Express eu analiso canal, anúncios e números, e você sai com os próximos passos em ordem de prioridade.',
  },
  'setup-de-ecommerce': {
    caminho: 'servicos/setup-de-ecommerce/',
    rotuloLink: 'Como funciona o Setup, passo a passo (sob consulta)',
    titulo: 'Seu caminho: montar a estrutura com o Setup',
    texto:
      'O caminho é montar a operação na ordem certa: canal, catálogo, rotina de pedidos e indicadores desde o início. O Setup Completo segue um plano típico de 30 dias, e o Parcial atende quem já começou um canal.',
  },
  'acompanhamento-e-consultoria': {
    caminho: 'servicos/acompanhamento-e-consultoria/',
    rotuloLink: 'Consultoria por hora e acompanhamento mensal (a partir de R$ 765/mês)',
    titulo: 'Seu caminho: organizar com acompanhamento',
    texto:
      'O caminho é colocar rotina e indicador na operação, com ajustes contínuos nos canais. O acompanhamento mensal tem até 5 horas por mês de suporte, e a consultoria por hora resolve pontos pontuais.',
  },
};

/** Serviço recomendado por momento e dor. O canal entra como página relacionada. */
function recomendar(momento: MomentoId, dor: DorId): ServicoId {
  if (dor === 'operacao-baguncada' || dor === 'reputacao-e-prazo') {
    return momento === 'nao-vendo' ? 'setup-de-ecommerce' : 'acompanhamento-e-consultoria';
  }
  if (dor === 'comecar-do-zero') {
    return momento === 'vendo-pouco' ? 'diagnostico-express' : 'setup-de-ecommerce';
  }
  return 'diagnostico-express';
}

const wrap = document.getElementById('triagem');
const card = document.getElementById('tcard');

if (wrap && card) {
  const respostas: { momento?: Momento; canal?: Canal; dor?: Dor } = {};
  let iniciou = false;

  function progresso(numero: number, rotulo: string): string {
    const pct = Math.round((numero / 3) * 100);
    return (
      `<p class="tprog">Passo ${numero} de 3 · ${rotulo}</p>` +
      `<div class="tbarra" role="progressbar" aria-label="Progresso da triagem" aria-valuemin="1" aria-valuemax="3" aria-valuenow="${numero}"><i style="width:${pct}%"></i></div>`
    );
  }

  function focarTitulo(): void {
    card!.querySelector<HTMLElement>('.tq, .tresult h3')?.focus({ preventScroll: true });
  }

  function registrarResposta(passo: Passo, escolha: string): void {
    if (!iniciou) {
      iniciou = true;
      registrarEvento('triagem_iniciada', { pagina: paginaAtual() });
    }
    registrarEvento('triagem_passo', { passo, escolha });
  }

  function pergunta<Id extends string>(
    numero: number,
    rotuloPasso: string,
    textoPergunta: string,
    opcoes: Opcao<Id>[],
    selecionado: Id | undefined,
    grade: boolean,
    aoEscolher: (opcao: Opcao<Id>) => void,
    aoVoltar: (() => void) | null,
  ): void {
    card!.className = 'tcard fade';
    card!.innerHTML =
      progresso(numero, rotuloPasso) +
      `<p class="tq" id="tq" tabindex="-1">${textoPergunta}</p>` +
      `<div class="topts${grade ? ' grade' : ''}" role="group" aria-labelledby="tq">` +
      opcoes
        .map(
          (o) =>
            `<button type="button" class="topt${o.id === selecionado ? ' sel' : ''}" data-opcao="${o.id}" aria-pressed="${o.id === selecionado}">${o.rotulo}</button>`,
        )
        .join('') +
      '</div>' +
      (aoVoltar
        ? '<div class="tacoes"><button type="button" class="refazer" id="t-voltar">← Voltar</button></div>'
        : '');
    card!.querySelectorAll<HTMLButtonElement>('[data-opcao]').forEach((botao) => {
      botao.addEventListener('click', () => {
        const opcao = opcoes.find((o) => o.id === botao.dataset.opcao);
        if (opcao) aoEscolher(opcao);
      });
    });
    if (aoVoltar) document.getElementById('t-voltar')?.addEventListener('click', aoVoltar);
    // A altura do cartão muda a cada passo: avisa a barra mobile para
    // recalcular sem esperar o próximo scroll (no resultado ela se recolhe).
    window.dispatchEvent(new Event('resize'));
  }

  function passoMomento(focar: boolean): void {
    pergunta(
      1,
      'Momento',
      'Hoje, a sua empresa…',
      momentos,
      respostas.momento?.id,
      false,
      (opcao) => {
        respostas.momento = momentos.find((m) => m.id === opcao.id);
        registrarResposta('momento', opcao.id);
        passoCanal();
      },
      null,
    );
    if (focar) focarTitulo();
  }

  function passoCanal(): void {
    const comecando = respostas.momento?.id === 'nao-vendo';
    pergunta(
      2,
      'Canal',
      comecando ? 'Por qual canal você pensa em começar?' : 'Qual canal você quer olhar primeiro?',
      canais,
      respostas.canal?.id,
      true,
      (opcao) => {
        respostas.canal = canais.find((c) => c.id === opcao.id);
        registrarResposta('canal', opcao.id);
        passoDor();
      },
      () => passoMomento(true),
    );
    focarTitulo();
  }

  function passoDor(): void {
    pergunta(
      3,
      'Dor principal',
      'O que mais pesa agora?',
      dores,
      respostas.dor?.id,
      true,
      (opcao) => {
        respostas.dor = dores.find((d) => d.id === opcao.id);
        registrarResposta('dor', opcao.id);
        resultado();
      },
      passoCanal,
    );
    focarTitulo();
  }

  function mensagemWhats(momento: Momento, canal: Canal, dor: Dor): string {
    const fraseMomento =
      momento.id === 'nao-vendo'
        ? 'ainda não vendo online'
        : momento.id === 'vendo-pouco'
          ? 'vendo pouco online'
          : 'já vendo online e quero organizar a operação';
    const fraseCanal = momento.id === 'nao-vendo' ? canal.fraseComeco : canal.fraseOlhar;
    return (
      `Oi Juliano, fiz a triagem no seu site. Hoje eu ${fraseMomento}, ${fraseCanal} ` +
      `e o que mais pesa para mim é ${dor.frase}. Quero agendar a conversa gratuita de 15 minutos.`
    );
  }

  function resultado(): void {
    const { momento, canal, dor } = respostas;
    if (!momento || !canal || !dor) return;
    const servicoId = recomendar(momento.id, dor.id);
    const servico = servicos[servicoId];
    registrarEvento('triagem_concluida', {
      momento: momento.id,
      canal: canal.id,
      dor: dor.id,
      servico: servicoId,
    });

    const fraseCanal =
      canal.caminho === null
        ? ' Na conversa a gente compara os canais e escolhe por onde começar, sem pressa de entrar em todos.'
        : ` A conversa já parte ${canal.fraseFoco} como canal em foco.`;
    const linkCanal =
      canal.caminho === null
        ? { rotulo: 'Comparar os canais', href: linkInterno('marketplaces/') }
        : { rotulo: canal.rotuloPagina, href: linkInterno(canal.caminho) };
    const wa = linkWhats(mensagemWhats(momento, canal, dor));

    card!.className = 'tcard tresult fade';
    card!.innerHTML =
      progresso(3, 'Resultado') +
      '<div aria-live="polite">' +
      `<h3 tabindex="-1">${servico.titulo}</h3>` +
      '<ul class="tsumo">' +
      `<li>Momento: <b>${momento.rotulo}</b></li>` +
      `<li>Canal: <b>${canal.rotulo}</b></li>` +
      `<li>Dor principal: <b>${dor.rotulo}</b></li>` +
      '</ul>' +
      `<p>Você contou que ${momento.frase} e que o que mais pesa é ${dor.frase}. ${servico.texto}${fraseCanal}</p>` +
      '<div class="tlinks">' +
      `<p class="rot">Caminho recomendado</p><a class="link" href="${linkInterno(servico.caminho)}">${servico.rotuloLink}</a>` +
      `<p class="rot">Sobre o canal</p><a class="link" href="${linkCanal.href}">${linkCanal.rotulo}</a>` +
      '</div>' +
      '<p class="tnota">Não prometo resultado: meu trabalho é estrutura, rotina e indicador para você decidir com números. A conversa de 15 minutos confirma se esse caminho faz sentido para o seu caso.</p>' +
      '<div class="ctas">' +
      `<a class="btn" data-medicao-origem="triagem-resultado" href="${AGENDA_URL}" target="_blank" rel="noopener">Agendar conversa gratuita de 15 min<span class="sr"> (abre em nova aba)</span></a>` +
      `<a class="btn ghost" data-medicao-origem="triagem-resultado" href="${wa}" target="_blank" rel="noopener">Chamar no WhatsApp<span class="sr"> (abre em nova aba)</span></a>` +
      '</div>' +
      '<div class="tacoes">' +
      '<button type="button" class="refazer" id="t-voltar">← Voltar</button>' +
      '<button type="button" class="refazer" id="t-refazer">Refazer a triagem</button>' +
      '</div></div>';
    document.getElementById('t-voltar')?.addEventListener('click', passoDor);
    document.getElementById('t-refazer')?.addEventListener('click', () => {
      respostas.momento = undefined;
      respostas.canal = undefined;
      respostas.dor = undefined;
      passoMomento(true);
    });
    focarTitulo();
    window.dispatchEvent(new Event('resize'));
  }

  wrap.hidden = false;
  passoMomento(false);
}
