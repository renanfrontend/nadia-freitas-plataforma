/**
 * Configuração white-label da plataforma.
 *
 * Toda informação de marca vive aqui: para entregar a plataforma a uma nova
 * profissional, troque apenas este objeto. Os dados abaixo são fictícios e
 * servem para a demonstração pública do portfólio.
 */

export type PaymentSource = 'Checkout Online' | 'Pix Direto';

export interface PractitionerBrand {
  /** Nome da marca exibido em títulos e metatags. */
  readonly studioName: string;
  /** Nome da profissional que conduz os atendimentos. */
  readonly practitionerName: string;
  /** Iniciais usadas como monograma quando não há foto. */
  readonly monogram: string;
  /** Especialidades em formato curto (sidebar, hero). */
  readonly specialtiesShort: string;
  /** Handle da rede social principal, com @. */
  readonly socialHandle: string;
  /** Frase de posicionamento usada no banner do painel. */
  readonly tagline: string;
  /** Descrição curta do modelo de atendimento. */
  readonly serviceSummary: string;
  /** Link de checkout para consultas e eventos. */
  readonly checkoutUrl: string;
  /** Rótulo do meio de pagamento principal (agenda e checkout). */
  readonly primaryPaymentSource: PaymentSource;
}

export const BRAND = {
  studioName: 'Lunária · Estúdio Holístico',
  practitionerName: 'Helena Duarte',
  monogram: 'HD',
  specialtiesShort: 'Numerologia • Tarot • Mesa',
  socialHandle: '@lunaria.estudio',
  tagline: 'Quais padrões você repete sem perceber? Descubra e escolha o próximo passo.',
  serviceSummary:
    'Consultas individuais 100% online (Numerologia, Tarot e Mesa Radiônica) + agenda de ativações presenciais em lojas parceiras.',
  checkoutUrl: 'https://checkout.example.com/lunaria/consulta',
  primaryPaymentSource: 'Checkout Online',
} as const satisfies PractitionerBrand;

/** URL exibida sem protocolo, para caber em cards estreitos. */
export const CHECKOUT_DISPLAY = BRAND.checkoutUrl.replace(/^https?:\/\//, '');

/** Assinatura padrão usada nos textos copiados para WhatsApp e e-mail. */
export const SIGNATURE = `${BRAND.practitionerName} (${BRAND.socialHandle})`;
