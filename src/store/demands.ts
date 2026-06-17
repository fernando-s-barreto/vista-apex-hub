import { create } from "zustand";
import { persist } from "zustand/middleware";
import type {
  Demand,
  DemandStatus,
  Notification,
  Comment,
  Attachment,
  Priority,
  Impact,
  Urgency,
  Rating,
} from "@/types/demand";
import {
  computeCriticality,
  generateProtocol,
  initialsOf,
  slaHoursFor,
} from "@/lib/demand-utils";

const uid = () => Math.random().toString(36).slice(2, 10);

interface CurrentUser {
  name: string;
  initials: string;
  email: string;
  role: string;
}

interface CreateInput {
  title: string;
  sector: string;
  category: string;
  subcategory: string;
  type: string;
  priority: Priority;
  description: string;
  impact: Impact;
  urgency: Urgency;
  attachments: Attachment[];
  customFields?: Record<string, string>;
}

interface Store {
  currentUser: CurrentUser;
  protocolSeq: number;
  demands: Demand[];
  notifications: Notification[];

  createDemand: (input: CreateInput) => Demand;
  updateStatus: (id: string, status: DemandStatus, reason?: string) => void;
  assignToMe: (id: string) => void;
  transferTo: (id: string, name: string, reason: string) => void;
  addComment: (id: string, body: string, kind: Comment["kind"]) => void;
  addAttachment: (id: string, file: Attachment) => void;
  removeAttachment: (id: string, attId: string) => void;
  markRead: (notifId: string, read?: boolean) => void;
  markAllRead: () => void;
  deleteNotification: (notifId: string) => void;
  rateDemand: (id: string, rating: Omit<Rating, "ratedAt" | "ratedBy">) => void;
}

const me: CurrentUser = {
  name: "Fernando Barreto",
  initials: "FB",
  email: "fernando.barreto@empresa.com",
  role: "Administrador",
};

function pushHistory(d: Demand, action: string, by: string, detail?: string) {
  d.history.unshift({ id: uid(), at: new Date().toISOString(), action, by, detail });
  d.updatedAt = new Date().toISOString();
}

function notify(set: any, n: Omit<Notification, "id" | "createdAt" | "read">) {
  set((s: Store) => ({
    notifications: [
      {
        id: uid(),
        createdAt: new Date().toISOString(),
        read: false,
        ...n,
      },
      ...s.notifications,
    ],
  }));
}

