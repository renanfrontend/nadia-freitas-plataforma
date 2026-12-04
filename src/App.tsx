import React, { useState, useEffect, useMemo, useCallback } from 'react';
import {
  LayoutDashboard,
  Calendar,
  Video,
  Sparkles,
  Hash,
  Compass,
  Users,
  Plus,
  Search,
  Clock,
  CheckCircle2,
  XCircle,
  Mic,
  MicOff,
  VideoOff,
  Share2,
  Play,
  Pause,
  RotateCcw,
  Shuffle,
  Copy,
  Save,
  Menu,
  X,
  Star,
  CalendarDays,
  MessageSquareHeart,
  ExternalLink,
  Layers,
  Eye,
  SlidersHorizontal,
  ArrowRight,
  Check,
  Wand2,
  Flame,
  ShieldCheck,
  Sun,
  Moon,
  Heart,
  Zap,
  Award,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar,
} from 'recharts';

// ============================================================================
// DOMAIN TYPES (Strict TypeScript — zero `any`)
// ============================================================================

type NavSection =
  | 'dashboard'
  | 'agenda'
  | 'sala'
  | 'tarot'
  | 'numerologia'
  | 'mesa'
  | 'consulentes';

type ServiceType =
  | 'Numerologia'
  | 'Tarot'
  | 'Mesa Radiônica'
  | 'Combo Desbloqueio';

type AppointmentStatus =
  | 'Confirmado'
  | 'Aguardando Pagamento'
  | 'Concluído'
  | 'Remarcado';

type SpreadType = 'diaria' | 'padroes' | 'desbloqueio';

interface ClientRecord {
  id: string;
  name: string;
  birthDate: string; // YYYY-MM-DD
  phone: string;
  email: string;
  mainTheme: string;
  notes: SessionNote[];
}

interface SessionNote {
  id: string;
  date: string;
  service: ServiceType;
  title: string;
  summary: string;
}

interface Appointment {
  id: string;
  clientId: string;
  clientName: string;
  service: ServiceType;
  date: string; // YYYY-MM-DD
  time: string; // HH:mm
  durationMin: number;
  channel: 'Vídeo Online' | 'Áudio / WhatsApp';
  paymentSource: 'Kiwify' | 'Pix Direto';
  status: AppointmentStatus;
  focusNote: string;
}

interface TarotCard {
  id: number;
  numeral: string;
  name: string;
  archetype: string;
  keywords: string[];
  upright: string;
  reversed: string;
  advice: string;
}

interface DrawnCard {
  card: TarotCard;
  positionLabel: string;
  isReversed: boolean;
  isRevealed: boolean;
}

interface RadionicTool {
  id: string;
  name: string;
  category: string;
  decree: string;
  color: string;
  iconKey: 'flame' | 'shield' | 'zap' | 'heart' | 'sun' | 'moon' | 'sparkles' | 'wand';
}

interface ActivatedRadionicStep {
  toolId: string;
  name: string;
  decree: string;
  activatedAt: string;
}

interface HolisticEvent {
  id: string;
  title: string;
  date: string;
  format: string;
  enrolled: number;
  capacity: number;
  status: 'Inscrições Abertas' | 'Em Breve' | 'Encerrado';
  description: string;
}

interface ClientFeedback {
  id: string;
  clientName: string;
  service: ServiceType;
  date: string;
  quote: string;
  rating: number;
  featured: boolean;
}

interface ToastMessage {
  id: number;
  text: string;
  tone: 'success' | 'info';
}

interface NumerologyResult {
  lifePath: number;
  expression: number;
  soulUrge: number;
  personality: number;
  personalYear: number;
  personalMonth: number;
  karmicLessons: number[];
  distribution: { number: string; count: number }[];
}

// ============================================================================
// PURE DOMAIN LOGIC — NUMEROLOGY & TAROT DATA
// ============================================================================

const PYTHAGOREAN_TABLE: Record<string, number> = {
  A: 1, J: 1, S: 1,
  B: 2, K: 2, T: 2,
  C: 3, L: 3, U: 3,
  D: 4, M: 4, V: 4,
  E: 5, N: 5, W: 5,
  F: 6, O: 6, X: 6,
  G: 7, P: 7, Y: 7,
  H: 8, Q: 8, Z: 8,
  I: 9, R: 9,
};

const VOWELS = new Set(['A', 'E', 'I', 'O', 'U']);

function normalizeLetters(input: string): string {
  return input
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toUpperCase()
    .replace(/[^A-Z]/g, '');
}

function reduceNumber(num: number, preserveMasters = true): number {
  let current = Math.abs(Math.floor(num));
  while (current > 9) {
    if (preserveMasters && (current === 11 || current === 22 || current === 33)) {
      return current;
    }
    current = String(current)
      .split('')
      .reduce((acc, d) => acc + Number(d), 0);
  }
  return current;
}

function calculateNumerology(
  fullName: string,
  birthDate: string,
  targetYear: number,
  targetMonth: number
): NumerologyResult {
  const cleanName = normalizeLetters(fullName);
  const counts: Record<number, number> = {
    1: 0, 2: 0, 3: 0, 4: 0, 5: 0, 6: 0, 7: 0, 8: 0, 9: 0,
  };

  let totalSum = 0;
  let vowelSum = 0;
  let consonantSum = 0;

  for (const ch of cleanName) {
    const val = PYTHAGOREAN_TABLE[ch] ?? 0;
    if (val > 0) {
      counts[val] = (counts[val] ?? 0) + 1;
      totalSum += val;
      if (VOWELS.has(ch)) {
        vowelSum += val;
      } else {
        consonantSum += val;
      }
    }
  }

  const [yearStr, monthStr, dayStr] = birthDate.split('-');
  const bYear = Number(yearStr) || 1990;
  const bMonth = Number(monthStr) || 1;
  const bDay = Number(dayStr) || 1;

  const lifePathRaw =
    reduceNumber(bDay, true) +
    reduceNumber(bMonth, true) +
    reduceNumber(bYear, true);
  const lifePath = reduceNumber(lifePathRaw, true);

  const personalYearRaw =
    reduceNumber(bDay, false) +
    reduceNumber(bMonth, false) +
    reduceNumber(targetYear, false);
  const personalYear = reduceNumber(personalYearRaw, false);
  const personalMonth = reduceNumber(personalYear + targetMonth, false);

  const karmicLessons = Object.entries(counts)
    .filter(([, count]) => count === 0)
    .map(([num]) => Number(num));

  const distribution = Object.entries(counts).map(([num, count]) => ({
    number: `Nº ${num}`,
    count,
  }));

  return {
    lifePath,
    expression: totalSum > 0 ? reduceNumber(totalSum, true) : 0,
    soulUrge: vowelSum > 0 ? reduceNumber(vowelSum, true) : 0,
    personality: consonantSum > 0 ? reduceNumber(consonantSum, true) : 0,
    personalYear,
    personalMonth,
    karmicLessons,
    distribution,
  };
}

const NUMBER_MEANINGS: Record<number, { title: string; summary: string; shadow: string }> = {
  1: {
    title: 'Iniciativa & Autonomia',
    summary: 'Energia de liderança, coragem para começar novos ciclos e firmar a própria identidade.',
    shadow: 'Padrão de autossabotagem por medo de agir só ou excesso de controle.',
  },
  2: {
    title: 'Parceria & Sensibilidade',
    summary: 'Diplomacia, escuta intuitiva, cooperação e construção de vínculos harmônicos.',
    shadow: 'Padrão de autoabandono para agradar os outros e dificuldade em dizer não.',
  },
  3: {
    title: 'Comunicação & Criatividade',
    summary: 'Expressão autêntica, expansão social, leveza e manifestação pela palavra.',
    shadow: 'Dispersão energética, autocrítica ou silenciamento da própria voz.',
  },
  4: {
    title: 'Estrutura & Realização',
    summary: 'Disciplina, constância, construção de bases sólidas e segurança material.',
    shadow: 'Rigidez excessiva, medo de mudanças ou estagnação na zona de conforto.',
  },
  5: {
    title: 'Liberdade & Movimento',
    summary: 'Versatilidade, coragem para transformar rotinas e expandir horizontes.',
    shadow: 'Inconstância, fuga de compromissos ou repetição de ciclos por impulsividade.',
  },
  6: {
    title: 'Harmonia & Cuidado',
    summary: 'Responsabilidade afetiva, acolhimento, estética e equilíbrio familiar.',
    shadow: 'Sobrecarga emocional assumindo problemas que não são seus.',
  },
  7: {
    title: 'Sabedoria & Introspecção',
    summary: 'Busca profunda por sentido, espiritualidade prática e clareza analítica.',
    shadow: 'Isolamento afetivo, excesso de racionalização ou desconfiança.',
  },
  8: {
    title: 'Prosperidade & Poder Pessoal',
    summary: 'Gestão consciente, colheita material, autoridade equilibrada e foco.',
    shadow: 'Bloqueios com merecimento ou oscilação entre controle e escassez.',
  },
  9: {
    title: 'Encerramento & Propósito',
    summary: 'Compaixão, fechamento de ciclos antigos e serviço com visão ampliada.',
    shadow: 'Apego ao passado e dificuldade de soltar o que já cumpriu seu papel.',
  },
  11: {
    title: 'Mestre 11 — Intuição & Inspiração',
    summary: 'Canal intuitivo elevado, sensibilidade espiritual e capacidade de inspirar.',
    shadow: 'Ansiedade mental e dúvida sobre a própria percepção intuitiva.',
  },
  22: {
    title: 'Mestre 22 — Grande Construtor',
    summary: 'União entre visão espiritual e realização prática de grande impacto.',
    shadow: 'Paralisia diante do próprio potencial por medo de errar.',
  },
  33: {
    title: 'Mestre 33 — Amor & Cura',
    summary: 'Acolhimento elevado, ensino transformador e serviço compassivo.',
    shadow: 'Anulação pessoal tentando salvar o outro antes de cuidar de si.',
  },
};

const MAJOR_ARCANA: TarotCard[] = [
  { id: 0, numeral: '0', name: 'O Louco', archetype: 'Novo Ciclo', keywords: ['Salto de fé', 'Liberdade', 'Início'], upright: 'Momento de abrir espaço para o novo sem carregar medos de experiências antigas.', reversed: 'Hesitação em dar o primeiro passo ou repetição impulsiva sem clareza.', advice: 'Permita-se iniciar pequeno, mas com presença.' },
  { id: 1, numeral: 'I', name: 'O Mago', archetype: 'Manifestação', keywords: ['Potencial', 'Ação', 'Foco'], upright: 'Você já possui as ferramentas internas para materializar o que deseja.', reversed: 'Energia dispersa ou dúvida sobre o próprio valor travando a ação.', advice: 'Transforme intenção em um passo concreto hoje.' },
  { id: 2, numeral: 'II', name: 'A Sacerdotisa', archetype: 'Intuição', keywords: ['Silêncio', 'Mistério', 'Sabedoria'], upright: 'As respostas não estão no ruído externo; ouça seus sinais internos.', reversed: 'Ignorar a intuição para tentar agradar expectativas alheias.', advice: 'Pause antes de decidir e observe o que seu corpo sente.' },
  { id: 3, numeral: 'III', name: 'A Imperatriz', archetype: 'Abundância', keywords: ['Criação', 'Nutrição', 'Prazer'], upright: 'Fase fértil para projetos, autoestima e colheita criativa.', reversed: 'Bloqueio criativo por autocobrança ou negligência do autocuidado.', advice: 'Nutra a si mesma com o mesmo zelo que dedica aos outros.' },
  { id: 4, numeral: 'IV', name: 'O Imperador', archetype: 'Estrutura', keywords: ['Limites', 'Estabilidade', 'Autoridade'], upright: 'Hora de estabelecer limites saudáveis e organizar planos com clareza.', reversed: 'Rigidez emocional ou dificuldade em sustentar a própria autoridade.', advice: 'Defina prioridades claras e proteja sua energia.' },
  { id: 5, numeral: 'V', name: 'O Hierofante', archetype: 'Valores', keywords: ['Propósito', 'Ensino', 'Tradição'], upright: 'Alinhamento com seus valores essenciais e busca por orientação consistente.', reversed: 'Crenças herdadas que já não fazem sentido para quem você se tornou.', advice: 'Questione regras antigas que limitam sua verdade.' },
  { id: 6, numeral: 'VI', name: 'Os Enamorados', archetype: 'Escolha Consciente', keywords: ['Alinhamento', 'Vínculos', 'Decisão'], upright: 'Uma escolha feita a partir do coração traz coerência e leveza.', reversed: 'Divisão interna ou apego a padrões afetivos repetitivos.', advice: 'Escolha o que respeita sua essência, não o medo.' },
  { id: 7, numeral: 'VII', name: 'O Carro', archetype: 'Direção', keywords: ['Avanço', 'Determinação', 'Vitória'], upright: 'Movimento acelerado quando mente e emoção apontam para o mesmo destino.', reversed: 'Sensação de vida travada por tentar controlar tudo ao mesmo tempo.', advice: 'Ajuste o rumo e avance com constância.' },
  { id: 8, numeral: 'VIII', name: 'A Força', archetype: 'Coragem Gentil', keywords: ['Domínio interno', 'Compaixão', 'Presença'], upright: 'Sua verdadeira potência vem da serenidade e do acolhimento das emoções.', reversed: 'Autocrítica severa ou cansaço por tentar ser forte o tempo inteiro.', advice: 'Conduza seus desafios com firmeza suave.' },
  { id: 9, numeral: 'IX', name: 'O Eremita', archetype: 'Autoconhecimento', keywords: ['Clareza', 'Recolhimento', 'Verdade'], upright: 'Retiro estratégico para reconhecer quem você é de verdade.', reversed: 'Isolamento defensivo ou fuga de conversas necessárias.', advice: 'Reserve tempo de qualidade consigo para clarear o próximo passo.' },
  { id: 10, numeral: 'X', name: 'A Roda da Fortuna', archetype: 'Virada de Ciclo', keywords: ['Mudança', 'Destino', 'Sincronicidade'], upright: 'Um ciclo está girando a seu favor; adapte-se às novas oportunidades.', reversed: 'Resistência à mudança mantendo vivo um padrão repetitivo.', advice: 'Solte o que já girou e acolha o novo tempo.' },
  { id: 11, numeral: 'XI', name: 'A Justiça', archetype: 'Equilíbrio', keywords: ['Verdade', 'Responsabilidade', 'Colheita'], upright: 'Decisões honestas e ajustes equilibrados trazem paz duradoura.', reversed: 'Autoengano ou cobrança desequilibrada nas trocas.', advice: 'Olhe para os fatos com honestidade e sem culpa.' },
  { id: 12, numeral: 'XII', name: 'O Enforcado', archetype: 'Nova Perspectiva', keywords: ['Pausa', 'Rendição', 'Ressignificação'], upright: 'Mudar o ponto de vista destrava aquilo que a força não resolveu.', reversed: 'Estagnação por sacrifício excessivo ou espera passiva.', advice: 'Observe a situação por outro ângulo antes de agir.' },
  { id: 13, numeral: 'XIII', name: 'A Morte', archetype: 'Transformação', keywords: ['Renascimento', 'Encerramento', 'Liberação'], upright: 'Encerramento libertador de uma fase para que o novo floresça.', reversed: 'Apego a energias antigas que não pertencem ao próximo ciclo.', advice: 'Despeça-se com gratidão do que não te expande mais.' },
  { id: 14, numeral: 'XIV', name: 'A Temperança', archetype: 'Alquimia', keywords: ['Harmonia', 'Cura', 'Tempo certo'], upright: 'Integração serena entre razão, emoção e espiritualidade.', reversed: 'Excesso de pressa ou desequilíbrio na rotina energética.', advice: 'Respeite o ritmo da sua cura sem acelerar o processo.' },
  { id: 15, numeral: 'XV', name: 'O Diabo', archetype: 'Sombra & Padrões', keywords: ['Apego', 'Crenças', 'Libertação'], upright: 'Convite direto para enxergar amarras emocionais e padrões repetitivos.', reversed: 'Despertar de consciência e rompimento de vínculos limitantes.', advice: 'Nomeie o padrão que se repete — a consciência já inicia a quebra.' },
  { id: 16, numeral: 'XVI', name: 'A Torre', archetype: 'Desbloqueio', keywords: ['Verdade súbita', 'Libertação', 'Reconstrução'], upright: 'Estruturas frágeis caem para dar lugar a uma vida mais verdadeira.', reversed: 'Adiar uma mudança inevitável por medo do desconforto.', advice: 'Confie que o que desmorona abre espaço para o autêntico.' },
  { id: 17, numeral: 'XVII', name: 'A Estrela', archetype: 'Esperança & Cura', keywords: ['Renovação', 'Fé', 'Alinhamento'], upright: 'Fase de cura profunda, leveza e reconexão com seu propósito.', reversed: 'Desânimo temporário desconectando você da sua confiança.', advice: 'Mantenha viva a visão do que deseja manifestar.' },
  { id: 18, numeral: 'XVIII', name: 'A Lua', archetype: 'Inconsciente', keywords: ['Sensibilidade', 'Sonhos', 'Profundidade'], upright: 'Emoções sutis e memórias pedem acolhimento para trazer clareza.', reversed: 'Dissipação de medos e ilusões que nublavam sua decisão.', advice: 'Não tome o medo como profecia; busque clareza passo a passo.' },
  { id: 19, numeral: 'XIX', name: 'O Sol', archetype: 'Vitalidade', keywords: ['Clareza', 'Alegria', 'Expansão'], upright: 'Verdade iluminada, sucesso genuíno e expansão do seu potencial.', reversed: 'Brilho contido por medo do julgamento alheio.', advice: 'Permita-se ser vista na sua potência natural.' },
  { id: 20, numeral: 'XX', name: 'O Julgamento', archetype: 'Despertar', keywords: ['Chamado', 'Perdão', 'Renovação'], upright: 'Chamado para uma nova versão de si mesma, livre de culpas antigas.', reversed: 'Autojulgamento impedindo o fechamento de um capítulo.', advice: 'Responda ao chamado da mudança com perdão e leveza.' },
  { id: 21, numeral: 'XXI', name: 'O Mundo', archetype: 'Plenitude', keywords: ['Conclusão', 'Integração', 'Realização'], upright: 'Ciclo concluído com maestria; abertura para um patamar mais elevado.', reversed: 'Pendências finais pedindo fechamento consciente antes de avançar.', advice: 'Celebre sua jornada e feche os últimos ciclos em aberto.' },
];

