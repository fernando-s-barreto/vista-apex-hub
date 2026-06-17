import { create } from "zustand";
import { persist } from "zustand/middleware";
import type {
  AdminUser,
  AdminSector,
  AdminCategory,
  AdminSla,
  AdminActivity,
  AdminSettings,
  RoleName,
  UserStatus,
} from "@/types/admin";

const uid = () => Math.random().toString(36).slice(2, 10);
const initials = (name: string) =>
  name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((n) => n[0]!.toUpperCase())
    .join("");

const sectorsSeed: AdminSector[] = [
  { id: "s-ti", name: "TI - Suporte", description: "Atendimento e suporte técnico.", active: true },
  { id: "s-acesso", name: "TI - Acessos", description: "Gestão de acessos e identidades.", active: true },
  { id: "s-rh", name: "RH", description: "Recursos Humanos.", active: true },
  { id: "s-mkt", name: "Marketing", description: "Marketing e comunicação.", active: true },
  { id: "s-cmp", name: "Compras", description: "Compras e suprimentos.", active: true },
  { id: "s-fin", name: "Financeiro", description: "Financeiro e contabilidade.", active: true },
  { id: "s-adm", name: "Administrativo", description: "Rotinas administrativas.", active: true },
];

const categoriesSeed: AdminCategory[] = [
  { id: uid(), sectorId: "s-ti", name: "Sistemas", active: true },
  { id: uid(), sectorId: "s-ti", name: "Acessos", active: true },
  { id: uid(), sectorId: "s-ti", name: "Equipamentos", active: true },
  { id: uid(), sectorId: "s-rh", name: "Férias", active: true },
  { id: uid(), sectorId: "s-rh", name: "Benefícios", active: true },
  { id: uid(), sectorId: "s-rh", name: "Documentação", active: true },
  { id: uid(), sectorId: "s-mkt", name: "Vídeos", active: true },
  { id: uid(), sectorId: "s-mkt", name: "Artes", active: true },
  { id: uid(), sectorId: "s-mkt", name: "Campanhas", active: true },
  { id: uid(), sectorId: "s-cmp", name: "Solicitações", active: true },
  { id: uid(), sectorId: "s-cmp", name: "Cotações", active: true },
];

const slasSeed: AdminSla[] = [
  { id: uid(), priority: "Baixa", responseHours: 8, resolutionHours: 72, active: true },
  { id: uid(), priority: "Média", responseHours: 4, resolutionHours: 48, active: true },
  { id: uid(), priority: "Alta", responseHours: 2, resolutionHours: 24, active: true },
  { id: uid(), priority: "Crítica", responseHours: 1, resolutionHours: 4, active: true },
];

const usersSeed: AdminUser[] = [
  { id: uid(), name: "Fernando Barreto", email: "fernando.barreto@empresa.com", login: "fernando.barreto", position: "Coordenador de TI", sectorId: "s-ti", role: "Administrador", status: "Ativo", lastAccess: "29/05/2025 10:30", initials: "FB", color: "var(--brand)" },
  { id: uid(), name: "Carlos Lima", email: "carlos.lima@empresa.com", login: "carlos.lima", position: "Analista de Suporte", sectorId: "s-ti", role: "Analista", status: "Ativo", lastAccess: "29/05/2025 09:45", initials: "CL", color: "var(--info)" },
  { id: uid(), name: "João Santos", email: "joao.santos@empresa.com", login: "joao.santos", position: "Analista de Acessos", sectorId: "s-acesso", role: "Analista", status: "Ativo", lastAccess: "29/05/2025 08:15", initials: "JS", color: "#a78bfa" },
  { id: uid(), name: "Fernanda Lima", email: "fernanda.lima@empresa.com", login: "fernanda.lima", position: "Gestora Financeira", sectorId: "s-fin", role: "Gestor", status: "Ativo", lastAccess: "28/05/2025 17:20", initials: "FL", color: "var(--warning)" },
  { id: uid(), name: "Maria Silva", email: "maria.silva@empresa.com", login: "maria.silva", position: "Analista de RH", sectorId: "s-rh", role: "Solicitante", status: "Ativo", lastAccess: "28/05/2025 16:05", initials: "MS", color: "var(--success)" },
  { id: uid(), name: "Rafael Pereira", email: "rafael.pereira@empresa.com", login: "rafael.pereira", position: "Analista de Compras", sectorId: "s-cmp", role: "Solicitante", status: "Inativo", lastAccess: "10/05/2025 14:10", initials: "RP", color: "#94a3b8" },
];