// Seed
function seed(): { demands: Demand[]; notifications: Notification[]; seq: number } {
  let seq = 12575;
  const now = Date.now();
  const mk = (
    minsAgo: number,
    title: string,
    sector: string,
    category: string,
    sub: string,
    pri: Priority,
    status: DemandStatus,
    requester: string,
    assignee?: string
  ): Demand => {
    seq++;
    const createdAt = new Date(now - minsAgo * 60000).toISOString();
    const id = uid();
    return {
      id,
      protocol: generateProtocol(seq),
      title,
      description: `Demanda registrada via plataforma. Categoria ${category} - ${sub}.`,
      sector,
      category,
      subcategory: sub,
      type: sub,
      priority: pri,
      impact: pri === "Crítica" ? "Empresa inteira" : pri === "Alta" ? "Departamento" : "Equipe",
      urgency: pri === "Crítica" ? "Imediata" : pri === "Alta" ? "Alta" : "Média",
      criticality: pri,
      status,
      requester: {
        name: requester,
        email: requester.toLowerCase().replace(/ /g, ".") + "@empresa.com",
        role: "Colaborador",
        initials: initialsOf(requester),
      },
      assignee: assignee
        ? { name: assignee, initials: initialsOf(assignee), role: "Analista" }
        : undefined,
      createdAt,
      updatedAt: createdAt,
      slaTotalHours: slaHoursFor(pri),
      attachments: [],
      comments: [],
      history: [
        {
          id: uid(),
          at: createdAt,
          by: requester,
          action: "Chamado criado",
          detail: "Solicitação registrada na plataforma.",
        },
      ],
    };
  };

  const demands: Demand[] = [
    mk(35, "Erro ao acessar o sistema financeiro", "Tecnologia da Informação", "Sistemas", "Erro", "Alta", "Aberto", "João Santos"),
    mk(70, "Solicitação de novo usuário SAP", "Tecnologia da Informação", "Acesso", "Novo acesso", "Média", "Aberto", "Maria Silva"),
    mk(120, "Falha ao enviar e-mails corporativos", "Tecnologia da Informação", "Sistemas", "Erro", "Crítica", "Aberto", "Pedro Oliveira"),
    mk(180, "Edição de vídeo institucional Q3", "Marketing", "Vídeo", "Institucional", "Média", "Em andamento", "Lucas Almeida", "Carla Mendes"),
    mk(240, "Configuração de impressora setor RH", "Tecnologia da Informação", "Impressoras", "Instalação", "Baixa", "Em andamento", "Ana Paula", "Carlos Lima"),
    mk(300, "Ajuste no relatório gerencial DRE", "Financeiro", "Aprovações", "Análise", "Média", "Em andamento", "Fernanda Lima", "Roberto Dias"),
    mk(360, "Criação de arte para campanha Black Friday", "Marketing", "Arte", "Banner", "Alta", "Aguardando", "Lucas Almeida", "Carla Mendes"),
    mk(1500, "Liberação de acesso ao Power BI", "Tecnologia da Informação", "Acesso", "Novo acesso", "Média", "Aguardando", "Maria Silva", "Carlos Lima"),
    mk(2880, "Atualização de antivírus corporativo", "Tecnologia da Informação", "Sistemas", "Melhoria", "Baixa", "Concluído", "TI - Operações", "Carlos Lima"),
    mk(3600, "Revisão de contrato com fornecedor", "Administrativo", "Documentos", "Revisão", "Média", "Concluído", "Fernanda Lima", "Roberto Dias"),
    mk(4400, "Cadastro de fornecedor — Microsoft", "Compras", "Solicitação de compra", "Material", "Baixa", "Concluído", "João Santos", "Patricia Souza"),
    mk(7200, "Solicitação duplicada — Notebook", "Tecnologia da Informação", "Equipamentos", "Notebook", "Baixa", "Cancelado", "João Santos"),
    mk(60, "Erro ao abrir o ERP pela manhã", "Tecnologia da Informação", "Sistemas", "Erro", "Alta", "Em andamento", "Fernando Barreto", "Carlos Lima"),
    mk(220, "Solicitação de notebook Dell para novo colaborador", "Compras", "Equipamentos", "Notebook", "Média", "Aguardando", "Fernando Barreto", "Patricia Souza"),
    mk(1440, "Liberação de acesso ao Power BI corporativo", "Tecnologia da Informação", "Acesso", "Novo acesso", "Média", "Aberto", "Fernando Barreto"),
    mk(5760, "Criação de vídeo institucional", "Marketing", "Vídeo", "Institucional", "Alta", "Concluído", "Fernando Barreto", "Carla Mendes"),
  ];

  const notifications: Notification[] = [
    {
      id: uid(),
      kind: "Chamado criado",
      title: "Chamado criado",
      description: `O chamado ${demands[0].protocol} foi criado com sucesso.`,
      meta: `Protocolo: ${demands[0].protocol}`,
      demandId: demands[0].id,
      createdAt: new Date(now - 35 * 60000).toISOString(),
      read: false,
    },
    {
      id: uid(),
      kind: "Chamado atribuído",
      title: "Chamado atribuído",
      description: `O chamado ${demands[3].protocol} foi atribuído para Carla Mendes.`,
      demandId: demands[3].id,
      createdAt: new Date(now - 175 * 60000).toISOString(),
      read: false,
    },
    {
      id: uid(),
      kind: "Prazo próximo do vencimento",
      title: "Prazo próximo do vencimento",
      description: `O chamado ${demands[2].protocol} está próximo do vencimento.`,
      demandId: demands[2].id,
      createdAt: new Date(now - 200 * 60000).toISOString(),
      read: false,
    },
    {
      id: uid(),
      kind: "Chamado concluído",
      title: "Chamado concluído",
      description: `O chamado ${demands[8].protocol} foi concluído com sucesso.`,
      demandId: demands[8].id,
      createdAt: new Date(now - 2870 * 60000).toISOString(),
      read: true,
    },
  ];

  return { demands, notifications, seq };
}

const seeded = seed();