const SPREAD_CONFIGS: Record<SpreadType, { label: string; subtitle: string; positions: string[] }> = {
  diaria: {
    label: 'Conselho Rápido (1 Carta)',
    subtitle: 'Direcionamento direto para a energia do momento',
    positions: ['Mensagem Central'],
  },
  padroes: {
    label: 'Padrões Repetitivos (3 Cartas)',
    subtitle: 'Alinhado à bio: o que se repete e o que precisa mudar',
    positions: ['Padrão que se Repete', 'Energia Atual', 'O que Precisa Mudar'],
  },
  desbloqueio: {
    label: 'Cruz de Desbloqueio (5 Cartas)',
    subtitle: 'Leitura terapêutica completa de potencial e manifestação',
    positions: ['Situação Atual', 'Bloqueio Oculto', 'Seu Potencial', 'Ação Prática', 'Síntese do Ciclo'],
  },
};

const RADIONIC_TOOLS: RadionicTool[] = [
  { id: 'chama-violeta', name: 'Chama Violeta', category: 'Transmutação', decree: 'Transmutando memórias densas e bloqueios emocionais em clareza e leveza.', color: '#7B6D8D', iconKey: 'flame' },
  { id: 'desbloqueio-padroes', name: 'Quebra de Padrões', category: 'Consciência', decree: 'Dissolvendo ciclos repetitivos inconscientes na raiz energética.', color: '#A8844A', iconKey: 'shield' },
  { id: 'salto-quantico', name: 'Salto Quântico 2027', category: 'Novo Ciclo', decree: 'Liberando energias estagnadas e alinhando a linha do tempo para o próximo ciclo.', color: '#5E6B5C', iconKey: 'zap' },
  { id: 'harmonizacao', name: 'Harmonização Afetiva', category: 'Relacionamentos', decree: 'Restaurando o amor-próprio e encerrando padrões de autoabandono.', color: '#B07D72', iconKey: 'heart' },
  { id: 'prosperidade', name: 'Abertura de Potencial', category: 'Manifestação', decree: 'Ativando merecimento, criatividade e fluxo próspero sem travas.', color: '#B5893D', iconKey: 'sun' },
  { id: 'corte-energetico', name: 'Corte de Laços', category: 'Limpeza', decree: 'Encerrando drenagens energéticas e vínculos que não servem mais.', color: '#6F6258', iconKey: 'moon' },
  { id: 'cristais', name: 'Grade de Cristais', category: 'Frequência', decree: 'Estabilizando o campo vibracional com quartzo, ametista e citrino.', color: '#7D8B7A', iconKey: 'sparkles' },
  { id: 'entrega-divina', name: 'Entrega & Selamento', category: 'Fechamento', decree: 'Selando a mesa na frequência ótima para o bem maior do consulente.', color: '#8F6F4E', iconKey: 'wand' },
];

// ============================================================================
// INITIAL DEMO STATE (Realistic, clearly editable, grounded in profile themes)
// ============================================================================

const INITIAL_CLIENTS: ClientRecord[] = [
  {
    id: 'cli-1',
    name: 'Mariana Souza Almeida',
    birthDate: '1991-04-18',
    phone: '(11) 98412-3309',
    email: 'mariana.almeida@email.com',
    mainTheme: 'Transição de carreira e quebra de padrão de autocobrança',
    notes: [
      {
        id: 'n-101',
        date: '2026-11-12',
        service: 'Numerologia',
        title: 'Mapa Numerológico + Energia de Novembro',
        summary: 'Caminho de Vida 5 com Ano Pessoal 9: forte chamado para encerrar ciclo antigo antes de 2027.',
      },
    ],
  },
  {
    id: 'cli-2',
    name: 'Camila Ferreira Rocha',
    birthDate: '1987-09-25',
    phone: '(11) 99204-7715',
    email: 'camila.rocha@email.com',
    mainTheme: 'Padrões repetitivos em relacionamentos e autoabandono',
    notes: [
      {
        id: 'n-102',
        date: '2026-11-19',
        service: 'Tarot',
        title: 'Tiragem Padrões Repetitivos',
        summary: 'Cartas: O Diabo → A Força → A Estrela. Foco em estabelecer limites sem culpa.',
      },
    ],
  },
  {
    id: 'cli-3',
    name: 'Rafael Henrique Costa',
    birthDate: '1994-11-03',
    phone: '(11) 97530-1182',
    email: 'rafael.costa@email.com',
    mainTheme: 'Desbloqueio de potencial profissional e preparo para 2027',
    notes: [
      {
        id: 'n-103',
        date: '2026-11-21',
        service: 'Mesa Radiônica',
        title: 'Limpeza Energética de Ciclo 2026 → 2027',
        summary: 'Frequência inicial 52% → final 94%. Ativadas Chama Violeta, Quebra de Padrões e Salto Quântico.',
      },
    ],
  },
  {
    id: 'cli-4',
    name: 'Juliana Mendes Ribeiro',
    birthDate: '1984-07-11',
    phone: '(11) 98861-4420',
    email: 'juliana.ribeiro@email.com',
    mainTheme: 'Comunicação, criatividade e técnica de manifestação',
    notes: [],
  },
];

const INITIAL_APPOINTMENTS: Appointment[] = [
  {
    id: 'apt-1',
    clientId: 'cli-1',
    clientName: 'Mariana Souza Almeida',
    service: 'Tarot',
    date: '2026-11-26',
    time: '14:00',
    durationMin: 60,
    channel: 'Vídeo Online',
    paymentSource: 'Kiwify',
    status: 'Confirmado',
    focusNote: 'Leitura de decisões profissionais e encerramento do ano pessoal 9.',
  },
  {
    id: 'apt-2',
    clientId: 'cli-2',
    clientName: 'Camila Ferreira Rocha',
    service: 'Mesa Radiônica',
    date: '2026-11-26',
    time: '16:30',
    durationMin: 75,
    channel: 'Vídeo Online',
    paymentSource: 'Kiwify',
    status: 'Confirmado',
    focusNote: 'Harmonização afetiva e limpeza de energias que não quer levar para 2027.',
  },
  {
    id: 'apt-3',
    clientId: 'cli-4',
    clientName: 'Juliana Mendes Ribeiro',
    service: 'Numerologia',
    date: '2026-11-26',
    time: '19:00',
    durationMin: 90,
    channel: 'Vídeo Online',
    paymentSource: 'Pix Direto',
    status: 'Aguardando Pagamento',
    focusNote: 'Devolutiva completa de Mapa Numerológico + previsões mensais.',
  },
  {
    id: 'apt-4',
    clientId: 'cli-3',
    clientName: 'Rafael Henrique Costa',
    service: 'Combo Desbloqueio',
    date: '2026-11-27',
    time: '10:00',
    durationMin: 90,
    channel: 'Vídeo Online',
    paymentSource: 'Kiwify',
    status: 'Confirmado',
    focusNote: 'Numerologia + Tarot + alinhamento na Mesa Quântica.',
  },
];

const INITIAL_EVENTS: HolisticEvent[] = [
  {
    id: 'ev-jk',
    title: 'Ativação Presencial — Hector Albertazzi (Shopping JK Iguatemi)',
    date: '2026-12-10 • 14:00 às 20:00',
    format: 'Presencial • Ação em Loja (Parceria 10 anos)',
    enrolled: 18,
    capacity: 24,
    status: 'Inscrições Abertas',
    description: 'Atendimentos rápidos de Numerologia e Tarot para clientes convidadas na boutique Hector Albertazzi — JK Iguatemi.',
  },
  {
    id: 'ev-ibi',
    title: 'Ativação Presencial — Hector Albertazzi (Shopping Ibirapuera)',
    date: '2026-12-12 • 14:00 às 20:00',
    format: 'Presencial • Ação em Loja (Parceria 10 anos)',
    enrolled: 15,
    capacity: 24,
    status: 'Inscrições Abertas',
    description: 'Sessões express de previsões 2027 (Numerologia + Tarot) no evento de fim de ano da marca no Shopping Ibirapuera.',
  },
  {
    id: 'ev-1',
    title: 'Vivência Online: Quais energias você não quer levar para 2027?',
    date: '2026-12-05 • 19:30',
    format: 'Ao Vivo • Mesa Quântica Coletiva',
    enrolled: 38,
    capacity: 50,
    status: 'Inscrições Abertas',
    description: 'Encontro guiado de encerramento de ciclo com pêndulo, cristais e limpeza vibracional.',
  },
  {
    id: 'ev-2',
    title: 'Oficina Prática: Técnica de Manifestação & Energia Mensal',
    date: '2026-12-14 • 20:00',
    format: 'Online • Numerologia Aplicada',
    enrolled: 24,
    capacity: 40,
    status: 'Inscrições Abertas',
    description: 'Como alinhar intenções ao seu Ano e Mês Pessoal para destravar seu potencial.',
  },
];

const INITIAL_FEEDBACKS: ClientFeedback[] = [
  {
    id: 'fb-1',
    clientName: 'Mariana S.',
    service: 'Numerologia',
    date: '2026-11-15',
    quote: 'A leitura do meu mapa explicou exatamente os padrões que eu repetia há anos. Saí com clareza prática do que mudar.',
    rating: 5,
    featured: true,
  },
  {
    id: 'fb-2',
    clientName: 'Camila R.',
    service: 'Mesa Radiônica',
    date: '2026-11-20',
    quote: 'Senti uma leveza imediata depois da Mesa Quântica. A condução da Nádia é acolhedora, profunda e muito pé no chão.',
    rating: 5,
    featured: true,
  },
  {
    id: 'fb-3',
    clientName: 'Rafael C.',
    service: 'Tarot',
    date: '2026-11-22',
    quote: 'O Tarot terapêutico trouxe respostas diretas sobre o que estava travando minha vida profissional.',
    rating: 5,
    featured: false,
  },
];

// ============================================================================
// SAFE CLIPBOARD UTILITY
// ============================================================================

function copyTextSafely(text: string): boolean {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      void navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // fallback below
  }
  try {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.style.position = 'fixed';
    textarea.style.left = '-9999px';
    document.body.appendChild(textarea);
    textarea.focus();
    textarea.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(textarea);
    return ok;
  } catch {
    return false;
  }
}

