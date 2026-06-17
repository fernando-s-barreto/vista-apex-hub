export type RoleName = "Administrador" | "Gestor" | "Analista" | "Solicitante";
export type UserStatus = "Ativo" | "Inativo";

export interface AdminUser {
  id: string;
  name: string;
  email: string;
  login: string;
  position: string;
  sectorId: string;
  role: RoleName;
  status: UserStatus;
  lastAccess: string;
  initials: string;
  color: string;
}

export interface AdminSector {
  id: string;
  name: string;
  description: string;
  active: boolean;
}

export interface AdminCategory {
  id: string;
  sectorId: string;
  name: string;
  active: boolean;
}

export interface AdminSla {
  id: string;
  priority: "Baixa" | "Média" | "Alta" | "Crítica";
  responseHours: number;
  resolutionHours: number;
  active: boolean;
}

export interface AdminActivity {
  id: string;
  kind: "user-created" | "user-updated" | "user-disabled" | "role-updated";
  title: string;
  description: string;
  by: string;
  at: string;
  module: string;
}

export interface AdminSettings {
  company: { name: string; cnpj: string; address: string; phone: string };
  brand: { platformName: string; theme: "Claro" | "Escuro" | "Sistema"; logoLabel: string };
  notifications: { emailEnabled: boolean; pushEnabled: boolean; smsEnabled: boolean };
  flows: { autoAssign: boolean; requireApproval: boolean; defaultPriority: "Baixa" | "Média" | "Alta" };
  security: { mfaRequired: boolean; sessionMinutes: number; passwordMinLength: number };
}