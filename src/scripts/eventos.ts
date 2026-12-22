/* Medição tipada (GA4 + evento nomeado no Clarity).
   Só entram ids fechados de escolha, o caminho da página (sem query) e a
   origem do clique. Nenhum dado pessoal, nenhum texto livre do visitante.
   Se gtag ou clarity não existirem (bloqueador, ?medicao=off, falha de
   rede), registrar vira no-op e nunca quebra a página. */

export interface EventosMedicao {
  /** Primeira resposta da triagem (uma vez por carregamento da página). */
  triagem_iniciada: { pagina: string };
  /** Cada resposta da triagem, com o id fechado da escolha. */
  triagem_passo: { passo: 'momento' | 'canal' | 'dor'; escolha: string };
  /** Resultado exibido, com as três escolhas e o serviço recomendado. */
  triagem_concluida: { momento: string; canal: string; dor: string; servico: string };
  /** Clique em qualquer link de WhatsApp, com origem e página. */
  clique_whatsapp: { origem: string; pagina: string };
  /** Clique em qualquer link da agenda, com origem e página. */
  clique_agenda: { origem: string; pagina: string };
  /** Seção com id entrou na tela (uma vez por seção e carregamento). */
  secao_vista: { secao: string; pagina: string };
  /* Nomes legados do site publicado, mantidos para não quebrar o histórico
     do GA4. link_url vai sem a query (sem a mensagem pré-preenchida). */
  whatsapp_click: { link_text: string; link_url: string; origem: string };
  agendamento_click: { origem: string };
  faq_open: { question: string };
}

export type NomeEvento = keyof EventosMedicao;

/** Caminho da página atual, sem query nem fragmento. */
export function paginaAtual(): string {
  try {
    return location.pathname;
  } catch {
    return '';
  }
}

export function registrarEvento<K extends NomeEvento>(nome: K, params: EventosMedicao[K]): void {
  try {
    window.gtag?.('event', nome, params);
  } catch {
    /* medição nunca quebra a página */
  }
  try {
    window.clarity?.('event', nome);
  } catch {
    /* idem */
  }
}