const activitiesSeed: AdminActivity[] = [
  { id: uid(), kind: "user-created", title: "Novo usuário cadastrado", description: "Usuário Carlos Lima foi cadastrado por Fernando Barreto", by: "Fernando Barreto", at: "29/05/2025 09:30", module: "Usuários" },
  { id: uid(), kind: "user-updated", title: "Usuário atualizado", description: "Usuário Maria Silva teve seus dados atualizados", by: "Fernando Barreto", at: "28/05/2025 16:40", module: "Usuários" },
  { id: uid(), kind: "user-disabled", title: "Usuário desativado", description: "Usuário Rafael Pereira foi desativado", by: "Fernando Barreto", at: "10/05/2025 14:15", module: "Usuários" },
  { id: uid(), kind: "role-updated", title: "Permissões alteradas", description: "Permissões do perfil Analista foram atualizadas", by: "Fernando Barreto", at: "08/05/2025 11:20", module: "Permissões" },
  { id: uid(), kind: "user-updated", title: "Setor renomeado", description: "Setor 'Compras' teve sua descrição atualizada", by: "Fernando Barreto", at: "01/05/2025 09:55", module: "Setores" },
  { id: uid(), kind: "role-updated", title: "SLA atualizado", description: "SLA crítico ajustado para 4 horas", by: "Fernando Barreto", at: "28/04/2025 14:00", module: "SLA" },
];

const settingsSeed: AdminSettings = {
  company: { name: "IT Universe Corp", cnpj: "00.000.000/0001-00", address: "Av. Paulista, 1000 — São Paulo/SP", phone: "(11) 4000-0000" },
  brand: { platformName: "IT Universe Demand Manager", theme: "Claro", logoLabel: "IT" },
  notifications: { emailEnabled: true, pushEnabled: true, smsEnabled: false },
  flows: { autoAssign: true, requireApproval: true, defaultPriority: "Média" },
  security: { mfaRequired: true, sessionMinutes: 30, passwordMinLength: 10 },
};

export const ROLE_PERMISSIONS: Record<RoleName, { modules: string[]; allows: string[]; restrictions: string[] }> = {
  Administrador: {
    modules: ["Dashboard", "Chamados", "Solicitar", "Relatórios", "Administração", "Base de Conhecimento", "Notificações"],
    allows: ["Criar/editar/excluir usuários", "Configurar SLA", "Gerenciar perfis", "Exportar relatórios", "Configurações gerais"],
    restrictions: ["Nenhuma"],
  },
  Gestor: {
    modules: ["Dashboard", "Chamados", "Relatórios", "Base de Conhecimento", "Notificações"],
    allows: ["Aprovar chamados", "Visualizar relatórios do setor", "Reatribuir chamados"],
    restrictions: ["Não pode gerenciar usuários ou SLA"],
  },
  Analista: {
    modules: ["Dashboard", "Chamados", "Base de Conhecimento", "Notificações"],
    allows: ["Atender chamados do setor", "Adicionar comentários", "Encerrar chamados"],
    restrictions: ["Sem acesso a Administração e Relatórios gerenciais"],
  },
  Solicitante: {
    modules: ["Dashboard", "Solicitar", "Meus Chamados", "Base de Conhecimento", "Notificações"],
    allows: ["Abrir chamados", "Acompanhar status", "Avaliar atendimento"],
    restrictions: ["Sem acesso à fila de atendimento"],
  },
};

