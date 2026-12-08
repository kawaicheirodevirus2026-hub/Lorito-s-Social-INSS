export type AppPage =
  | 'home'
  | 'verificador'
  | 'beneficios'
  | 'beneficio-detalhe'
  | 'assistente'
  | 'documentos'
  | 'negativa'
  | 'inspecao-url'
  | 'parceiros'
  | 'painel'
  | 'admin'
  | 'privacidade';

export type ThemePalette =
  | 'classic'
  | 'candy'
  | 'tron'
  | 'mint-sky'
  | 'peach-lavender';

export type FontScale = 'normal' | 'large' | 'xlarge';

export type BenefitCategory =
  | 'bpc'
  | 'incapacidade'
  | 'aposentadoria'
  | 'familia'
  | 'inclusao';

export interface BenefitChecklistItem {
  id: string;
  label: string;
  required: boolean;
  hint: string;
}

export interface BenefitGuide {
  slug: string;
  title: string;
  shortTitle: string;
  category: BenefitCategory;
  categoryLabel: string;
  summary: string;
  whatIsIt: string;
  whoCanApply: string[];
  legalRequirements: string[];
  howToApply: string[];
  howToTrack: string[];
  whenDenied: string[];
  periciaGuidance?: string;
  officialLinks: { label: string; url: string }[];
  checklist: BenefitChecklistItem[];
}

export interface EligibilityAnswers {
  situation: string;
  ageBracket: string;
  workStatus: string;
  hasClt: string;
  hasInssContribution: string;
  isAwayFromWork: string;
  hasDisabilityOrImpairment: string;
  dailyDifficulties: string;
  householdIncome: string;
  householdSize: string;
  hasCadUnico: string;
  priorRequest: string;
  priorDenial: string;
  extraContext: string;
}

export interface SuggestedBenefitResult {
  slug: string;
  nome: string;
  nivelCompatibilidade: string;
  justificativaSimples: string;
  oQueVerificar: string;
  proximosPassos: string[];
}

export interface EligibilityAnalysisResult {
  resumoAcolhedor: string;
  advertenciaIndependencia: string;
  possiveisBeneficios: SuggestedBenefitResult[];
  documentosPrioritarios: string[];
  orientacaoPericiaOuCadUnico: string;
}

export interface DenialAnalysisInput {
  benefitType: string;
  denialDate: string;
  denialReason: string;
  receivedRequirement: string;
  hasDenialLetter: boolean;
  additionalContext: string;
}

export interface DenialAnalysisResult {
  explicacaoMotivo: string;
  oQuePodeEstarFaltando: string[];
  caminhosOficiais: { titulo: string; descricao: string }[];
  documentosParaSeparar: string[];
  avisoTransparencia: string;
}

export interface ChatMessage {
  role: 'user' | 'model';
  text: string;
}

export interface UserProfileRecord {
  uid: string;
  displayName: string;
  email: string;
  accountStatus: 'active' | 'restricted';
  lgpdConsent: boolean;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface SavedConsultation {
  id: string;
  userId: string;
  situation: string;
  ageBracket: string;
  workStatus: string;
  hasInssContribution: string;
  hasDisabilityOrImpairment: string;
  householdIncome: string;
  hasCadUnico: string;
  aiSummary: string;
  suggestedSlugs: string[];
  createdAt?: { seconds: number } | null;
}

export interface SavedChecklist {
  id: string;
  userId: string;
  benefitSlug: string;
  benefitTitle: string;
  completedIds: string[];
  notes: string;
  updatedAt?: { seconds: number } | null;
}

export interface PersonalMilestone {
  id: string;
  userId: string;
  title: string;
  targetDate: string;
  category: 'pericia' | 'protocolo' | 'documento' | 'recurso' | 'cras';
  status: 'pendente' | 'em_andamento' | 'concluido';
  notes: string;
  createdAt?: { seconds: number } | null;
}

export interface SavedChatSession {
  id: string;
  userId: string;
  title: string;
  preview: string;
  messages: ChatMessage[];
  updatedAt?: { seconds: number } | null;
}

export interface SavedDenialAnalysis {
  id: string;
  userId: string;
  benefitType: string;
  denialDate: string;
  denialReason: string;
  hasDenialLetter: boolean;
  aiGuidance: string;
  createdAt?: { seconds: number } | null;
}

export interface CmsBenefitOverride {
  id: string;
  slug: string;
  title: string;
  summary: string;
  statusNote: string;
  officialUrl: string;
  updatedBy: string;
}

export interface CmsFaqItem {
  id: string;
  question: string;
  answer: string;
  category: string;
  published: boolean;
}

export interface CmsNoticeItem {
  id: string;
  title: string;
  body: string;
  severity: 'info' | 'alerta' | 'importante';
  published: boolean;
}

export interface AnalyticsEventRecord {
  id: string;
  eventType:
    | 'verificador_concluido'
    | 'assistente_mensagem'
    | 'beneficio_visualizado'
    | 'checklist_atualizado'
    | 'negativa_analisada';
  targetSlug: string;
  createdAt?: { seconds: number } | null;
}
