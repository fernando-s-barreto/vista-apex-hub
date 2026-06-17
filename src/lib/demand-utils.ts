import type {
  Priority,
  Impact,
  Urgency,
  Demand,
  DemandStatus,
} from "@/types/demand";

export const PRIORITIES: Priority[] = ["Baixa", "Média", "Alta", "Crítica"];
export const IMPACTS: Impact[] = ["Individual", "Equipe", "Departamento", "Empresa inteira"];
export const URGENCIES: Urgency[] = ["Baixa", "Média", "Alta", "Imediata"];
export const STATUSES: DemandStatus[] = [
  "Aberto",
  "Em andamento",
  "Aguardando",
  "Concluído",
  "Cancelado",
];

export const SECTORS = [
  "Tecnologia da Informação",
  "Recursos Humanos",
  "Departamento Pessoal",
  "Marketing",
  "Compras",
  "Financeiro",
  "Administrativo",
];

export const CATEGORIES: Record<string, string[]> = {
  "Tecnologia da Informação": [
    "Acesso",
    "Equipamentos",
    "Sistemas",
    "Impressoras",
    "Telefonia",
  ],
  "Recursos Humanos": ["Férias", "Benefícios", "Documentos"],
  "Departamento Pessoal": ["Holerite", "Atestado", "Alteração cadastral"],
  Marketing: ["Vídeo", "Arte", "Campanha", "Comunicação"],
  Compras: ["Solicitação de compra", "Cotação", "Equipamentos"],
  Financeiro: ["Reembolso", "Pagamentos", "Aprovações"],
  Administrativo: ["Documentos", "Processos"],
};

export const TYPES_BY_CAT: Record<string, string[]> = {
  Acesso: ["Novo acesso", "Bloqueio", "Reset de senha"],
  Equipamentos: ["Notebook", "Monitor", "Periféricos"],
  Sistemas: ["Erro", "Dúvida", "Melhoria"],
  Impressoras: ["Instalação", "Manutenção"],
  Telefonia: ["Ramal", "Celular corporativo"],
  Vídeo: ["Institucional", "Treinamento", "Promocional"],
  Arte: ["Banner", "Post", "Material impresso"],
  "Solicitação de compra": ["Material", "Serviço"],
  Cotação: ["Padrão", "Urgente"],
  Férias: ["Solicitar período", "Alterar período"],
  Holerite: ["Segunda via"],
  Atestado: ["Envio"],
  Reembolso: ["Despesa de viagem", "Material"],
  Pagamentos: ["Boleto", "Transferência"],
};

const SCORE: Record<Priority, number> = { Baixa: 1, Média: 2, Alta: 3, Crítica: 4 };
const IMP_SCORE: Record<Impact, number> = {
  Individual: 1,
  Equipe: 2,
  Departamento: 3,
  "Empresa inteira": 4,
};
const URG_SCORE: Record<Urgency, number> = {
  Baixa: 1,
  Média: 2,
  Alta: 3,
  Imediata: 4,
};

export function computeCriticality(impact: Impact, urgency: Urgency): Priority {
  const s = IMP_SCORE[impact] + URG_SCORE[urgency];
  if (s <= 3) return "Baixa";
  if (s <= 5) return "Média";
  if (s <= 6) return "Alta";
  return "Crítica";
}

export function slaHoursFor(priority: Priority): number {
  return { Baixa: 72, Média: 48, Alta: 24, Crítica: 4 }[priority];
}

export function generateProtocol(seq: number): string {
  return `DM-${new Date().getFullYear()}-${String(seq).padStart(7, "0")}`;
}

export function priorityTone(p: Priority) {
  return {
    Baixa: { bg: "bg-success/10", text: "text-success", dot: "var(--success)" },
    Média: { bg: "bg-warning/15", text: "text-warning", dot: "var(--warning)" },
    Alta: { bg: "bg-[#fb923c]/15", text: "text-[#c2410c]", dot: "#fb923c" },
    Crítica: { bg: "bg-brand/10", text: "text-brand", dot: "var(--brand)" },
  }[p];
}

export function statusTone(s: DemandStatus) {
  return {
    Aberto: { bg: "bg-info/10", text: "text-info", dot: "var(--info)" },
    "Em andamento": { bg: "bg-warning/15", text: "text-warning", dot: "var(--warning)" },
    Aguardando: {
      bg: "bg-[color:color-mix(in_oklab,#a78bfa_18%,transparent)]",
      text: "text-[#7c3aed]",
      dot: "#a78bfa",
    },
    Concluído: { bg: "bg-success/10", text: "text-success", dot: "var(--success)" },
    Cancelado: { bg: "bg-brand/10", text: "text-brand", dot: "var(--brand)" },
  }[s];
}

export function elapsedHuman(fromISO: string): string {
  const ms = Date.now() - new Date(fromISO).getTime();
  const m = Math.max(0, Math.floor(ms / 60000));
  const d = Math.floor(m / 1440);
  const h = Math.floor((m % 1440) / 60);
  const mm = m % 60;
  if (d > 0) return `${d}d ${h}h ${mm}m`;
  if (h > 0) return `${h}h ${mm}m`;
  return `${mm}m`;
}

export function slaInfo(d: Demand) {
  const start = new Date(d.createdAt).getTime();
  const totalMs = d.slaTotalHours * 3600 * 1000;
  const consumedMs = Date.now() - start;
  const pct = Math.min(100, Math.max(0, (consumedMs / totalMs) * 100));
  const remainingMs = Math.max(0, totalMs - consumedMs);
  const remH = Math.floor(remainingMs / 3600000);
  const remM = Math.floor((remainingMs % 3600000) / 60000);
  const breached = consumedMs > totalMs && d.status !== "Concluído" && d.status !== "Cancelado";
  const atRisk = pct >= 75 && !breached;
  const color = breached ? "var(--brand)" : atRisk ? "var(--warning)" : "var(--success)";
  return {
    pct,
    remaining: breached ? "Vencido" : `${remH}h ${remM}m`,
    breached,
    atRisk,
    color,
  };
}

export function formatBytes(b: number) {
  if (b < 1024) return `${b} B`;
  if (b < 1024 * 1024) return `${(b / 1024).toFixed(1)} KB`;
  return `${(b / 1024 / 1024).toFixed(1)} MB`;
}

export function formatDateTime(iso: string) {
  return new Date(iso).toLocaleString("pt-BR", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function initialsOf(name: string) {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((n) => n[0]!.toUpperCase())
    .join("");
}

export function tipsFor(category: string): string[] {
  const map: Record<string, string[]> = {
    Vídeo: [
      "Informe referências visuais ou exemplos de estilo desejado.",
      "Descreva o objetivo e o público-alvo do vídeo.",
      "Indique a data limite de entrega.",
    ],
    Arte: ["Anexe a identidade visual e o briefing.", "Informe os canais de publicação."],
    Equipamentos: [
      "Informe modelo, especificações e justificativa.",
      "Inclua centro de custo se aplicável.",
    ],
    Acesso: [
      "Informe o sistema, o tipo de acesso e o motivo.",
      "Inclua gestor responsável pela aprovação.",
    ],
    Sistemas: [
      "Descreva a mensagem de erro exata, se houver.",
      "Informe o passo a passo para reproduzir o problema.",
    ],
    Férias: ["Informe data início e fim.", "Inclua gestor responsável pela aprovação."],
    Holerite: ["Informe a competência (mês/ano) desejada."],
  };
  return (
    map[category] || [
      "Seja claro e objetivo na descrição.",
      "Informe o máximo de detalhes possível.",
      "Anexe arquivos relevantes quando aplicável.",
    ]
  );
}