interface AdminStore {
  users: AdminUser[];
  sectors: AdminSector[];
  categories: AdminCategory[];
  slas: AdminSla[];
  activities: AdminActivity[];
  settings: AdminSettings;
  addUser: (u: Omit<AdminUser, "id" | "initials" | "color" | "lastAccess">) => void;
  updateUser: (id: string, patch: Partial<AdminUser>) => void;
  toggleUserStatus: (id: string) => void;
  addSector: (name: string, description: string) => void;
  updateSector: (id: string, patch: Partial<AdminSector>) => void;
  addCategory: (sectorId: string, name: string) => void;
  updateCategory: (id: string, patch: Partial<AdminCategory>) => void;
  updateSla: (id: string, patch: Partial<AdminSla>) => void;
  updateSettings: (patch: Partial<AdminSettings>) => void;
  logActivity: (a: Omit<AdminActivity, "id" | "at" | "by">) => void;
}

const palette = ["var(--brand)", "var(--info)", "var(--warning)", "var(--success)", "#a78bfa", "#f97316"];

export const useAdmin = create<AdminStore>()(
  persist(
    (set, get) => ({
      users: usersSeed,
      sectors: sectorsSeed,
      categories: categoriesSeed,
      slas: slasSeed,
      activities: activitiesSeed,
      settings: settingsSeed,
      addUser: (u) => {
        const id = uid();
        const user: AdminUser = {
          ...u,
          id,
          initials: initials(u.name) || "??",
          color: palette[get().users.length % palette.length],
          lastAccess: new Date().toLocaleString("pt-BR"),
        };
        set((s) => ({ users: [user, ...s.users] }));
        get().logActivity({
          kind: "user-created",
          title: "Novo usuário cadastrado",
          description: `Usuário ${user.name} foi cadastrado`,
          module: "Usuários",
        });
      },
      updateUser: (id, patch) => {
        set((s) => ({ users: s.users.map((u) => (u.id === id ? { ...u, ...patch, initials: patch.name ? initials(patch.name) : u.initials } : u)) }));
        get().logActivity({
          kind: "user-updated",
          title: "Usuário atualizado",
          description: `Usuário ${patch.name ?? get().users.find((u) => u.id === id)?.name} teve seus dados atualizados`,
          module: "Usuários",
        });
      },
      toggleUserStatus: (id) => {
        const u = get().users.find((x) => x.id === id);
        if (!u) return;
        const next: UserStatus = u.status === "Ativo" ? "Inativo" : "Ativo";
        set((s) => ({ users: s.users.map((x) => (x.id === id ? { ...x, status: next } : x)) }));
        get().logActivity({
          kind: next === "Ativo" ? "user-updated" : "user-disabled",
          title: next === "Ativo" ? "Usuário ativado" : "Usuário desativado",
          description: `Usuário ${u.name} foi ${next.toLowerCase()}`,
          module: "Usuários",
        });
      },
      addSector: (name, description) => {
        const id = `s-${uid()}`;
        set((s) => ({ sectors: [...s.sectors, { id, name, description, active: true }] }));
        get().logActivity({
          kind: "user-created",
          title: "Setor cadastrado",
          description: `Setor ${name} foi cadastrado`,
          module: "Setores",
        });
      },
      updateSector: (id, patch) =>
        set((s) => ({ sectors: s.sectors.map((x) => (x.id === id ? { ...x, ...patch } : x)) })),
      addCategory: (sectorId, name) =>
        set((s) => ({ categories: [...s.categories, { id: uid(), sectorId, name, active: true }] })),
      updateCategory: (id, patch) =>
        set((s) => ({ categories: s.categories.map((x) => (x.id === id ? { ...x, ...patch } : x)) })),
      updateSla: (id, patch) =>
        set((s) => ({ slas: s.slas.map((x) => (x.id === id ? { ...x, ...patch } : x)) })),
      updateSettings: (patch) =>
        set((s) => ({ settings: { ...s.settings, ...patch } })),
      logActivity: (a) =>
        set((s) => ({
          activities: [
            {
              id: uid(),
              at: new Date().toLocaleString("pt-BR"),
              by: "Fernando Barreto",
              ...a,
            },
            ...s.activities,
          ].slice(0, 100),
        })),
    }),
    { name: "itu-admin-v1" }
  )
);