function formatSeconds(totalSeconds: number): string {
  const mins = Math.floor(totalSeconds / 60);
  const secs = totalSeconds % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

function formatDateBr(isoDate: string): string {
  const parts = isoDate.split('-');
  if (parts.length !== 3) return isoDate;
  return `${parts[2]}/${parts[1]}/${parts[0]}`;
}

function renderRadionicIcon(iconKey: RadionicTool['iconKey'], className: string) {
  switch (iconKey) {
    case 'flame': return <Flame className={className} />;
    case 'shield': return <ShieldCheck className={className} />;
    case 'zap': return <Zap className={className} />;
    case 'heart': return <Heart className={className} />;
    case 'sun': return <Sun className={className} />;
    case 'moon': return <Moon className={className} />;
    case 'sparkles': return <Sparkles className={className} />;
    case 'wand': return <Wand2 className={className} />;
  }
}

// ============================================================================
// MAIN APPLICATION
// ============================================================================

export default function App() {
  // Navigation & UI state
  const [activeNav, setActiveNav] = useState<NavSection>('dashboard');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  // Core data state
  const [clients, setClients] = useState<ClientRecord[]>(INITIAL_CLIENTS);
  const [appointments, setAppointments] = useState<Appointment[]>(INITIAL_APPOINTMENTS);
  const [events, setEvents] = useState<HolisticEvent[]>(INITIAL_EVENTS);
  const [feedbacks, setFeedbacks] = useState<ClientFeedback[]>(INITIAL_FEEDBACKS);

  // Active consultation room state
  const [activeClientId, setActiveClientId] = useState<string>(INITIAL_CLIENTS[0].id);
  const [activeServiceInRoom, setActiveServiceInRoom] = useState<ServiceType>('Tarot');
  const [camOn, setCamOn] = useState(true);
  const [micOn, setMicOn] = useState(true);
  const [sharingTable, setSharingTable] = useState(false);
  const [sessionSeconds, setSessionSeconds] = useState(0);
  const [timerRunning, setTimerRunning] = useState(false);
  const [roomNotes, setRoomNotes] = useState(
    'Consulente relata repetição de padrão de autocobrança ao iniciar novos projetos. Explorar clareza de ciclo antes de 2027.'
  );
  const [roomRightTab, setRoomRightTab] = useState<'prontuario' | 'mini-tarot' | 'mini-mesa'>('prontuario');
  const [quickRoomCard, setQuickRoomCard] = useState<{ card: TarotCard; reversed: boolean } | null>(null);

  // Agenda filters & modal state
  const [agendaServiceFilter, setAgendaServiceFilter] = useState<string>('Todos');
  const [agendaStatusFilter, setAgendaStatusFilter] = useState<string>('Todos');
  const [newAptModalOpen, setNewAptModalOpen] = useState(false);
  const [aptForm, setAptForm] = useState({
    clientId: INITIAL_CLIENTS[0].id,
    service: 'Numerologia' as ServiceType,
    date: '2026-11-28',
    time: '15:00',
    durationMin: 60,
    channel: 'Vídeo Online' as 'Vídeo Online' | 'Áudio / WhatsApp',
    paymentSource: 'Kiwify' as 'Kiwify' | 'Pix Direto',
    focusNote: '',
  });

  // Tarot module state
  const [spreadType, setSpreadType] = useState<SpreadType>('padroes');
  const [allowReversed, setAllowReversed] = useState(true);
  const [tarotQuestion, setTarotQuestion] = useState(
    'Qual padrão está travando meu próximo passo e o que preciso mudar?'
  );
  const [deckOrder, setDeckOrder] = useState<TarotCard[]>(() => [...MAJOR_ARCANA]);
  const [drawnCards, setDrawnCards] = useState<DrawnCard[]>([]);
  const [tarotSynthesis, setTarotSynthesis] = useState('');
  const [isShuffling, setIsShuffling] = useState(false);

  // Numerology module state
  const [numName, setNumName] = useState('Mariana Souza Almeida');
  const [numBirthDate, setNumBirthDate] = useState('1991-04-18');
  const [numTargetYear, setNumTargetYear] = useState(2026);
  const [numTargetMonth, setNumTargetMonth] = useState(11);

  // Radionic table module state
  const [initialFreq, setInitialFreq] = useState(54);
  const [currentFreq, setCurrentFreq] = useState(54);
  const [pendulumSwinging, setPendulumSwinging] = useState(false);
  const [activatedSteps, setActivatedSteps] = useState<ActivatedRadionicStep[]>([]);
  const [releaseEnergies, setReleaseEnergies] = useState(
    'Medo de errar, autoabandono emocional e procrastinação de decisões importantes'
  );
  const [manifestationIntent, setManifestationIntent] = useState(
    'Clareza, autonomia criativa e prosperidade alinhada ao propósito em 2027'
  );

  // Clients / Events / Feedbacks sub-tab state
  const [crmSubTab, setCrmSubTab] = useState<'consulentes' | 'eventos' | 'feedbacks'>('consulentes');
  const [clientSearch, setClientSearch] = useState('');
  const [newClientModalOpen, setNewClientModalOpen] = useState(false);
  const [newClientForm, setNewClientForm] = useState({
    name: '',
    birthDate: '1992-05-10',
    phone: '',
    email: '',
    mainTheme: '',
  });
  const [newFeedbackForm, setNewFeedbackForm] = useState({
    clientName: '',
    service: 'Numerologia' as ServiceType,
    quote: '',
  });

  // Toast helper
  const showToast = useCallback((text: string, tone: 'success' | 'info' = 'success') => {
    const id = Date.now() + Math.floor(Math.random() * 1000);
    setToasts((prev) => [...prev, { id, text, tone }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3400);
  }, []);

  // Session timer effect
  useEffect(() => {
    if (!timerRunning) return;
    const interval = setInterval(() => {
      setSessionSeconds((prev) => prev + 1);
    }, 1000);
    return () => clearInterval(interval);
  }, [timerRunning]);

  // Derived active client
  const activeClient = useMemo(
    () => clients.find((c) => c.id === activeClientId) ?? clients[0],
    [clients, activeClientId]
  );

  const activeClientLifePath = useMemo(() => {
    if (!activeClient) return 0;
    return calculateNumerology(activeClient.name, activeClient.birthDate, 2026, 11).lifePath;
  }, [activeClient]);

  // Derived numerology calculation
  const numerologyResult = useMemo(
    () => calculateNumerology(numName, numBirthDate, numTargetYear, numTargetMonth),
    [numName, numBirthDate, numTargetYear, numTargetMonth]
  );

  // Universal month energy (Nov 2026 = 11 + 2+0+2+6 = 21 -> 3: Comunicação e Criatividade)
  const universalMonthNumber = useMemo(() => reduceNumber(11 + reduceNumber(2026, false), false), []);

  // Dashboard metrics & chart data
  const serviceChartData = useMemo(() => {
    const map: Record<ServiceType, number> = {
      Numerologia: 14,
      Tarot: 19,
      'Mesa Radiônica': 12,
      'Combo Desbloqueio': 8,
    };
    appointments.forEach((apt) => {
      map[apt.service] = (map[apt.service] ?? 0) + 1;
    });
    return [
      { modalidade: 'Numerologia', sessoes: map.Numerologia },
      { modalidade: 'Tarot', sessoes: map.Tarot },
      { modalidade: 'Mesa Radiônica', sessoes: map['Mesa Radiônica'] },
      { modalidade: 'Combo', sessoes: map['Combo Desbloqueio'] },
    ];
  }, [appointments]);

  const todayAppointments = useMemo(
    () => appointments.filter((a) => a.date === '2026-11-26'),
    [appointments]
  );

  const filteredAppointments = useMemo(() => {
    return appointments.filter((apt) => {
      const matchService =
        agendaServiceFilter === 'Todos' || apt.service === agendaServiceFilter;
      const matchStatus =
        agendaStatusFilter === 'Todos' || apt.status === agendaStatusFilter;
      return matchService && matchStatus;
    });
  }, [appointments, agendaServiceFilter, agendaStatusFilter]);

  const filteredClients = useMemo(() => {
    const q = clientSearch.trim().toLowerCase();
    if (!q) return clients;
    return clients.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        c.mainTheme.toLowerCase().includes(q) ||
        c.phone.includes(q)
    );
  }, [clients, clientSearch]);

  // ============================================================================
  // HANDLERS
  // ============================================================================

  const openConsultationRoom = (apt: Appointment) => {
    setActiveClientId(apt.clientId);
    setActiveServiceInRoom(apt.service);
    setRoomNotes(apt.focusNote || `Atendimento de ${apt.service} iniciado.`);
    setSessionSeconds(0);
    setTimerRunning(true);
    setActiveNav('sala');
    showToast(`Sala aberta para ${apt.clientName} (${apt.service}).`);
  };

  const handleUpdateAppointmentStatus = (id: string, status: AppointmentStatus) => {
    setAppointments((prev) =>
      prev.map((apt) => (apt.id === id ? { ...apt, status } : apt))
    );
    showToast(`Status atualizado para "${status}".`, 'info');
  };

  const handleCreateAppointment = (e: React.FormEvent) => {
    e.preventDefault();
    const client = clients.find((c) => c.id === aptForm.clientId);
    if (!client) return;
    const newApt: Appointment = {
      id: `apt-${Date.now()}`,
      clientId: client.id,
      clientName: client.name,
      service: aptForm.service,
      date: aptForm.date,
      time: aptForm.time,
      durationMin: aptForm.durationMin,
      channel: aptForm.channel,
      paymentSource: aptForm.paymentSource,
      status: 'Confirmado',
      focusNote: aptForm.focusNote.trim() || `Sessão de ${aptForm.service}`,
    };
    setAppointments((prev) => [newApt, ...prev]);
    setNewAptModalOpen(false);
    setAptForm((prev) => ({ ...prev, focusNote: '' }));
    showToast(`Agendamento criado para ${client.name} em ${formatDateBr(newApt.date)} às ${newApt.time}.`);
  };

  const saveNoteToClient = (
    clientId: string,
    service: ServiceType,
    title: string,
    summary: string
  ) => {
    const note: SessionNote = {
      id: `note-${Date.now()}`,
      date: '2026-11-26',
      service,
      title,
      summary,
    };
    setClients((prev) =>
      prev.map((c) => (c.id === clientId ? { ...c, notes: [note, ...c.notes] } : c))
    );
  };

  const handleFinishRoomSession = () => {
    if (!activeClient) return;
    setTimerRunning(false);
    const summaryText = `${roomNotes.trim()}${
      quickRoomCard
        ? ` | Carta rápida: ${quickRoomCard.card.name} (${quickRoomCard.reversed ? 'Invertida' : 'Normal'}).`
        : ''
    } Duração: ${formatSeconds(sessionSeconds)}.`;
    saveNoteToClient(
      activeClient.id,
      activeServiceInRoom,
      `Atendimento Online • ${activeServiceInRoom}`,
      summaryText
    );
    showToast(`Resumo da sessão salvo no prontuário de ${activeClient.name}.`);
  };

  const handleCopyRoomSummary = () => {
    if (!activeClient) return;
    const text = `✨ Resumo do Atendimento — Nádia Freitas (@nadiafreitasnumerologia)\nConsulente: ${activeClient.name}\nModalidade: ${activeServiceInRoom}\nNotas & Orientações: ${roomNotes}${
      quickRoomCard
        ? `\nCarta de Conselho: ${quickRoomCard.card.name} — ${quickRoomCard.card.advice}`
        : ''
    }`;
    copyTextSafely(text);
    showToast('Resumo formatado copiado para envio no WhatsApp.');
  };

  const handleDrawQuickRoomCard = () => {
    const randomIndex = Math.floor(Math.random() * MAJOR_ARCANA.length);
    const card = MAJOR_ARCANA[randomIndex];
    const reversed = allowReversed && Math.random() < 0.3;
    setQuickRoomCard({ card, reversed });
    showToast(`Carta puxada na sala: ${card.name}.`, 'info');
  };

  // Tarot handlers
  const handleShuffleDeck = () => {
    setIsShuffling(true);
    const copy = [...MAJOR_ARCANA];
    for (let i = copy.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1));
      const tmp = copy[i];
      copy[i] = copy[j];
      copy[j] = tmp;
    }
    setDeckOrder(copy);
    setDrawnCards([]);
    setTimeout(() => {
      setIsShuffling(false);
      showToast('Baralho embaralhado com intenção renovada.', 'info');
    }, 320);
  };

  const handleSelectCardFromFan = (card: TarotCard) => {
    const config = SPREAD_CONFIGS[spreadType];
    if (drawnCards.length >= config.positions.length) {
      showToast('Todas as posições desta tiragem já foram preenchidas. Limpe ou troque a tiragem.', 'info');
      return;
    }
    if (drawnCards.some((d) => d.card.id === card.id)) return;
    const positionLabel = config.positions[drawnCards.length];
    const isReversed = allowReversed && Math.random() < 0.28;
    setDrawnCards((prev) => [
      ...prev,
      { card, positionLabel, isReversed, isRevealed: true },
    ]);
  };

  const handleAutoDrawSpread = () => {
    const config = SPREAD_CONFIGS[spreadType];
    const shuffled = [...MAJOR_ARCANA];
    for (let i = shuffled.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1));
      const tmp = shuffled[i];
      shuffled[i] = shuffled[j];
      shuffled[j] = tmp;
    }
    const picked: DrawnCard[] = config.positions.map((pos, idx) => ({
      card: shuffled[idx],
      positionLabel: pos,
      isReversed: allowReversed && Math.random() < 0.28,
      isRevealed: true,
    }));
    setDeckOrder(shuffled);
    setDrawnCards(picked);
    showToast(`Tiragem "${config.label}" sorteada.`);
  };

  const handleToggleRevealCard = (cardId: number) => {
    setDrawnCards((prev) =>
      prev.map((d) => (d.card.id === cardId ? { ...d, isRevealed: !d.isRevealed } : d))
    );
  };

  const handleSaveTarotToClient = () => {
    if (!activeClient || drawnCards.length === 0) return;
    const cardsList = drawnCards
      .map(
        (d) =>
          `${d.positionLabel}: ${d.card.numeral} ${d.card.name}${d.isReversed ? ' (Inv.)' : ''}`
      )
      .join(' | ');
    const summary = `Pergunta: "${tarotQuestion}" — ${cardsList}${
      tarotSynthesis.trim() ? ` | Síntese: ${tarotSynthesis.trim()}` : ''
    }`;
    saveNoteToClient(
      activeClient.id,
      'Tarot',
      `Tarot • ${SPREAD_CONFIGS[spreadType].label}`,
      summary
    );
    showToast(`Tiragem salva no prontuário de ${activeClient.name}.`);
  };

  const handleCopyTarotReading = () => {
    if (drawnCards.length === 0) return;
    const lines = drawnCards.map(
      (d) =>
        `• ${d.positionLabel}: ${d.card.numeral} - ${d.card.name}${
          d.isReversed ? ' (Invertida)' : ''
        }\n  ${d.isReversed ? d.card.reversed : d.card.upright}\n  Conselho: ${d.card.advice}`
    );
    const full = `🔮 Leitura de Tarot — Nádia Freitas (@nadiafreitasnumerologia)\nPergunta: ${tarotQuestion}\n\n${lines.join('\n\n')}${
      tarotSynthesis.trim() ? `\n\n✨ Síntese Terapêutica: ${tarotSynthesis.trim()}` : ''
    }`;
    copyTextSafely(full);
    showToast('Leitura de Tarot copiada para a área de transferência.');
  };

  // Numerology handlers
  const handleLoadClientIntoNumerology = (clientId: string) => {
    const found = clients.find((c) => c.id === clientId);
    if (!found) return;
    setActiveClientId(found.id);
    setNumName(found.name);
    setNumBirthDate(found.birthDate);
    showToast(`Dados de ${found.name} carregados no Estúdio de Numerologia.`, 'info');
  };

  const handleSaveNumerologyToClient = () => {
    if (!activeClient) return;
    const summary = `Caminho de Vida ${numerologyResult.lifePath} | Expressão ${numerologyResult.expression} | Motivação ${numerologyResult.soulUrge} | Impressão ${numerologyResult.personality} | Ano Pessoal (${numTargetYear}): ${numerologyResult.personalYear} | Mês Pessoal (${numTargetMonth}/${numTargetYear}): ${numerologyResult.personalMonth}. Lições Cármicas: ${
      numerologyResult.karmicLessons.length > 0
        ? numerologyResult.karmicLessons.join(', ')
        : 'Nenhuma'
    }.`;
    saveNoteToClient(
      activeClient.id,
      'Numerologia',
      `Mapa Numerológico (${numTargetMonth}/${numTargetYear})`,
      summary
    );
    showToast(`Mapa salvo no prontuário de ${activeClient.name}.`);
  };

  const handleCopyNumerology = () => {
    const lp = NUMBER_MEANINGS[numerologyResult.lifePath];
    const py = NUMBER_MEANINGS[numerologyResult.personalYear];
    const text = `✨ Mapa Numerológico — Nádia Freitas (@nadiafreitasnumerologia)\nNome: ${numName}\nNascimento: ${formatDateBr(numBirthDate)}\n• Caminho de Vida: ${numerologyResult.lifePath} (${lp?.title ?? ''})\n• Expressão: ${numerologyResult.expression} | Motivação: ${numerologyResult.soulUrge} | Impressão: ${numerologyResult.personality}\n• Ano Pessoal ${numTargetYear}: ${numerologyResult.personalYear} (${py?.title ?? ''})\n• Mês Pessoal (${numTargetMonth}/${numTargetYear}): ${numerologyResult.personalMonth}\n• Padrões/Lições Cármicas: ${
      numerologyResult.karmicLessons.length > 0
        ? numerologyResult.karmicLessons.join(', ')
        : 'Equilíbrio completo (1 a 9)'
    }`;
    copyTextSafely(text);
    showToast('Resumo do Mapa Numerológico copiado.');
  };

  // Radionic Table handlers
  const handleMeasurePendulum = (mode: 'initial' | 'final') => {
    setPendulumSwinging(true);
    setTimeout(() => {
      if (mode === 'initial') {
        const val = 42 + Math.floor(Math.random() * 25);
        setInitialFreq(val);
        setCurrentFreq(val);
        showToast(`Pêndulo aferiu frequência inicial em ${val}%.`, 'info');
      } else {
        const boost = Math.min(100, Math.max(currentFreq + 8, 86 + Math.floor(Math.random() * 13)));
        setCurrentFreq(boost);
        showToast(`Pêndulo aferiu harmonização final em ${boost}%.`);
      }
      setPendulumSwinging(false);
    }, 650);
  };

  const handleActivateRadionicTool = (tool: RadionicTool) => {
    const now = new Date();
    const timeStr = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
    const already = activatedSteps.some((s) => s.toolId === tool.id);
    if (already) {
      setActivatedSteps((prev) => prev.filter((s) => s.toolId !== tool.id));
      setCurrentFreq((prev) => Math.max(initialFreq, prev - 6));
      showToast(`Ferramenta "${tool.name}" removida do protocolo.`, 'info');
      return;
    }
    setActivatedSteps((prev) => [
      ...prev,
      { toolId: tool.id, name: tool.name, decree: tool.decree, activatedAt: timeStr },
    ]);
    setCurrentFreq((prev) => Math.min(100, prev + 7));
    showToast(`Ferramenta "${tool.name}" ativada na Mesa Radiônica.`);
  };

  const handleSaveRadionicToClient = () => {
    if (!activeClient) return;
    const toolsList =
      activatedSteps.length > 0
        ? activatedSteps.map((s) => s.name).join(', ')
        : 'Alinhamento base';
    const summary = `Frequência ${initialFreq}% → ${currentFreq}% | Ferramentas: ${toolsList} | Liberar para 2027: ${releaseEnergies} | Manifestação: ${manifestationIntent}`;
    saveNoteToClient(
      activeClient.id,
      'Mesa Radiônica',
      'Sessão de Mesa Radiônica / Quântica',
      summary
    );
    showToast(`Protocolo da Mesa Quântica salvo para ${activeClient.name}.`);
  };

  // CRM handlers
  const handleCreateClient = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newClientForm.name.trim()) return;
    const created: ClientRecord = {
      id: `cli-${Date.now()}`,
      name: newClientForm.name.trim(),
      birthDate: newClientForm.birthDate,
      phone: newClientForm.phone.trim() || '(11) 90000-0000',
      email: newClientForm.email.trim() || 'consulente@email.com',
      mainTheme: newClientForm.mainTheme.trim() || 'Autoconhecimento e desbloqueio de padrões',
      notes: [],
    };
    setClients((prev) => [created, ...prev]);
    setActiveClientId(created.id);
    setNewClientForm({ name: '', birthDate: '1992-05-10', phone: '', email: '', mainTheme: '' });
    setNewClientModalOpen(false);
    showToast(`Consulente ${created.name} cadastrado com sucesso.`);
  };

  const handleAddFeedback = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newFeedbackForm.clientName.trim() || !newFeedbackForm.quote.trim()) return;
    const item: ClientFeedback = {
      id: `fb-${Date.now()}`,
      clientName: newFeedbackForm.clientName.trim(),
      service: newFeedbackForm.service,
      date: '2026-11-26',
      quote: newFeedbackForm.quote.trim(),
      rating: 5,
      featured: true,
    };
    setFeedbacks((prev) => [item, ...prev]);
    setNewFeedbackForm({ clientName: '', service: 'Numerologia', quote: '' });
    showToast('Depoimento adicionado ao mural de Feedbacks.');
  };

  const handleIncrementEventEnrollment = (eventId: string) => {
    setEvents((prev) =>
      prev.map((ev) =>
        ev.id === eventId && ev.enrolled < ev.capacity
          ? { ...ev, enrolled: ev.enrolled + 1 }
          : ev
      )
    );
    showToast('Nova inscrição registrada no evento.');
  };

  // ============================================================================
  // NAVIGATION CONFIG
  // ============================================================================

  const navItems: { id: NavSection; label: string; icon: React.ReactNode; badge?: string }[] = [
    { id: 'dashboard', label: 'Painel Geral', icon: <LayoutDashboard className="w-4 h-4" /> },
    {
      id: 'agenda',
      label: 'Agenda Online',
      icon: <Calendar className="w-4 h-4" />,
      badge: String(todayAppointments.length),
    },
    { id: 'sala', label: 'Sala de Consulta', icon: <Video className="w-4 h-4" /> },
    { id: 'tarot', label: 'Mesa de Tarot', icon: <Sparkles className="w-4 h-4" /> },
    { id: 'numerologia', label: 'Numerologia', icon: <Hash className="w-4 h-4" /> },
    { id: 'mesa', label: 'Mesa Radiônica', icon: <Compass className="w-4 h-4" /> },
    { id: 'consulentes', label: 'Consulentes & Hub', icon: <Users className="w-4 h-4" /> },
  ];

  // ============================================================================
  // RENDER
  // ============================================================================

  return (
    <div className="min-h-screen bg-[#FAF7F2] text-[#3A2C22] flex flex-col lg:flex-row font-sans selection:bg-[#E5D9C8]">
      {/* Toast Notifications */}
      <div className="fixed bottom-4 right-4 z-50 flex flex-col gap-2 max-w-sm">
        {toasts.map((t) => (
          <div
            key={t.id}
            className={`px-4 py-3 rounded-xl shadow-lg border text-sm flex items-center gap-2.5 transition-all ${
              t.tone === 'success'
                ? 'bg-[#3A2C22] text-[#FAF7F2] border-[#5C4738]'
                : 'bg-[#FFFFFF] text-[#3A2C22] border-[#D9CBB8]'
            }`}
          >
            <CheckCircle2 className="w-4 h-4 shrink-0 text-[#C9A66B]" />
            <span>{t.text}</span>
          </div>
        ))}
      </div>

      {/* Mobile Header */}
      <header className="lg:hidden sticky top-0 z-30 bg-[#FAF7F2]/95 backdrop-blur border-b border-[#E5D9C8] px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-full border border-[#C9A66B] bg-[#F3ECE2] flex items-center justify-center text-[#8B6B38]">
            <Sparkles className="w-4 h-4" />
          </div>
          <div>
            <p className="text-sm font-semibold leading-tight">Nádia Freitas</p>
            <p className="text-[11px] text-[#75675B]">@nadiafreitasnumerologia</p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => setMobileMenuOpen((v) => !v)}
          className="p-2 rounded-lg border border-[#E5D9C8] bg-white text-[#3A2C22]"
          aria-label="Abrir menu"
        >
          {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </header>

      {/* Sidebar (Desktop + Mobile Drawer) */}
      <aside
        className={`${
          mobileMenuOpen ? 'fixed inset-0 z-40 flex' : 'hidden'
        } lg:flex lg:static lg:w-64 lg:shrink-0`}
      >
        {mobileMenuOpen && (
          <div
            className="fixed inset-0 bg-black/30 lg:hidden"
            onClick={() => setMobileMenuOpen(false)}
          />
        )}
        <div className="relative z-10 w-64 bg-[#F4EFE6] border-r border-[#E5D9C8] flex flex-col justify-between p-4 min-h-screen lg:min-h-full">
          <div>
            {/* Brand Identity */}
            <div className="px-2 py-3 mb-4 border-b border-[#E5D9C8]">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full border border-[#C9A66B] bg-[#FAF7F2] flex items-center justify-center text-[#8B6B38] shrink-0">
                  <Compass className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <h1 className="text-sm font-semibold tracking-tight text-[#3A2C22] truncate">
                    Nádia Freitas
                  </h1>
                  <p className="text-[11px] text-[#75675B] truncate">
                    Numerologia • Tarot • Mesa
                  </p>
                </div>
              </div>
              <div className="mt-3 text-[11px] bg-[#FAF7F2] border border-[#E5D9C8] rounded-lg px-2.5 py-1.5 text-[#6B5D52] flex items-center justify-between">
                <span>@nadiafreitasnumerologia</span>
                <span className="w-2 h-2 rounded-full bg-[#6E7363]" title="Estúdio Online" />
              </div>
            </div>

            {/* Navigation */}
            <nav className="space-y-1">
              {navItems.map((item) => {
                const isActive = activeNav === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setActiveNav(item.id);
                      setMobileMenuOpen(false);
                    }}
                    className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-sm transition-all ${
                      isActive
                        ? 'bg-[#3A2C22] text-[#FAF7F2] font-medium shadow-sm'
                        : 'text-[#5A4B40] hover:bg-[#EAE1D3] hover:text-[#3A2C22]'
                    }`}
                  >
                    <span className="flex items-center gap-2.5">
                      {item.icon}
                      {item.label}
                    </span>
                    {item.badge && (
                      <span
                        className={`text-[11px] px-2 py-0.5 rounded-full ${
                          isActive
                            ? 'bg-[#A8844A] text-white'
                            : 'bg-[#E5D9C8] text-[#3A2C22]'
                        }`}
                      >
                        {item.badge}
                      </span>
                    )}
                  </button>
                );
              })}
            </nav>
          </div>

          {/* Active Client Selector + Architecture Badge */}
          <div className="mt-6 space-y-3 pt-4 border-t border-[#E5D9C8]">
            <div>
              <label
                htmlFor="sidebar-client-select"
                className="block text-[11px] uppercase tracking-wider text-[#75675B] mb-1.5 font-medium"
              >
                Consulente Ativo
              </label>
              <select
                id="sidebar-client-select"
                value={activeClientId}
                onChange={(e) => {
                  const id = e.target.value;
                  setActiveClientId(id);
                  const found = clients.find((c) => c.id === id);
                  if (found) {
                    setNumName(found.name);
                    setNumBirthDate(found.birthDate);
                  }
                }}
                className="w-full text-xs bg-[#FAF7F2] border border-[#D8CBB8] rounded-lg px-2.5 py-2 text-[#3A2C22] focus:outline-none focus:border-[#A8844A]"
              >
                {clients.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="rounded-xl bg-[#FAF7F2] border border-[#E5D9C8] p-3">
              <p className="text-[11px] font-medium text-[#3A2C22] flex items-center gap-1.5">
                <Layers className="w-3.5 h-3.5 text-[#A8844A]" />
                Checkout Bio Kiwify
              </p>
              <p className="text-[11px] text-[#75675B] mt-1 truncate">
                pay.kiwify.com.br/9OUR08V
              </p>
              <button
                type="button"
                onClick={() => {
                  copyTextSafely('https://pay.kiwify.com.br/9OUR08V');
                  showToast('Link da bio Kiwify copiado para envio.');
                }}
                className="mt-2 w-full text-[11px] py-1.5 px-2 rounded-lg bg-[#EFE7DA] hover:bg-[#E5D9C8] text-[#3A2C22] font-medium flex items-center justify-center gap-1.5 transition"
              >
                <Copy className="w-3 h-3" /> Copiar link da bio
              </button>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 min-w-0 p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto w-full">
        {/* Top Context Bar */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-6 mb-6 border-b border-[#E5D9C8]">
          <div>
            <p className="text-xs uppercase tracking-[0.18em] text-[#8B6B38] font-medium">
              Estúdio Holístico Digital • Web & Desktop Ready
            </p>
            <h2 className="text-2xl font-semibold text-[#3A2C22] mt-0.5">
              {navItems.find((n) => n.id === activeNav)?.label}
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setNewAptModalOpen(true)}
              className="px-3.5 py-2 rounded-xl bg-[#3A2C22] hover:bg-[#4F3D30] text-[#FAF7F2] text-sm font-medium flex items-center gap-2 transition shadow-sm"
            >
              <Plus className="w-4 h-4" />
              Nova Consulta
            </button>
            <button
              type="button"
              onClick={() => setActiveNav('sala')}
              className="px-3.5 py-2 rounded-xl bg-white hover:bg-[#F3ECE2] text-[#3A2C22] border border-[#D8CBB8] text-sm font-medium flex items-center gap-2 transition"
            >
              <Video className="w-4 h-4 text-[#A8844A]" />
              Abrir Sala Online
            </button>
          </div>
        </div>

        {/* ================================================================== */}
        {/* VIEW 1: DASHBOARD                                                  */}
        {/* ================================================================== */}
        {activeNav === 'dashboard' && (
          <div className="space-y-6">
            {/* Bio Banner */}
            <div className="rounded-2xl bg-gradient-to-r from-[#F3ECE2] via-[#FAF7F2] to-[#EFE6D8] border border-[#E5D9C8] p-5 sm:p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="space-y-1.5">
                <span className="inline-flex items-center gap-1.5 text-xs font-medium px-2.5 py-1 rounded-full bg-white border border-[#E5D9C8] text-[#8B6B38]">
                  <Sparkles className="w-3.5 h-3.5" />
                  Propósito do Perfil • @nadiafreitasnumerologia
                </span>
                <h3 className="text-lg sm:text-xl font-semibold text-[#3A2C22]">
                  “Você repete padrões? Sabe quais? Descubra o que precisa mudar!”
                </h3>
                <p className="text-sm text-[#6B5D52]">
                  Consultas individuais 100% online (Numerologia, Tarot e Mesa Radiônica) + agenda de ativações presenciais em shoppings (ex.: Hector Albertazzi — JK e Ibirapuera).
                </p>
              </div>
              <div className="flex flex-wrap gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => setActiveNav('tarot')}
                  className="px-3.5 py-2 rounded-xl bg-white border border-[#D8CBB8] hover:border-[#A8844A] text-xs font-medium text-[#3A2C22] transition"
                >
                  Jogar Tarot
                </button>
                <button
                  type="button"
                  onClick={() => setActiveNav('numerologia')}
                  className="px-3.5 py-2 rounded-xl bg-white border border-[#D8CBB8] hover:border-[#A8844A] text-xs font-medium text-[#3A2C22] transition"
                >
                  Calcular Mapa
                </button>
                <button
                  type="button"
                  onClick={() => setActiveNav('mesa')}
                  className="px-3.5 py-2 rounded-xl bg-[#A8844A] hover:bg-[#93723E] text-white text-xs font-medium transition"
                >
                  Mesa Quântica
                </button>
              </div>
            </div>

            {/* KPI Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
              <div className="bg-white rounded-2xl border border-[#E5D9C8] p-4">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium text-[#75675B]">Consultas Hoje (26/11)</span>
                  <CalendarDays className="w-4 h-4 text-[#A8844A]" />
                </div>
                <p className="text-2xl font-semibold mt-2">{todayAppointments.length}</p>
                <p className="text-xs text-[#6E7363] mt-1">
                  {todayAppointments.filter((a) => a.status === 'Confirmado').length} confirmadas
                </p>
              </div>

              <div className="bg-white rounded-2xl border border-[#E5D9C8] p-4">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium text-[#75675B]">Consulentes Ativos</span>
                  <Users className="w-4 h-4 text-[#A8844A]" />
                </div>
                <p className="text-2xl font-semibold mt-2">{clients.length}</p>
                <p className="text-xs text-[#75675B] mt-1">
                  Prontuários integrados
                </p>
              </div>

              <div className="bg-white rounded-2xl border border-[#E5D9C8] p-4">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium text-[#75675B]">Inscritos em Eventos</span>
                  <Award className="w-4 h-4 text-[#A8844A]" />
                </div>
                <p className="text-2xl font-semibold mt-2">
                  {events.reduce((acc, ev) => acc + ev.enrolled, 0)}
                </p>
                <p className="text-xs text-[#6E7363] mt-1">
                  Online + ações presenciais dez/26
                </p>
              </div>

              <div className="bg-white rounded-2xl border border-[#E5D9C8] p-4">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium text-[#75675B]">Feedbacks Registrados</span>
                  <MessageSquareHeart className="w-4 h-4 text-[#A8844A]" />
                </div>
                <p className="text-2xl font-semibold mt-2">{feedbacks.length}</p>
                <p className="text-xs text-[#8B6B38] mt-1">Média 5.0 ★ nos atendimentos</p>
              </div>
            </div>

            {/* Chart + Monthly Energy */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="lg:col-span-2 bg-white rounded-2xl border border-[#E5D9C8] p-5">
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <h4 className="font-semibold text-sm text-[#3A2C22]">
                      Atendimentos por Modalidade
                    </h4>
                    <p className="text-xs text-[#75675B]">
                      Distribuição acumulada de consultas online no ciclo atual
                    </p>
                  </div>
                </div>
                <div className="h-64 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={serviceChartData} margin={{ top: 8, right: 12, left: -16, bottom: 0 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#EFE7DA" />
                      <XAxis dataKey="modalidade" tick={{ fill: '#75675B', fontSize: 12 }} />
                      <YAxis tick={{ fill: '#75675B', fontSize: 12 }} />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: '#FAF7F2',
                          borderColor: '#D8CBB8',
                          borderRadius: '12px',
                          fontSize: '12px',
                        }}
                      />
                      <Bar dataKey="sessoes" name="Sessões" fill="#A8844A" radius={[8, 8, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* Energia de Novembro Card */}
              <div className="bg-[#3A2C22] text-[#FAF7F2] rounded-2xl p-5 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] uppercase tracking-widest text-[#D8C19C]">
                      Energia de Novembro • 2026
                    </span>
                    <span className="w-9 h-9 rounded-full border border-[#C9A66B]/60 flex items-center justify-center text-base font-semibold text-[#E8CFA4]">
                      {universalMonthNumber}
                    </span>
                  </div>
                  <h4 className="text-lg font-semibold mt-3">
                    Mês da Comunicação e da Criatividade
                  </h4>
                  <p className="text-xs text-[#DFD3C3] mt-2 leading-relaxed">
                    Vibração Universal {universalMonthNumber} (11 + 2026 → 3): período favorável para expressar sua verdade, destravar projetos criativos e preparar o encerramento de ciclo para 2027.
                  </p>
                </div>

                <div className="mt-5 pt-4 border-t border-[#524033] space-y-2">
                  <p className="text-[11px] text-[#D8C19C]">Reflexão ativa para sessões:</p>
                  <p className="text-xs italic text-[#FAF7F2]">
                    “Quais energias você não quer levar para 2027?”
                  </p>
                  <button
                    type="button"
                    onClick={() => setActiveNav('mesa')}
                    className="mt-2 w-full py-2 px-3 rounded-xl bg-[#A8844A] hover:bg-[#B89356] text-white text-xs font-medium flex items-center justify-center gap-1.5 transition"
                  >
                    Abrir Mesa Radiônica <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>

            {/* Today's Schedule */}
            <div className="bg-white rounded-2xl border border-[#E5D9C8] p-5">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h4 className="font-semibold text-sm text-[#3A2C22]">
                    Próximos Atendimentos de Hoje
                  </h4>
                  <p className="text-xs text-[#75675B]">
                    Clique em “Iniciar Sala” para abrir o prontuário, cronômetro e ferramentas da consulta
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveNav('agenda')}
                  className="text-xs font-medium text-[#8B6B38] hover:underline"
                >
                  Ver agenda completa
                </button>
              </div>
              <div className="divide-y divide-[#EFE7DA]">
                {todayAppointments.map((apt) => (
                  <div
                    key={apt.id}
                    className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div className="flex items-start gap-3">
                      <div className="px-2.5 py-1.5 rounded-xl bg-[#F4EFE6] border border-[#E5D9C8] text-center min-w-[64px]">
                        <p className="text-sm font-semibold text-[#3A2C22]">{apt.time}</p>
                        <p className="text-[10px] text-[#75675B]">{apt.durationMin} min</p>
                      </div>
                      <div>
                        <p className="text-sm font-medium text-[#3A2C22]">{apt.clientName}</p>
                        <p className="text-xs text-[#75675B] mt-0.5">{apt.focusNote}</p>
                        <div className="flex flex-wrap items-center gap-2 mt-1.5">
                          <span className="text-[11px] px-2 py-0.5 rounded-full bg-[#F3ECE2] text-[#5C4738] font-medium">
                            {apt.service}
                          </span>
                          <span className="text-[11px] px-2 py-0.5 rounded-full bg-[#EEF1EC] text-[#4E5A47]">
                            {apt.paymentSource}
                          </span>
                          <span
                            className={`text-[11px] px-2 py-0.5 rounded-full ${
                              apt.status === 'Confirmado'
                                ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                                : apt.status === 'Aguardando Pagamento'
                                ? 'bg-amber-50 text-amber-800 border border-amber-200'
                                : 'bg-stone-100 text-stone-700'
                            }`}
                          >
                            {apt.status}
                          </span>
                        </div>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => openConsultationRoom(apt)}
                      className="px-3.5 py-2 rounded-xl bg-[#3A2C22] hover:bg-[#524033] text-[#FAF7F2] text-xs font-medium flex items-center justify-center gap-1.5 shrink-0 transition"
                    >
                      <Video className="w-3.5 h-3.5" /> Iniciar Sala
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ================================================================== */}
        {/* VIEW 2: AGENDA & AGENDAMENTOS ONLINE                               */}
        {/* ================================================================== */}
        {activeNav === 'agenda' && (
          <div className="space-y-5">
            {/* Filters */}
            <div className="bg-white rounded-2xl border border-[#E5D9C8] p-4 flex flex-col md:flex-row md:items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2">
                <SlidersHorizontal className="w-4 h-4 text-[#8B6B38]" />
                {(['Todos', 'Numerologia', 'Tarot', 'Mesa Radiônica', 'Combo Desbloqueio'] as const).map(
                  (svc) => (
                    <button
                      key={svc}
                      type="button"
                      onClick={() => setAgendaServiceFilter(svc)}
                      className={`px-3 py-1.5 rounded-full text-xs font-medium transition ${
                        agendaServiceFilter === svc
                          ? 'bg-[#3A2C22] text-white'
                          : 'bg-[#F4EFE6] text-[#5A4B40] hover:bg-[#E5D9C8]'
                      }`}
                    >
                      {svc}
                    </button>
                  )
                )}
              </div>

              <select
                value={agendaStatusFilter}
                onChange={(e) => setAgendaStatusFilter(e.target.value)}
                className="text-xs bg-[#FAF7F2] border border-[#D8CBB8] rounded-xl px-3 py-2 text-[#3A2C22]"
              >
                <option value="Todos">Todos os status</option>
                <option value="Confirmado">Confirmado</option>
                <option value="Aguardando Pagamento">Aguardando Pagamento</option>
                <option value="Concluído">Concluído</option>
                <option value="Remarcado">Remarcado</option>
              </select>
            </div>

            {/* Appointments List */}
            <div className="bg-white rounded-2xl border border-[#E5D9C8] overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-[#F4EFE6] border-b border-[#E5D9C8] text-[11px] uppercase tracking-wider text-[#75675B]">
                      <th className="py-3 px-4">Data / Hora</th>
                      <th className="py-3 px-4">Consulente</th>
                      <th className="py-3 px-4">Serviço</th>
                      <th className="py-3 px-4">Canal / Origem</th>
                      <th className="py-3 px-4">Status</th>
                      <th className="py-3 px-4 text-right">Ações</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#EFE7DA] text-sm">
                    {filteredAppointments.map((apt) => (
                      <tr key={apt.id} className="hover:bg-[#FAF7F2]/70 transition">
                        <td className="py-3.5 px-4 whitespace-nowrap">
                          <p className="font-medium text-[#3A2C22]">{formatDateBr(apt.date)}</p>
                          <p className="text-xs text-[#75675B]">
                            {apt.time} ({apt.durationMin}m)
                          </p>
                        </td>
                        <td className="py-3.5 px-4">
                          <p className="font-medium text-[#3A2C22]">{apt.clientName}</p>
                          <p className="text-xs text-[#75675B] max-w-xs truncate">{apt.focusNote}</p>
                        </td>
                        <td className="py-3.5 px-4 whitespace-nowrap">
                          <span className="text-xs px-2.5 py-1 rounded-full bg-[#F3ECE2] text-[#5C4738] font-medium">
                            {apt.service}
                          </span>
                        </td>
                        <td className="py-3.5 px-4 whitespace-nowrap text-xs text-[#6B5D52]">
                          <p>{apt.channel}</p>
                          <p className="text-[11px] text-[#8B6B38]">{apt.paymentSource}</p>
                        </td>
                        <td className="py-3.5 px-4 whitespace-nowrap">
                          <select
                            value={apt.status}
                            onChange={(e) =>
                              handleUpdateAppointmentStatus(
                                apt.id,
                                e.target.value as AppointmentStatus
                              )
                            }
                            className="text-xs rounded-lg border border-[#D8CBB8] bg-[#FAF7F2] px-2 py-1 text-[#3A2C22]"
                          >
                            <option value="Confirmado">Confirmado</option>
                            <option value="Aguardando Pagamento">Aguardando Pagamento</option>
                            <option value="Concluído">Concluído</option>
                            <option value="Remarcado">Remarcado</option>
                          </select>
                        </td>
                        <td className="py-3.5 px-4 whitespace-nowrap text-right">
                          <button
                            type="button"
                            onClick={() => openConsultationRoom(apt)}
                            className="px-3 py-1.5 rounded-lg bg-[#3A2C22] hover:bg-[#524033] text-white text-xs font-medium inline-flex items-center gap-1.5 transition"
                          >
                            <Video className="w-3.5 h-3.5" /> Atender
                          </button>
                        </td>
                      </tr>
                    ))}
                    {filteredAppointments.length === 0 && (
                      <tr>
                        <td colSpan={6} className="py-8 text-center text-sm text-[#75675B]">
                          Nenhum agendamento encontrado para os filtros selecionados.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* ================================================================== */}
        {/* VIEW 3: SALA DE ATENDIMENTO ONLINE                                 */}
        {/* ================================================================== */}
        {activeNav === 'sala' && activeClient && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Left: Video Call & Controls */}
            <div className="lg:col-span-7 space-y-4">
              <div className="bg-[#2B211B] rounded-2xl overflow-hidden border border-[#47372C] shadow-md">
                {/* Top Room Status */}
                <div className="px-4 py-3 bg-[#221A15] flex flex-wrap items-center justify-between gap-2 text-xs text-[#E5D9C8]">
                  <div className="flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse" />
                    <span className="font-medium text-white">{activeClient.name}</span>
                    <span className="text-[#B8A898]">•</span>
                    <select
                      value={activeServiceInRoom}
                      onChange={(e) => setActiveServiceInRoom(e.target.value as ServiceType)}
                      className="bg-[#362921] border border-[#524033] rounded-md px-2 py-0.5 text-xs text-[#FAF7F2]"
                    >
                      <option value="Numerologia">Numerologia</option>
                      <option value="Tarot">Tarot</option>
                      <option value="Mesa Radiônica">Mesa Radiônica</option>
                      <option value="Combo Desbloqueio">Combo Desbloqueio</option>
                    </select>
                  </div>
                  <div className="flex items-center gap-2 font-mono">
                    <Clock className="w-3.5 h-3.5 text-[#C9A66B]" />
                    <span>{formatSeconds(sessionSeconds)}</span>
                    <button
                      type="button"
                      onClick={() => setTimerRunning((v) => !v)}
                      className="p-1 rounded bg-[#3A2C22] hover:bg-[#4F3D30]"
                      title={timerRunning ? 'Pausar cronômetro' : 'Iniciar cronômetro'}
                    >
                      {timerRunning ? <Pause className="w-3 h-3" /> : <Play className="w-3 h-3" />}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setTimerRunning(false);
                        setSessionSeconds(0);
                      }}
                      className="p-1 rounded bg-[#3A2C22] hover:bg-[#4F3D30]"
                      title="Zerar cronômetro"
                    >
                      <RotateCcw className="w-3 h-3" />
                    </button>
                  </div>
                </div>

                {/* Video Stage */}
                <div className="relative h-72 sm:h-80 flex flex-col items-center justify-center p-6 text-center bg-gradient-to-b from-[#332720] to-[#231B16]">
                  {sharingTable ? (
                    <div className="border border-[#C9A66B]/40 bg-[#FAF7F2]/10 rounded-2xl p-6 max-w-md w-full backdrop-blur-sm">
                      <Compass className="w-10 h-10 text-[#E8CFA4] mx-auto mb-2" />
                      <p className="text-sm font-medium text-[#FAF7F2]">
                        Compartilhando Mesa Interativa com {activeClient.name}
                      </p>
                      <p className="text-xs text-[#D5C3AA] mt-1">
                        O consulente visualiza em tempo real as cartas de Tarot, o Mapa Numerológico ou a Mesa Radiônica.
                      </p>
                      <div className="mt-4 flex justify-center gap-2">
                        <button
                          type="button"
                          onClick={() => setActiveNav('tarot')}
                          className="px-3 py-1.5 rounded-lg bg-[#A8844A] text-white text-xs font-medium"
                        >
                          Ir para Tarot
                        </button>
                        <button
                          type="button"
                          onClick={() => setActiveNav('mesa')}
                          className="px-3 py-1.5 rounded-lg bg-white/15 text-white text-xs font-medium"
                        >
                          Ir para Mesa Quântica
                        </button>
                      </div>
                    </div>
                  ) : (
                    <>
                      <div className="w-20 h-20 rounded-full border-2 border-[#C9A66B]/70 bg-[#433329] flex items-center justify-center text-2xl font-semibold text-[#F4EFE6]">
                        {activeClient.name
                          .split(' ')
                          .slice(0, 2)
                          .map((p) => p[0])
                          .join('')}
                      </div>
                      <p className="mt-3 text-base font-medium text-[#FAF7F2]">
                        {activeClient.name}
                      </p>
                      <p className="text-xs text-[#CBBBA8] mt-1">
                        Caminho de Vida {activeClientLifePath} • {activeClient.mainTheme}
                      </p>
                    </>
                  )}

                  {/* Self-view pip */}
                  <div className="absolute bottom-3 right-3 px-3 py-2 rounded-xl bg-[#1A130F]/85 border border-[#524033] text-[11px] text-[#E5D9C8] flex items-center gap-2">
                    <span className={`w-2 h-2 rounded-full ${camOn ? 'bg-emerald-400' : 'bg-rose-400'}`} />
                    <span>Nádia Freitas ({camOn ? 'Câmera ativa' : 'Câmera off'})</span>
                  </div>
                </div>

                {/* Controls Bar */}
                <div className="px-4 py-3 bg-[#221A15] flex flex-wrap items-center justify-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => setMicOn((v) => !v)}
                    className={`px-3.5 py-2 rounded-xl text-xs font-medium flex items-center gap-1.5 transition ${
                      micOn
                        ? 'bg-[#3A2C22] text-[#FAF7F2] hover:bg-[#4F3D30]'
                        : 'bg-rose-900/70 text-rose-100'
                    }`}
                  >
                    {micOn ? <Mic className="w-4 h-4" /> : <MicOff className="w-4 h-4" />}
                    {micOn ? 'Microfone' : 'Mudo'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setCamOn((v) => !v)}
                    className={`px-3.5 py-2 rounded-xl text-xs font-medium flex items-center gap-1.5 transition ${
                      camOn
                        ? 'bg-[#3A2C22] text-[#FAF7F2] hover:bg-[#4F3D30]'
                        : 'bg-rose-900/70 text-rose-100'
                    }`}
                  >
                    {camOn ? <Video className="w-4 h-4" /> : <VideoOff className="w-4 h-4" />}
                    {camOn ? 'Câmera' : 'Sem vídeo'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setSharingTable((v) => !v)}
                    className={`px-3.5 py-2 rounded-xl text-xs font-medium flex items-center gap-1.5 transition ${
                      sharingTable
                        ? 'bg-[#A8844A] text-white'
                        : 'bg-[#3A2C22] text-[#FAF7F2] hover:bg-[#4F3D30]'
                    }`}
                  >
                    <Share2 className="w-4 h-4" />
                    {sharingTable ? 'Parar Compartilhamento' : 'Compartilhar Mesa'}
                  </button>
                </div>
              </div>

              {/* Quick Client Reference */}
              <div className="bg-white rounded-2xl border border-[#E5D9C8] p-4 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="text-xs text-[#75675B]">
                    Nascimento: <strong className="text-[#3A2C22]">{formatDateBr(activeClient.birthDate)}</strong> • Caminho de Vida:{' '}
                    <strong className="text-[#8B6B38]">{activeClientLifePath}</strong>
                  </p>
                  <p className="text-xs text-[#6B5D52] mt-0.5">
                    Foco principal: {activeClient.mainTheme}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    handleLoadClientIntoNumerology(activeClient.id);
                    setActiveNav('numerologia');
                  }}
                  className="text-xs px-3 py-1.5 rounded-lg bg-[#F4EFE6] hover:bg-[#E5D9C8] text-[#3A2C22] font-medium"
                >
                  Abrir Mapa Completo
                </button>
              </div>
            </div>

            {/* Right: Integrated Consultation Tools */}
            <div className="lg:col-span-5 bg-white rounded-2xl border border-[#E5D9C8] p-5 flex flex-col justify-between">
              <div>
                <div className="flex gap-1.5 p-1 rounded-xl bg-[#F4EFE6] mb-4">
                  {(
                    [
                      ['prontuario', 'Prontuário'],
                      ['mini-tarot', 'Carta Rápida'],
                      ['mini-mesa', 'Checklist Mesa'],
                    ] as const
                  ).map(([key, label]) => (
                    <button
                      key={key}
                      type="button"
                      onClick={() => setRoomRightTab(key)}
                      className={`flex-1 py-1.5 rounded-lg text-xs font-medium transition ${
                        roomRightTab === key
                          ? 'bg-white text-[#3A2C22] shadow-sm'
                          : 'text-[#75675B] hover:text-[#3A2C22]'
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>

                {roomRightTab === 'prontuario' && (
                  <div className="space-y-3">
                    <label className="block text-xs font-medium text-[#5A4B40]">
                      Anotações da Sessão em Tempo Real
                    </label>
                    <textarea
                      rows={7}
                      value={roomNotes}
                      onChange={(e) => setRoomNotes(e.target.value)}
                      className="w-full rounded-xl border border-[#D8CBB8] bg-[#FAF7F2] p-3 text-sm text-[#3A2C22] focus:outline-none focus:border-[#A8844A]"
                      placeholder="Registre padrões identificados, orientações e próximos passos..."
                    />
                    <div className="text-xs text-[#75675B]">
                      Histórico recente ({activeClient.notes.length} registro(s)):
                      {activeClient.notes[0] && (
                        <div className="mt-1.5 p-2.5 rounded-xl bg-[#F4EFE6] border border-[#E5D9C8] text-[#4A3B30]">
                          <p className="font-medium">
                            {activeClient.notes[0].title} ({formatDateBr(activeClient.notes[0].date)})
                          </p>
                          <p className="mt-0.5 text-[11px]">{activeClient.notes[0].summary}</p>
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {roomRightTab === 'mini-tarot' && (
                  <div className="space-y-4 text-center py-2">
                    <p className="text-xs text-[#75675B]">
                      Puxe uma carta de conselho sem sair da videochamada.
                    </p>
                    <button
                      type="button"
                      onClick={handleDrawQuickRoomCard}
                      className="px-4 py-2 rounded-xl bg-[#A8844A] hover:bg-[#93723E] text-white text-xs font-medium inline-flex items-center gap-2 transition"
                    >
                      <Sparkles className="w-4 h-4" /> Sortear Carta de Conselho
                    </button>

                    {quickRoomCard && (
                      <div className="text-left p-4 rounded-2xl bg-[#FAF7F2] border border-[#D8CBB8] space-y-2">
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-semibold text-[#8B6B38]">
                            Arcano {quickRoomCard.card.numeral}
                          </span>
                          <span className="text-[11px] px-2 py-0.5 rounded-full bg-[#EFE7DA] text-[#5A4B40]">
                            {quickRoomCard.reversed ? 'Invertida' : 'Posição Normal'}
                          </span>
                        </div>
                        <h5 className="text-base font-semibold text-[#3A2C22]">
                          {quickRoomCard.card.name}
                        </h5>
                        <p className="text-xs text-[#5A4B40] leading-relaxed">
                          {quickRoomCard.reversed
                            ? quickRoomCard.card.reversed
                            : quickRoomCard.card.upright}
                        </p>
                        <p className="text-xs text-[#8B6B38] font-medium pt-1">
                          Orientação: {quickRoomCard.card.advice}
                        </p>
                      </div>
                    )}
                  </div>
                )}

                {roomRightTab === 'mini-mesa' && (
                  <div className="space-y-3">
                    <p className="text-xs text-[#75675B]">
                      Status atual da Mesa Radiônica para {activeClient.name}:
                    </p>
                    <div className="grid grid-cols-2 gap-2.5">
                      <div className="p-3 rounded-xl bg-[#FAF7F2] border border-[#E5D9C8]">
                        <span className="text-[11px] text-[#75675B]">Freq. Inicial</span>
                        <p className="text-lg font-semibold text-[#3A2C22]">{initialFreq}%</p>
                      </div>
                      <div className="p-3 rounded-xl bg-[#FAF7F2] border border-[#E5D9C8]">
                        <span className="text-[11px] text-[#75675B]">Freq. Atual</span>
                        <p className="text-lg font-semibold text-[#6E7363]">{currentFreq}%</p>
                      </div>
                    </div>
                    <p className="text-xs font-medium text-[#3A2C22]">
                      Ferramentas ativadas ({activatedSteps.length}):
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {activatedSteps.length > 0 ? (
                        activatedSteps.map((s) => (
                          <span
                            key={s.toolId}
                            className="text-[11px] px-2.5 py-1 rounded-full bg-[#F3ECE2] text-[#3A2C22]"
                          >
                            {s.name}
                          </span>
                        ))
                      ) : (
                        <span className="text-xs text-[#75675B]">
                          Nenhuma ferramenta ativada ainda.
                        </span>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={() => setActiveNav('mesa')}
                      className="w-full py-2 rounded-xl border border-[#D8CBB8] text-xs font-medium text-[#3A2C22] hover:bg-[#F4EFE6]"
                    >
                      Abrir Mesa Radiônica Interativa
                    </button>
                  </div>
                )}
              </div>

              {/* Room Actions */}
              <div className="mt-5 pt-4 border-t border-[#EFE7DA] flex flex-col sm:flex-row gap-2">
                <button
                  type="button"
                  onClick={handleFinishRoomSession}
                  className="flex-1 py-2.5 px-3 rounded-xl bg-[#3A2C22] hover:bg-[#524033] text-white text-xs font-medium flex items-center justify-center gap-1.5 transition"
                >
                  <Save className="w-3.5 h-3.5" /> Salvar no Prontuário
                </button>
                <button
                  type="button"
                  onClick={handleCopyRoomSummary}
                  className="py-2.5 px-3 rounded-xl bg-[#F4EFE6] hover:bg-[#E5D9C8] text-[#3A2C22] text-xs font-medium flex items-center justify-center gap-1.5 transition"
                >
                  <Copy className="w-3.5 h-3.5" /> Copiar WhatsApp
                </button>
              </div>
            </div>
          </div>
        )}

        {/* ================================================================== */}
        {/* VIEW 4: MESA DE TAROT INTERATIVA                                   */}
        {/* ================================================================== */}
        {activeNav === 'tarot' && (
          <div className="space-y-6">
            {/* Tarot Controls */}
            <div className="bg-white rounded-2xl border border-[#E5D9C8] p-5 space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                {(Object.keys(SPREAD_CONFIGS) as SpreadType[]).map((key) => {
                  const cfg = SPREAD_CONFIGS[key];
                  const active = spreadType === key;
                  return (
                    <button
                      key={key}
                      type="button"
                      onClick={() => {
                        setSpreadType(key);
                        setDrawnCards([]);
                      }}
                      className={`text-left p-3.5 rounded-xl border transition ${
                        active
                          ? 'bg-[#3A2C22] text-[#FAF7F2] border-[#3A2C22]'
                          : 'bg-[#FAF7F2] text-[#3A2C22] border-[#E5D9C8] hover:border-[#A8844A]'
                      }`}
                    >
                      <p className="text-sm font-semibold">{cfg.label}</p>
                      <p
                        className={`text-xs mt-0.5 ${
                          active ? 'text-[#DFD3C3]' : 'text-[#75675B]'
                        }`}
                      >
                        {cfg.subtitle}
                      </p>
                    </button>
                  );
                })}
              </div>

              <div className="flex flex-col lg:flex-row gap-3 items-stretch lg:items-center justify-between">
                <input
                  type="text"
                  value={tarotQuestion}
                  onChange={(e) => setTarotQuestion(e.target.value)}
                  placeholder="Intenção ou pergunta do consulente..."
                  className="flex-1 rounded-xl border border-[#D8CBB8] bg-[#FAF7F2] px-3.5 py-2 text-sm text-[#3A2C22] focus:outline-none focus:border-[#A8844A]"
                />
                <div className="flex flex-wrap items-center gap-2">
                  <label className="inline-flex items-center gap-2 text-xs text-[#5A4B40] px-3 py-2 rounded-xl bg-[#F4EFE6] cursor-pointer">
                    <input
                      type="checkbox"
                      checked={allowReversed}
                      onChange={(e) => setAllowReversed(e.target.checked)}
                      className="accent-[#A8844A]"
                    />
                    Permitir Invertidas
                  </label>
                  <button
                    type="button"
                    onClick={handleShuffleDeck}
                    className="px-3.5 py-2 rounded-xl border border-[#D8CBB8] bg-white hover:bg-[#F4EFE6] text-xs font-medium flex items-center gap-1.5"
                  >
                    <Shuffle className={`w-3.5 h-3.5 ${isShuffling ? 'animate-spin' : ''}`} />
                    Embaralhar
                  </button>
                  <button
                    type="button"
                    onClick={handleAutoDrawSpread}
                    className="px-3.5 py-2 rounded-xl bg-[#A8844A] hover:bg-[#93723E] text-white text-xs font-medium flex items-center gap-1.5"
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    Sortear Tiragem
                  </button>
                </div>
              </div>
            </div>

            {/* Interactive Deck Fan (Choose Cards Manually) */}
            <div className="bg-[#F4EFE6] rounded-2xl border border-[#E5D9C8] p-4">
              <div className="flex items-center justify-between mb-3">
                <p className="text-xs font-medium text-[#5A4B40]">
                  Escolha intuitivamente {SPREAD_CONFIGS[spreadType].positions.length} carta(s) nos 22 Arcanos Maiores ({drawnCards.length}/{SPREAD_CONFIGS[spreadType].positions.length} selecionadas):
                </p>
                {drawnCards.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setDrawnCards([])}
                    className="text-xs text-[#8B6B38] hover:underline"
                  >
                    Limpar mesa
                  </button>
                )}
              </div>
              <div className="flex flex-wrap gap-1.5 justify-center">
                {deckOrder.map((card, idx) => {
                  const isPicked = drawnCards.some((d) => d.card.id === card.id);
                  return (
                    <button
                      key={card.id}
                      type="button"
                      disabled={isPicked}
                      onClick={() => handleSelectCardFromFan(card)}
                      className={`w-10 h-14 sm:w-11 sm:h-16 rounded-lg border flex flex-col items-center justify-center transition-all ${
                        isPicked
                          ? 'bg-[#E5D9C8]/50 border-[#D8CBB8] opacity-40 cursor-not-allowed'
                          : 'bg-[#3A2C22] border-[#C9A66B]/70 text-[#E8CFA4] hover:-translate-y-1.5 hover:shadow-md cursor-pointer'
                      }`}
                      title={isPicked ? 'Carta já sorteada' : `Escolher carta #${idx + 1}`}
                    >
                      <Sparkles className="w-3.5 h-3.5 opacity-80" />
                      <span className="text-[9px] mt-1 opacity-70">{idx + 1}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Drawn Cards Display */}
            {drawnCards.length > 0 ? (
              <div className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-4">
                  {drawnCards.map((item) => (
                    <div
                      key={item.card.id}
                      className="bg-white rounded-2xl border border-[#D8CBB8] p-4 flex flex-col justify-between shadow-sm"
                    >
                      <div>
                        <div className="flex items-center justify-between gap-1 mb-2">
                          <span className="text-[11px] font-semibold uppercase tracking-wider text-[#8B6B38]">
                            {item.positionLabel}
                          </span>
                          <button
                            type="button"
                            onClick={() => handleToggleRevealCard(item.card.id)}
                            className="p-1 rounded hover:bg-[#F4EFE6] text-[#75675B]"
                            title="Virar/ocultar carta"
                          >
                            <Eye className="w-3.5 h-3.5" />
                          </button>
                        </div>

                        {item.isRevealed ? (
                          <>
                            <div
                              className={`rounded-xl bg-[#FAF7F2] border border-[#E5D9C8] p-3 text-center mb-3 ${
                                item.isReversed ? 'border-amber-300 bg-amber-50/40' : ''
                              }`}
                            >
                              <p className="text-xs text-[#8B6B38] font-medium">
                                {item.card.numeral}
                              </p>
                              <h5 className="text-sm font-semibold text-[#3A2C22] mt-0.5">
                                {item.card.name}
                              </h5>
                              <p className="text-[11px] text-[#75675B] mt-0.5">
                                {item.card.archetype}
                                {item.isReversed ? ' • Invertida' : ''}
                              </p>
                            </div>
                            <div className="flex flex-wrap gap-1 mb-2.5">
                              {item.card.keywords.map((kw) => (
                                <span
                                  key={kw}
                                  className="text-[10px] px-2 py-0.5 rounded-full bg-[#F4EFE6] text-[#5A4B40]"
                                >
                                  {kw}
                                </span>
                              ))}
                            </div>
                            <p className="text-xs text-[#4A3B30] leading-relaxed">
                              {item.isReversed ? item.card.reversed : item.card.upright}
                            </p>
                          </>
                        ) : (
                          <div className="h-44 rounded-xl bg-[#3A2C22] text-[#E8CFA4] flex flex-col items-center justify-center p-4 text-center">
                            <Sparkles className="w-6 h-6 mb-2" />
                            <p className="text-xs">Carta oculta</p>
                            <p className="text-[10px] opacity-75 mt-1">
                              Clique no ícone acima para revelar
                            </p>
                          </div>
                        )}
                      </div>

                      {item.isRevealed && (
                        <p className="mt-3 pt-2.5 border-t border-[#EFE7DA] text-[11px] text-[#8B6B38] font-medium">
                          Conselho: {item.card.advice}
                        </p>
                      )}
                    </div>
                  ))}
                </div>

                {/* Synthesis & Save */}
                <div className="bg-white rounded-2xl border border-[#E5D9C8] p-5 space-y-3">
                  <label className="block text-xs font-medium text-[#5A4B40]">
                    Síntese Terapêutica da Leitura (para {activeClient?.name})
                  </label>
                  <textarea
                    rows={3}
                    value={tarotSynthesis}
                    onChange={(e) => setTarotSynthesis(e.target.value)}
                    placeholder="Escreva a orientação final para o consulente..."
                    className="w-full rounded-xl border border-[#D8CBB8] bg-[#FAF7F2] p-3 text-sm text-[#3A2C22] focus:outline-none focus:border-[#A8844A]"
                  />
                  <div className="flex flex-wrap gap-2 justify-end">
                    <button
                      type="button"
                      onClick={handleCopyTarotReading}
                      className="px-4 py-2 rounded-xl bg-[#F4EFE6] hover:bg-[#E5D9C8] text-[#3A2C22] text-xs font-medium inline-flex items-center gap-1.5"
                    >
                      <Copy className="w-3.5 h-3.5" /> Copiar Leitura
                    </button>
                    <button
                      type="button"
                      onClick={handleSaveTarotToClient}
                      className="px-4 py-2 rounded-xl bg-[#3A2C22] hover:bg-[#524033] text-white text-xs font-medium inline-flex items-center gap-1.5"
                    >
                      <Save className="w-3.5 h-3.5" /> Salvar no Prontuário
                    </button>
                  </div>
                </div>
              </div>
            ) : (
              <div className="bg-white rounded-2xl border border-dashed border-[#D8CBB8] p-10 text-center">
                <Sparkles className="w-8 h-8 text-[#C9A66B] mx-auto mb-2" />
                <p className="text-sm font-medium text-[#3A2C22]">
                  Mesa pronta para a tiragem
                </p>
                <p className="text-xs text-[#75675B] mt-1">
                  Clique nas cartas acima ou use “Sortear Tiragem” para revelar os Arcanos Maiores.
                </p>
              </div>
            )}
          </div>
        )}

        {/* ================================================================== */}
        {/* VIEW 5: ESTÚDIO DE NUMEROLOGIA                                     */}
        {/* ================================================================== */}
        {activeNav === 'numerologia' && (
          <div className="space-y-6">
            {/* Inputs */}
            <div className="bg-white rounded-2xl border border-[#E5D9C8] p-5">
              <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-end">
                <div className="md:col-span-5">
                  <label className="block text-xs font-medium text-[#5A4B40] mb-1">
                    Nome Completo de Nascimento
                  </label>
                  <input
                    type="text"
                    value={numName}
                    onChange={(e) => setNumName(e.target.value)}
                    className="w-full rounded-xl border border-[#D8CBB8] bg-[#FAF7F2] px-3.5 py-2 text-sm text-[#3A2C22]"
                  />
                </div>
                <div className="md:col-span-3">
                  <label className="block text-xs font-medium text-[#5A4B40] mb-1">
                    Data de Nascimento
                  </label>
                  <input
                    type="date"
                    value={numBirthDate}
                    onChange={(e) => setNumBirthDate(e.target.value)}
                    className="w-full rounded-xl border border-[#D8CBB8] bg-[#FAF7F2] px-3 py-2 text-sm text-[#3A2C22]"
                  />
                </div>
                <div className="md:col-span-2">
                  <label className="block text-xs font-medium text-[#5A4B40] mb-1">
                    Ano Alvo
                  </label>
                  <select
                    value={numTargetYear}
                    onChange={(e) => setNumTargetYear(Number(e.target.value))}
                    className="w-full rounded-xl border border-[#D8CBB8] bg-[#FAF7F2] px-3 py-2 text-sm text-[#3A2C22]"
                  >
                    <option value={2026}>2026</option>
                    <option value={2027}>2027</option>
                    <option value={2028}>2028</option>
                  </select>
                </div>
                <div className="md:col-span-2">
                  <label className="block text-xs font-medium text-[#5A4B40] mb-1">
                    Mês Alvo
                  </label>
                  <select
                    value={numTargetMonth}
                    onChange={(e) => setNumTargetMonth(Number(e.target.value))}
                    className="w-full rounded-xl border border-[#D8CBB8] bg-[#FAF7F2] px-3 py-2 text-sm text-[#3A2C22]"
                  >
                    {Array.from({ length: 12 }, (_, i) => i + 1).map((m) => (
                      <option key={m} value={m}>
                        Mês {m}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="mt-4 flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-[#EFE7DA]">
                <div className="flex flex-wrap items-center gap-1.5 text-xs text-[#75675B]">
                  <span>Carregar consulente:</span>
                  {clients.map((c) => (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => handleLoadClientIntoNumerology(c.id)}
                      className="px-2.5 py-1 rounded-full bg-[#F4EFE6] hover:bg-[#E5D9C8] text-[#3A2C22] transition"
                    >
                      {c.name.split(' ')[0]}
                    </button>
                  ))}
                </div>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={handleCopyNumerology}
                    className="px-3 py-1.5 rounded-xl bg-[#F4EFE6] hover:bg-[#E5D9C8] text-xs font-medium text-[#3A2C22] inline-flex items-center gap-1.5"
                  >
                    <Copy className="w-3.5 h-3.5" /> Copiar Mapa
                  </button>
                  <button
                    type="button"
                    onClick={handleSaveNumerologyToClient}
                    className="px-3 py-1.5 rounded-xl bg-[#3A2C22] hover:bg-[#524033] text-xs font-medium text-white inline-flex items-center gap-1.5"
                  >
                    <Save className="w-3.5 h-3.5" /> Salvar no Prontuário
                  </button>
                </div>
              </div>
            </div>

            {/* Core Numbers Grid */}
            <div className="grid grid-cols-2 lg:grid-cols-6 gap-3">
              {[
                { label: 'Caminho de Vida', value: numerologyResult.lifePath, accent: true },
                { label: 'Expressão', value: numerologyResult.expression },
                { label: 'Motivação (Alma)', value: numerologyResult.soulUrge },
                { label: 'Impressão', value: numerologyResult.personality },
                { label: `Ano Pessoal ${numTargetYear}`, value: numerologyResult.personalYear },
                { label: `Mês Pessoal (${numTargetMonth})`, value: numerologyResult.personalMonth },
              ].map((item) => (
                <div
                  key={item.label}
                  className={`rounded-2xl p-4 border text-center ${
                    item.accent
                      ? 'bg-[#3A2C22] text-[#FAF7F2] border-[#3A2C22]'
                      : 'bg-white text-[#3A2C22] border-[#E5D9C8]'
                  }`}
                >
                  <p
                    className={`text-[11px] font-medium ${
                      item.accent ? 'text-[#D8C19C]' : 'text-[#75675B]'
                    }`}
                  >
                    {item.label}
                  </p>
                  <p className="text-3xl font-semibold mt-1.5">{item.value || '—'}</p>
                </div>
              ))}
            </div>

            {/* Interpretation + Radar */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              <div className="lg:col-span-7 space-y-4">
                <div className="bg-white rounded-2xl border border-[#E5D9C8] p-5 space-y-4">
                  <div>
                    <span className="text-[11px] uppercase tracking-wider text-[#8B6B38] font-semibold">
                      Essência • Caminho de Vida {numerologyResult.lifePath}
                    </span>
                    <h4 className="text-base font-semibold text-[#3A2C22] mt-0.5">
                      {NUMBER_MEANINGS[numerologyResult.lifePath]?.title ?? 'Vibração Pessoal'}
                    </h4>
                    <p className="text-sm text-[#5A4B40] mt-1 leading-relaxed">
                      {NUMBER_MEANINGS[numerologyResult.lifePath]?.summary}
                    </p>
                    <div className="mt-3 p-3 rounded-xl bg-[#FAF7F2] border border-[#E5D9C8] text-xs text-[#6B5D52]">
                      <strong className="text-[#3A2C22]">Padrão repetitivo / Sombra a observar:</strong>{' '}
                      {NUMBER_MEANINGS[numerologyResult.lifePath]?.shadow}
                    </div>
                  </div>

                  <div className="pt-3 border-t border-[#EFE7DA]">
                    <span className="text-[11px] uppercase tracking-wider text-[#6E7363] font-semibold">
                      Ciclo Temporal • Ano Pessoal {numerologyResult.personalYear} ({numTargetYear})
                    </span>
                    <h4 className="text-sm font-semibold text-[#3A2C22] mt-0.5">
                      {NUMBER_MEANINGS[numerologyResult.personalYear]?.title}
                    </h4>
                    <p className="text-xs text-[#5A4B40] mt-1 leading-relaxed">
                      {NUMBER_MEANINGS[numerologyResult.personalYear]?.summary} No Mês Pessoal{' '}
                      <strong>{numerologyResult.personalMonth}</strong>, o foco recai sobre{' '}
                      <strong>
                        {NUMBER_MEANINGS[numerologyResult.personalMonth]?.title.toLowerCase()}
                      </strong>
                      .
                    </p>
                  </div>

                  <div className="pt-3 border-t border-[#EFE7DA]">
                    <span className="text-[11px] uppercase tracking-wider text-[#8B6B38] font-semibold">
                      Lições Cármicas (Números Ausentes no Nome)
                    </span>
                    <div className="flex flex-wrap gap-2 mt-2">
                      {numerologyResult.karmicLessons.length > 0 ? (
                        numerologyResult.karmicLessons.map((n) => (
                          <span
                            key={n}
                            className="text-xs px-3 py-1 rounded-full bg-[#F3ECE2] text-[#3A2C22] border border-[#E5D9C8]"
                          >
                            Nº {n} — {NUMBER_MEANINGS[n]?.title}
                          </span>
                        ))
                      ) : (
                        <span className="text-xs text-[#6E7363]">
                          Todas as vibrações de 1 a 9 estão presentes no nome.
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              <div className="lg:col-span-5 bg-white rounded-2xl border border-[#E5D9C8] p-5">
                <h4 className="text-sm font-semibold text-[#3A2C22]">
                  Frequência Vibracional no Nome (1 a 9)
                </h4>
                <p className="text-xs text-[#75675B] mb-3">
                  Distribuição pitagórica das letras de “{numName || 'Consulente'}”
                </p>
                <div className="h-64 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <RadarChart data={numerologyResult.distribution}>
                      <PolarGrid stroke="#E5D9C8" />
                      <PolarAngleAxis dataKey="number" tick={{ fill: '#5A4B40', fontSize: 11 }} />
                      <PolarRadiusAxis tick={{ fill: '#8A8175', fontSize: 10 }} />
                      <Radar
                        name="Ocorrências"
                        dataKey="count"
                        stroke="#A8844A"
                        fill="#C9A66B"
                        fillOpacity={0.45}
                      />
                      <Tooltip />
                    </RadarChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ================================================================== */}
        {/* VIEW 6: MESA RADIÔNICA / QUÂNTICA INTERATIVA                       */}
        {/* ================================================================== */}
        {activeNav === 'mesa' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Interactive Mandala & Pendulum */}
            <div className="lg:col-span-7 bg-white rounded-2xl border border-[#E5D9C8] p-5 space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h4 className="text-base font-semibold text-[#3A2C22]">
                    Mesa Radiônica & Quântica Interativa
                  </h4>
                  <p className="text-xs text-[#75675B]">
                    Ative as ferramentas abaixo e meça o campo vibracional com o pêndulo para{' '}
                    <strong className="text-[#3A2C22]">{activeClient?.name}</strong>
                  </p>
                </div>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => handleMeasurePendulum('initial')}
                    className="px-3 py-1.5 rounded-xl bg-[#F4EFE6] hover:bg-[#E5D9C8] text-xs font-medium text-[#3A2C22]"
                  >
                    Aferir Inicial
                  </button>
                  <button
                    type="button"
                    onClick={() => handleMeasurePendulum('final')}
                    className="px-3 py-1.5 rounded-xl bg-[#A8844A] hover:bg-[#93723E] text-xs font-medium text-white"
                  >
                    Aferir Final
                  </button>
                </div>
              </div>

              {/* Sacred Geometry SVG + Frequency Gauge */}
              <div className="rounded-2xl bg-[#FAF7F2] border border-[#E5D9C8] p-5 flex flex-col sm:flex-row items-center justify-around gap-6">
                <div className="relative w-44 h-44 flex items-center justify-center">
                  <svg viewBox="0 0 200 200" className="w-full h-full">
                    <circle cx="100" cy="100" r="92" fill="none" stroke="#D8CBB8" strokeWidth="1.5" />
                    <circle
                      cx="100"
                      cy="100"
                      r="72"
                      fill="none"
                      stroke="#C9A66B"
                      strokeWidth="1.2"
                      strokeDasharray="4 4"
                    />
                    <polygon
                      points="100,24 166,138 34,138"
                      fill="none"
                      stroke="#A8844A"
                      strokeWidth="1.2"
                      opacity="0.7"
                    />
                    <polygon
                      points="100,176 166,62 34,62"
                      fill="none"
                      stroke="#6E7363"
                      strokeWidth="1.2"
                      opacity="0.7"
                    />
                    <circle
                      cx="100"
                      cy="100"
                      r="26"
                      fill="#3A2C22"
                      className={pendulumSwinging ? 'animate-pulse' : ''}
                    />
                    <text
                      x="100"
                      y="105"
                      textAnchor="middle"
                      fill="#FAF7F2"
                      fontSize="16"
                      fontWeight="600"
                    >
                      {currentFreq}%
                    </text>
                  </svg>
                </div>

                <div className="space-y-3 flex-1 max-w-xs w-full">
                  <div>
                    <div className="flex justify-between text-xs mb-1">
                      <span className="text-[#75675B]">Frequência Inicial</span>
                      <span className="font-semibold text-[#3A2C22]">{initialFreq}%</span>
                    </div>
                    <div className="h-2 rounded-full bg-[#E5D9C8] overflow-hidden">
                      <div
                        className="h-full bg-[#8A8175] rounded-full transition-all"
                        style={{ width: `${initialFreq}%` }}
                      />
                    </div>
                  </div>
                  <div>
                    <div className="flex justify-between text-xs mb-1">
                      <span className="text-[#75675B]">Frequência Harmonizada</span>
                      <span className="font-semibold text-[#6E7363]">{currentFreq}%</span>
                    </div>
                    <div className="h-2 rounded-full bg-[#E5D9C8] overflow-hidden">
                      <div
                        className="h-full bg-[#6E7363] rounded-full transition-all duration-500"
                        style={{ width: `${currentFreq}%` }}
                      />
                    </div>
                  </div>
                  <p className="text-[11px] text-[#75675B]">
                    {pendulumSwinging
                      ? 'Pêndulo em movimento de aferição...'
                      : `${activatedSteps.length} ferramenta(s) quântica(s) ativa(s) na mesa.`}
                  </p>
                </div>
              </div>

              {/* Clickable Radionic Tools Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {RADIONIC_TOOLS.map((tool) => {
                  const isActive = activatedSteps.some((s) => s.toolId === tool.id);
                  return (
                    <button
                      key={tool.id}
                      type="button"
                      onClick={() => handleActivateRadionicTool(tool)}
                      className={`text-left p-3.5 rounded-xl border transition flex items-start gap-3 ${
                        isActive
                          ? 'bg-[#3A2C22] text-[#FAF7F2] border-[#3A2C22] shadow-sm'
                          : 'bg-[#FAF7F2] text-[#3A2C22] border-[#E5D9C8] hover:border-[#A8844A]'
                      }`}
                    >
                      <div
                        className={`w-9 h-9 rounded-full flex items-center justify-center shrink-0 ${
                          isActive ? 'bg-[#A8844A] text-white' : 'bg-white border border-[#E5D9C8] text-[#8B6B38]'
                        }`}
                      >
                        {renderRadionicIcon(tool.iconKey, 'w-4 h-4')}
                      </div>
                      <div className="min-w-0">
                        <div className="flex items-center justify-between gap-2">
                          <p className="text-sm font-medium truncate">{tool.name}</p>
                          {isActive && <Check className="w-4 h-4 text-[#E8CFA4] shrink-0" />}
                        </div>
                        <p
                          className={`text-[11px] mt-0.5 ${
                            isActive ? 'text-[#DFD3C3]' : 'text-[#75675B]'
                          }`}
                        >
                          {tool.category}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Right: Cycle 2027 Protocol & Manifestation */}
            <div className="lg:col-span-5 bg-white rounded-2xl border border-[#E5D9C8] p-5 flex flex-col justify-between space-y-4">
              <div className="space-y-4">
                <div>
                  <label className="block text-xs font-medium text-[#5A4B40] mb-1">
                    Quais energias o consulente não quer levar para 2027?
                  </label>
                  <textarea
                    rows={3}
                    value={releaseEnergies}
                    onChange={(e) => setReleaseEnergies(e.target.value)}
                    className="w-full rounded-xl border border-[#D8CBB8] bg-[#FAF7F2] p-3 text-xs text-[#3A2C22]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#5A4B40] mb-1">
                    Técnica de Manifestação • Intenção de Alinhamento
                  </label>
                  <textarea
                    rows={3}
                    value={manifestationIntent}
                    onChange={(e) => setManifestationIntent(e.target.value)}
                    className="w-full rounded-xl border border-[#D8CBB8] bg-[#FAF7F2] p-3 text-xs text-[#3A2C22]"
                  />
                </div>

                <div>
                  <p className="text-xs font-medium text-[#3A2C22] mb-2">
                    Log de Decretos Ativados ({activatedSteps.length})
                  </p>
                  <div className="space-y-2 max-h-52 overflow-y-auto pr-1">
                    {activatedSteps.length > 0 ? (
                      activatedSteps.map((step) => (
                        <div
                          key={step.toolId}
                          className="p-2.5 rounded-xl bg-[#FAF7F2] border border-[#E5D9C8] text-xs"
                        >
                          <div className="flex items-center justify-between">
                            <span className="font-semibold text-[#3A2C22]">{step.name}</span>
                            <span className="text-[10px] text-[#75675B]">{step.activatedAt}</span>
                          </div>
                          <p className="text-[11px] text-[#6B5D52] mt-1">{step.decree}</p>
                        </div>
                      ))
                    ) : (
                      <p className="text-xs text-[#75675B] italic">
                        Clique nas ferramentas da mesa ao lado para registrar decretos na sessão.
                      </p>
                    )}
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={handleSaveRadionicToClient}
                className="w-full py-2.5 px-4 rounded-xl bg-[#3A2C22] hover:bg-[#524033] text-white text-xs font-medium flex items-center justify-center gap-2 transition"
              >
                <Save className="w-4 h-4" /> Salvar Protocolo na Ficha de {activeClient?.name.split(' ')[0]}
              </button>
            </div>
          </div>
        )}

        {/* ================================================================== */}
        {/* VIEW 7: CONSULENTES, EVENTOS & FEEDBACKS                           */}
        {/* ================================================================== */}
        {activeNav === 'consulentes' && (
          <div className="space-y-5">
            {/* Sub-tabs */}
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="inline-flex p-1 rounded-xl bg-[#EFE7DA] border border-[#E5D9C8]">
                {(
                  [
                    ['consulentes', `Consulentes (${clients.length})`],
                    ['eventos', `Eventos (${events.length})`],
                    ['feedbacks', `Feedbacks (${feedbacks.length})`],
                  ] as const
                ).map(([key, label]) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setCrmSubTab(key)}
                    className={`px-3.5 py-1.5 rounded-lg text-xs font-medium transition ${
                      crmSubTab === key
                        ? 'bg-[#3A2C22] text-white'
                        : 'text-[#5A4B40] hover:text-[#3A2C22]'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>

              {crmSubTab === 'consulentes' && (
                <button
                  type="button"
                  onClick={() => setNewClientModalOpen(true)}
                  className="px-3.5 py-2 rounded-xl bg-[#A8844A] hover:bg-[#93723E] text-white text-xs font-medium inline-flex items-center gap-1.5"
                >
                  <Plus className="w-3.5 h-3.5" /> Novo Consulente
                </button>
              )}
            </div>

            {/* Sub-tab: Consulentes */}
            {crmSubTab === 'consulentes' && (
              <div className="space-y-4">
                <div className="relative max-w-md">
                  <Search className="w-4 h-4 text-[#75675B] absolute left-3.5 top-2.5" />
                  <input
                    type="text"
                    value={clientSearch}
                    onChange={(e) => setClientSearch(e.target.value)}
                    placeholder="Buscar por nome, tema ou telefone..."
                    className="w-full pl-10 pr-4 py-2 rounded-xl border border-[#D8CBB8] bg-white text-sm text-[#3A2C22]"
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {filteredClients.map((client) => {
                    const lp = calculateNumerology(client.name, client.birthDate, 2026, 11).lifePath;
                    return (
                      <div
                        key={client.id}
                        className="bg-white rounded-2xl border border-[#E5D9C8] p-5 space-y-3"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <h4 className="text-base font-semibold text-[#3A2C22]">
                              {client.name}
                            </h4>
                            <p className="text-xs text-[#75675B]">
                              Nasc.: {formatDateBr(client.birthDate)} • {client.phone}
                            </p>
                          </div>
                          <span className="text-xs px-2.5 py-1 rounded-full bg-[#F3ECE2] text-[#8B6B38] font-semibold">
                            Caminho {lp}
                          </span>
                        </div>
                        <p className="text-xs text-[#5A4B40]">{client.mainTheme}</p>

                        <div className="pt-2 border-t border-[#EFE7DA] space-y-1.5">
                          <p className="text-[11px] font-medium text-[#75675B]">
                            Prontuário ({client.notes.length} registro(s)):
                          </p>
                          {client.notes.length > 0 ? (
                            client.notes.slice(0, 2).map((n) => (
                              <div
                                key={n.id}
                                className="p-2.5 rounded-xl bg-[#FAF7F2] border border-[#EFE7DA] text-xs"
                              >
                                <p className="font-medium text-[#3A2C22]">
                                  {n.title} • {formatDateBr(n.date)}
                                </p>
                                <p className="text-[11px] text-[#6B5D52] mt-0.5">{n.summary}</p>
                              </div>
                            ))
                          ) : (
                            <p className="text-xs text-[#8A8175] italic">
                              Sem atendimentos registrados ainda.
                            </p>
                          )}
                        </div>

                        <div className="flex flex-wrap gap-2 pt-2">
                          <button
                            type="button"
                            onClick={() => {
                              handleLoadClientIntoNumerology(client.id);
                              setActiveNav('numerologia');
                            }}
                            className="text-xs px-3 py-1.5 rounded-lg bg-[#F4EFE6] hover:bg-[#E5D9C8] text-[#3A2C22] font-medium"
                          >
                            Ver Mapa
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setActiveClientId(client.id);
                              setActiveNav('sala');
                            }}
                            className="text-xs px-3 py-1.5 rounded-lg bg-[#3A2C22] hover:bg-[#524033] text-white font-medium"
                          >
                            Iniciar Atendimento
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Sub-tab: Eventos */}
            {crmSubTab === 'eventos' && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {events.map((ev) => {
                  const pct = Math.round((ev.enrolled / ev.capacity) * 100);
                  return (
                    <div
                      key={ev.id}
                      className="bg-white rounded-2xl border border-[#E5D9C8] p-5 flex flex-col justify-between space-y-4"
                    >
                      <div>
                        <span className="text-[11px] px-2.5 py-0.5 rounded-full bg-[#EEF1EC] text-[#4E5A47] font-medium">
                          {ev.status}
                        </span>
                        <h4 className="text-base font-semibold text-[#3A2C22] mt-2">
                          {ev.title}
                        </h4>
                        <p className="text-xs text-[#8B6B38] mt-1">
                          {ev.date} • {ev.format}
                        </p>
                        <p className="text-xs text-[#6B5D52] mt-2 leading-relaxed">
                          {ev.description}
                        </p>
                      </div>
                      <div className="space-y-2">
                        <div className="flex justify-between text-xs text-[#5A4B40]">
                          <span>Vagas preenchidas</span>
                          <span className="font-semibold">
                            {ev.enrolled}/{ev.capacity} ({pct}%)
                          </span>
                        </div>
                        <div className="h-2 rounded-full bg-[#EFE7DA] overflow-hidden">
                          <div
                            className="h-full bg-[#A8844A] rounded-full"
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                        <div className="flex gap-2 pt-2">
                          <button
                            type="button"
                            onClick={() => handleIncrementEventEnrollment(ev.id)}
                            className="flex-1 py-2 rounded-xl bg-[#3A2C22] hover:bg-[#524033] text-white text-xs font-medium"
                          >
                            + Registrar Inscrito
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              copyTextSafely('https://pay.kiwify.com.br/9OUR08V');
                              showToast('Link Kiwify de inscrição copiado.');
                            }}
                            className="px-3 py-2 rounded-xl bg-[#F4EFE6] hover:bg-[#E5D9C8] text-[#3A2C22] text-xs font-medium inline-flex items-center gap-1"
                          >
                            <ExternalLink className="w-3.5 h-3.5" /> Link Kiwify
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {/* Sub-tab: Feedbacks */}
            {crmSubTab === 'feedbacks' && (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                <div className="lg:col-span-7 space-y-3">
                  {feedbacks.map((fb) => (
                    <div
                      key={fb.id}
                      className="bg-white rounded-2xl border border-[#E5D9C8] p-4 space-y-2"
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-semibold text-[#3A2C22]">
                            {fb.clientName}
                          </span>
                          <span className="text-[11px] px-2 py-0.5 rounded-full bg-[#F3ECE2] text-[#5C4738]">
                            {fb.service}
                          </span>
                        </div>
                        <div className="flex items-center gap-0.5 text-[#C9A66B]">
                          {Array.from({ length: fb.rating }).map((_, idx) => (
                            <Star key={idx} className="w-3.5 h-3.5 fill-current" />
                          ))}
                        </div>
                      </div>
                      <p className="text-sm text-[#5A4B40] italic">“{fb.quote}”</p>
                      <p className="text-[11px] text-[#8A8175]">{formatDateBr(fb.date)}</p>
                    </div>
                  ))}
                </div>

                <form
                  onSubmit={handleAddFeedback}
                  className="lg:col-span-5 bg-white rounded-2xl border border-[#E5D9C8] p-5 space-y-3 h-fit"
                >
                  <h4 className="text-sm font-semibold text-[#3A2C22]">
                    Registrar Novo Depoimento (WhatsApp / Direct)
                  </h4>
                  <div>
                    <label className="block text-xs text-[#5A4B40] mb-1">Nome / Iniciais</label>
                    <input
                      type="text"
                      required
                      value={newFeedbackForm.clientName}
                      onChange={(e) =>
                        setNewFeedbackForm((p) => ({ ...p, clientName: e.target.value }))
                      }
                      placeholder="Ex.: Fernanda L."
                      className="w-full rounded-xl border border-[#D8CBB8] bg-[#FAF7F2] px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-[#5A4B40] mb-1">Serviço</label>
                    <select
                      value={newFeedbackForm.service}
                      onChange={(e) =>
                        setNewFeedbackForm((p) => ({
                          ...p,
                          service: e.target.value as ServiceType,
                        }))
                      }
                      className="w-full rounded-xl border border-[#D8CBB8] bg-[#FAF7F2] px-3 py-2 text-sm"
                    >
                      <option value="Numerologia">Numerologia</option>
                      <option value="Tarot">Tarot</option>
                      <option value="Mesa Radiônica">Mesa Radiônica</option>
                      <option value="Combo Desbloqueio">Combo Desbloqueio</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs text-[#5A4B40] mb-1">Depoimento</label>
                    <textarea
                      rows={3}
                      required
                      value={newFeedbackForm.quote}
                      onChange={(e) =>
                        setNewFeedbackForm((p) => ({ ...p, quote: e.target.value }))
                      }
                      placeholder="Cole o feedback recebido da cliente..."
                      className="w-full rounded-xl border border-[#D8CBB8] bg-[#FAF7F2] p-3 text-sm"
                    />
                  </div>
                  <button
                    type="submit"
                    className="w-full py-2.5 rounded-xl bg-[#3A2C22] hover:bg-[#524033] text-white text-xs font-medium"
                  >
                    Adicionar aos Feedbacks
                  </button>
                </form>
              </div>
            )}
          </div>
        )}
      </main>

      {/* ================================================================== */}
      {/* MODAL: NOVO AGENDAMENTO                                            */}
      {/* ================================================================== */}
      {newAptModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-[#E5D9C8] max-w-md w-full p-6 shadow-xl">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-base font-semibold text-[#3A2C22]">Novo Agendamento Online</h3>
              <button
                type="button"
                onClick={() => setNewAptModalOpen(false)}
                className="p-1 rounded-lg hover:bg-[#F4EFE6]"
              >
                <XCircle className="w-5 h-5 text-[#75675B]" />
              </button>
            </div>
            <form onSubmit={handleCreateAppointment} className="space-y-3">
              <div>
                <label className="block text-xs text-[#5A4B40] mb-1">Consulente</label>
                <select
                  value={aptForm.clientId}
                  onChange={(e) => setAptForm((p) => ({ ...p, clientId: e.target.value }))}
                  className="w-full rounded-xl border border-[#D8CBB8] bg-[#FAF7F2] px-3 py-2 text-sm"
                >
                  {clients.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs text-[#5A4B40] mb-1">Serviço</label>
                  <select
                    value={aptForm.service}
                    onChange={(e) =>
                      setAptForm((p) => ({ ...p, service: e.target.value as ServiceType }))
                    }
                    className="w-full rounded-xl border border-[#D8CBB8] bg-[#FAF7F2] px-3 py-2 text-sm"
                  >
                    <option value="Numerologia">Numerologia</option>
                    <option value="Tarot">Tarot</option>
                    <option value="Mesa Radiônica">Mesa Radiônica</option>
                    <option value="Combo Desbloqueio">Combo Desbloqueio</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs text-[#5A4B40] mb-1">Pagamento</label>
                  <select
                    value={aptForm.paymentSource}
                    onChange={(e) =>
                      setAptForm((p) => ({
                        ...p,
                        paymentSource: e.target.value as 'Kiwify' | 'Pix Direto',
                      }))
                    }
                    className="w-full rounded-xl border border-[#D8CBB8] bg-[#FAF7F2] px-3 py-2 text-sm"
                  >
                    <option value="Kiwify">Kiwify</option>
                    <option value="Pix Direto">Pix Direto</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs text-[#5A4B40] mb-1">Data</label>
                  <input
                    type="date"
                    required
                    value={aptForm.date}
                    onChange={(e) => setAptForm((p) => ({ ...p, date: e.target.value }))}
                    className="w-full rounded-xl border border-[#D8CBB8] bg-[#FAF7F2] px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs text-[#5A4B40] mb-1">Horário</label>
                  <input
                    type="time"
                    required
                    value={aptForm.time}
                    onChange={(e) => setAptForm((p) => ({ ...p, time: e.target.value }))}
                    className="w-full rounded-xl border border-[#D8CBB8] bg-[#FAF7F2] px-3 py-2 text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs text-[#5A4B40] mb-1">Foco / Observação</label>
                <textarea
                  rows={2}
                  value={aptForm.focusNote}
                  onChange={(e) => setAptForm((p) => ({ ...p, focusNote: e.target.value }))}
                  placeholder="Ex.: Mapa numerológico + previsão de ciclos 2027"
                  className="w-full rounded-xl border border-[#D8CBB8] bg-[#FAF7F2] p-2.5 text-sm"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setNewAptModalOpen(false)}
                  className="px-4 py-2 rounded-xl bg-[#F4EFE6] text-xs font-medium text-[#3A2C22]"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-[#3A2C22] hover:bg-[#524033] text-xs font-medium text-white"
                >
                  Confirmar Agendamento
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ================================================================== */}
      {/* MODAL: NOVO CONSULENTE                                             */}
      {/* ================================================================== */}
      {newClientModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-[#E5D9C8] max-w-md w-full p-6 shadow-xl">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-base font-semibold text-[#3A2C22]">Cadastrar Consulente</h3>
              <button
                type="button"
                onClick={() => setNewClientModalOpen(false)}
                className="p-1 rounded-lg hover:bg-[#F4EFE6]"
              >
                <XCircle className="w-5 h-5 text-[#75675B]" />
              </button>
            </div>
            <form onSubmit={handleCreateClient} className="space-y-3">
              <div>
                <label className="block text-xs text-[#5A4B40] mb-1">
                  Nome Completo de Nascimento
                </label>
                <input
                  type="text"
                  required
                  value={newClientForm.name}
                  onChange={(e) => setNewClientForm((p) => ({ ...p, name: e.target.value }))}
                  placeholder="Ex.: Ana Paula Oliveira"
                  className="w-full rounded-xl border border-[#D8CBB8] bg-[#FAF7F2] px-3 py-2 text-sm"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs text-[#5A4B40] mb-1">Data de Nascimento</label>
                  <input
                    type="date"
                    required
                    value={newClientForm.birthDate}
                    onChange={(e) =>
                      setNewClientForm((p) => ({ ...p, birthDate: e.target.value }))
                    }
                    className="w-full rounded-xl border border-[#D8CBB8] bg-[#FAF7F2] px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs text-[#5A4B40] mb-1">WhatsApp</label>
                  <input
                    type="text"
                    value={newClientForm.phone}
                    onChange={(e) => setNewClientForm((p) => ({ ...p, phone: e.target.value }))}
                    placeholder="(11) 99999-9999"
                    className="w-full rounded-xl border border-[#D8CBB8] bg-[#FAF7F2] px-3 py-2 text-sm"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs text-[#5A4B40] mb-1">Tema Principal / Queixa</label>
                <input
                  type="text"
                  value={newClientForm.mainTheme}
                  onChange={(e) =>
                    setNewClientForm((p) => ({ ...p, mainTheme: e.target.value }))
                  }
                  placeholder="Ex.: Desbloqueio de padrões e planejamento 2027"
                  className="w-full rounded-xl border border-[#D8CBB8] bg-[#FAF7F2] px-3 py-2 text-sm"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setNewClientModalOpen(false)}
                  className="px-4 py-2 rounded-xl bg-[#F4EFE6] text-xs font-medium text-[#3A2C22]"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-[#3A2C22] hover:bg-[#524033] text-xs font-medium text-white"
                >
                  Salvar Consulente
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