export const useStore = create<Store>()(
  persist(
    (set, get) => ({
      currentUser: me,
      protocolSeq: seeded.seq,
      demands: seeded.demands,
      notifications: seeded.notifications,

      createDemand: (input) => {
        const seq = get().protocolSeq + 1;
        const protocol = generateProtocol(seq);
        const id = uid();
        const now = new Date().toISOString();
        const criticality = computeCriticality(input.impact, input.urgency);
        const u = get().currentUser;
        const demand: Demand = {
          id,
          protocol,
          title: input.title,
          description: input.description,
          sector: input.sector,
          category: input.category,
          subcategory: input.subcategory,
          type: input.type,
          priority: input.priority,
          impact: input.impact,
          urgency: input.urgency,
          criticality,
          status: "Aberto",
          requester: {
            name: u.name,
            email: u.email,
            role: u.role,
            initials: u.initials,
          },
          createdAt: now,
          updatedAt: now,
          slaTotalHours: slaHoursFor(input.priority),
          customFields: input.customFields,
          attachments: input.attachments,
          comments: [],
          history: [
            {
              id: uid(),
              at: now,
              by: u.name,
              action: "Chamado criado",
              detail: `Categoria: ${input.category} - ${input.subcategory}`,
            },
          ],
        };
        set((s) => ({
          demands: [demand, ...s.demands],
          protocolSeq: seq,
        }));
        notify(set, {
          kind: "Chamado criado",
          title: "Chamado criado",
          description: `Seu chamado ${protocol} foi criado com sucesso.`,
          meta: `Protocolo: ${protocol}`,
          demandId: id,
        });
        return demand;
      },

      updateStatus: (id, status, reason) => {
        const u = get().currentUser;
        set((s) => ({
          demands: s.demands.map((d) => {
            if (d.id !== id) return d;
            const nd = { ...d, status };
            pushHistory(nd, `Status alterado para "${status}"`, u.name, reason);
            return nd;
          }),
        }));
        const d = get().demands.find((x) => x.id === id);
        if (d) {
          notify(set, {
            kind: "Alteração de status",
            title: "Alteração de status",
            description: `${d.protocol} foi alterado para "${status}".`,
            demandId: id,
          });
        }
      },

      assignToMe: (id) => {
        const u = get().currentUser;
        set((s) => ({
          demands: s.demands.map((d) => {
            if (d.id !== id) return d;
            const nd = {
              ...d,
              assignee: { name: u.name, initials: u.initials, role: u.role },
              status: d.status === "Aberto" ? ("Em andamento" as const) : d.status,
            };
            pushHistory(nd, "Chamado assumido", u.name);
            return nd;
          }),
        }));
        notify(set, {
          kind: "Chamado atribuído",
          title: "Chamado atribuído",
          description: `Você assumiu o chamado.`,
          demandId: id,
        });
      },

      transferTo: (id, name, reason) => {
        const u = get().currentUser;
        set((s) => ({
          demands: s.demands.map((d) => {
            if (d.id !== id) return d;
            const nd = {
              ...d,
              assignee: { name, initials: initialsOf(name), role: "Analista" },
            };
            pushHistory(nd, `Chamado transferido para ${name}`, u.name, reason);
            return nd;
          }),
        }));
        notify(set, {
          kind: "Transferência",
          title: "Transferência de chamado",
          description: `Chamado transferido para ${name}.`,
          meta: reason,
          demandId: id,
        });
      },

      addComment: (id, body, kind) => {
        const u = get().currentUser;
        const c: Comment = {
          id: uid(),
          author: u.name,
          initials: u.initials,
          kind,
          body,
          createdAt: new Date().toISOString(),
        };
        set((s) => ({
          demands: s.demands.map((d) => {
            if (d.id !== id) return d;
            const nd = { ...d, comments: [c, ...d.comments] };
            pushHistory(nd, `Comentário adicionado (${kind})`, u.name);
            return nd;
          }),
        }));
        notify(set, {
          kind: "Novo comentário",
          title: "Novo comentário",
          description: `${u.name} comentou no chamado.`,
          demandId: id,
        });
      },

      addAttachment: (id, file) => {
        const u = get().currentUser;
        set((s) => ({
          demands: s.demands.map((d) => {
            if (d.id !== id) return d;
            const nd = { ...d, attachments: [...d.attachments, file] };
            pushHistory(nd, `Anexo enviado: ${file.name}`, u.name);
            return nd;
          }),
        }));
      },

      removeAttachment: (id, attId) => {
        const u = get().currentUser;
        set((s) => ({
          demands: s.demands.map((d) => {
            if (d.id !== id) return d;
            const removed = d.attachments.find((a) => a.id === attId);
            const nd = { ...d, attachments: d.attachments.filter((a) => a.id !== attId) };
            if (removed) pushHistory(nd, `Anexo removido: ${removed.name}`, u.name);
            return nd;
          }),
        }));
      },

      markRead: (notifId, read = true) =>
        set((s) => ({
          notifications: s.notifications.map((n) =>
            n.id === notifId ? { ...n, read } : n
          ),
        })),

      markAllRead: () =>
        set((s) => ({
          notifications: s.notifications.map((n) => ({ ...n, read: true })),
        })),

      deleteNotification: (notifId) =>
        set((s) => ({
          notifications: s.notifications.filter((n) => n.id !== notifId),
        })),

      rateDemand: (id, rating) => {
        const u = get().currentUser;
        const full: Rating = {
          ...rating,
          ratedAt: new Date().toISOString(),
          ratedBy: u.name,
        };
        set((s) => ({
          demands: s.demands.map((d) => {
            if (d.id !== id) return d;
            const nd = { ...d, rating: full };
            pushHistory(
              nd,
              "Avaliação registrada",
              u.name,
              `Geral: ${rating.overall}★ · Tempo: ${rating.responseTime}★ · Qualidade: ${rating.quality}★`
            );
            return nd;
          }),
        }));
        notify(set, {
          kind: "Chamado concluído",
          title: "Avaliação registrada",
          description: `Avaliação enviada com nota geral ${rating.overall}★.`,
          demandId: id,
        });
      },
    }),
    {
      name: "itu-demand-store-v2",
    }
  )
);

export function useDemand(id: string | undefined) {
  return useStore((s) => s.demands.find((d) => d.id === id || d.protocol === id));
}

export function useUnreadCount() {
  return useStore((s) => s.notifications.filter((n) => !n.read).length);
}
