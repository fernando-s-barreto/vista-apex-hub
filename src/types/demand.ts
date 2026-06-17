export type Priority = "Baixa" | "Média" | "Alta" | "Crítica";
export type Impact = "Individual" | "Equipe" | "Departamento" | "Empresa inteira";
export type Urgency = "Baixa" | "Média" | "Alta" | "Imediata";
export type DemandStatus =
  | "Aberto"
  | "Em andamento"
  | "Aguardando"
  | "Concluído"
  | "Cancelado";

export type CommentKind = "Público" | "Interno" | "Nota";

export interface Comment {
  id: string;
  author: string;
  initials: string;
  kind: CommentKind;
  body: string;
  createdAt: string; // ISO
}

export interface Attachment {
  id: string;
  name: string;
  size: number; // bytes
  uploadedAt: string;
  uploadedBy: string;
}

export interface HistoryEntry {
  id: string;
  at: string;
  by: string;
  action: string;
  detail?: string;
}

export interface Notification {
  id: string;
  kind:
    | "Chamado criado"
    | "Chamado atribuído"
    | "Novo comentário"
    | "Alteração de status"
    | "Prazo próximo do vencimento"
    | "SLA vencido"
    | "Chamado concluído"
    | "Transferência";
  title: string;
  description: string;
  meta?: string;
  demandId?: string;
  createdAt: string;
  read: boolean;
}

export interface Rating {
  overall: number; // 1..5
  responseTime: number; // 1..5
  quality: number; // 1..5
  comment?: string;
  ratedAt: string;
  ratedBy: string;
}

export interface Demand {
  id: string; // internal nanoid
  protocol: string; // DM-2025-NNNNNNN
  title: string;
  description: string;
  sector: string;
  category: string;
  subcategory: string;
  type: string;
  priority: Priority;
  impact: Impact;
  urgency: Urgency;
  criticality: Priority; // computed
  status: DemandStatus;
  requester: { name: string; email: string; role: string; initials: string };
  assignee?: { name: string; initials: string; role: string };
  createdAt: string;
  updatedAt: string;
  slaTotalHours: number; // by priority
  customFields?: Record<string, string>;
  attachments: Attachment[];
  comments: Comment[];
  history: HistoryEntry[];
  rating?: Rating;
}
