import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { AppShell, PageHeader } from "@/components/AppShell";
import { useAdmin } from "@/store/admin";
import type { RoleName } from "@/types/admin";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogTrigger, DialogDescription,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import {
  Settings as SettingsIcon,
  Users, Building2, FolderTree, Timer,
  Upload, Plus, Search, RotateCw, Pencil, Lock, MoreVertical,
  UserPlus, UserCog, UserX, KeyRound, ArrowRight,
} from "lucide-react";

export const Route = createFileRoute("/administracao")({
  head: () => ({
    meta: [
      { title: "Administração · IT Universe" },
      { name: "description", content: "Gerencie usuários, setores, categorias, SLA e configurações da plataforma." },
    ],
  }),
  validateSearch: (s: Record<string, unknown>) => ({
    m: typeof s.m === "string" ? s.m : undefined,
  }),
  component: AdminPage,
});

const moduleDefs = [
  { key: "usuarios", icon: Users, title: "Usuários", desc: "Gerencie usuários e permissões de acesso.", color: "var(--brand)", bg: "color-mix(in oklab, var(--brand) 12%, transparent)" },
  { key: "setores", icon: Building2, title: "Setores", desc: "Cadastre e gerencie os setores.", color: "var(--success)", bg: "color-mix(in oklab, var(--success) 12%, transparent)" },
  { key: "categorias", icon: FolderTree, title: "Categorias", desc: "Cadastre e gerencie as categorias.", color: "#a78bfa", bg: "color-mix(in oklab, #a78bfa 14%, transparent)" },
  { key: "sla", icon: Timer, title: "SLA", desc: "Defina prazos e regras de atendimento.", color: "var(--warning)", bg: "color-mix(in oklab, var(--warning) 14%, transparent)" },
  { key: "config", icon: SettingsIcon, title: "Configurações Gerais", desc: "Configure parâmetros e personalizações.", color: "var(--info)", bg: "color-mix(in oklab, var(--info) 12%, transparent)" },
] as const;
type ModuleKey = (typeof moduleDefs)[number]["key"];

const roleBadge: Record<RoleName, string> = {
  Administrador: "bg-brand/10 text-brand",
  Gestor: "bg-warning/15 text-warning",
  Analista: "bg-info/10 text-info",
  Solicitante: "bg-success/10 text-success",
};

const activityIcon = {
  "user-created": { i: UserPlus, c: "var(--success)" },
  "user-updated": { i: UserCog, c: "var(--warning)" },
  "user-disabled": { i: UserX, c: "var(--brand)" },
  "role-updated": { i: KeyRound, c: "var(--info)" },
} as const;

const ROLES: RoleName[] = ["Administrador", "Gestor", "Analista", "Solicitante"];

function AdminPage() {
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  const {
    users, sectors, categories, slas, activities,
    addUser, updateUser, toggleUserStatus,
    addSector, addCategory, updateSla,
  } = useAdmin();

  const active: ModuleKey = (["usuarios", "setores", "categorias", "sla", "config"] as const).includes(
    search.m as ModuleKey,
  )
    ? (search.m as ModuleKey)
    : "usuarios";
  const setActive = (k: ModuleKey) =>
    navigate({ search: { m: k }, replace: true });
  const [q, setQ] = useState("");
  const [sectorF, setSectorF] = useState("");
  const [roleF, setRoleF] = useState("");
  const [statusF, setStatusF] = useState("");

  // dialogs
  const [newUserOpen, setNewUserOpen] = useState(false);
  const [editUser, setEditUserState] = useState<string | null>(null);
  const [newSectorOpen, setNewSectorOpen] = useState(false);
  const [newCategoryOpen, setNewCategoryOpen] = useState(false);
  const [editSlaId, setEditSlaId] = useState<string | null>(null);

  const sectorName = (id: string) => sectors.find((s) => s.id === id)?.name ?? "—";

  const filteredUsers = useMemo(() => {
    return users.filter((u) => {
      if (q && !`${u.name} ${u.email} ${u.login}`.toLowerCase().includes(q.toLowerCase())) return false;
      if (sectorF && u.sectorId !== sectorF) return false;
      if (roleF && u.role !== roleF) return false;
      if (statusF && u.status !== statusF) return false;
      return true;
    });
  }, [users, q, sectorF, roleF, statusF]);

  const exportCsv = () => {
    const head = "Nome,Email,Setor,Perfil,Status,Último acesso\n";
    const body = filteredUsers
      .map((u) => [u.name, u.email, sectorName(u.sectorId), u.role, u.status, u.lastAccess].join(","))
      .join("\n");
    const blob = new Blob([head + body], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url; a.download = "usuarios.csv"; a.click();
    URL.revokeObjectURL(url);
    toast.success("Lista de usuários exportada.");
  };

  return (
    <AppShell>
      <PageHeader title="Administração" subtitle="Gerencie as configurações da plataforma." />

      <div className="space-y-5 px-4 pb-10 sm:px-6 lg:px-8">
        {/* Module tabs */}
        <div className="grid gap-3 md:grid-cols-3 xl:grid-cols-5">
          {moduleDefs.map((m) => {
            const Icon = m.icon;
            const isActive = active === m.key;
            return (
              <button
                key={m.key}
                onClick={() => setActive(m.key)}
                className={`card-base card-hover flex flex-col items-start gap-3 p-4 text-left transition-all ${isActive ? "ring-2 ring-brand/40 bg-accent" : ""}`}
              >
                <div className="grid h-12 w-12 place-items-center rounded-xl" style={{ background: m.bg, color: m.color }}>
                  <Icon className="h-6 w-6" />
                </div>
                <div>
                  <div className="font-semibold text-foreground">{m.title}</div>
                  <div className="text-xs text-muted-foreground leading-snug mt-0.5">{m.desc}</div>
                </div>
              </button>
            );
          })}
        </div>

        {active === "usuarios" && (
          <div className="card-base p-6">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <h2 className="text-lg font-bold">Usuários</h2>
                <p className="text-sm text-muted-foreground">Gerencie os usuários do sistema e configure seus níveis de acesso.</p>
              </div>
              <div className="flex gap-2">
                <Button variant="outline" onClick={exportCsv}><Upload className="h-4 w-4 mr-1.5" /> Exportar</Button>
                <Button onClick={() => setNewUserOpen(true)} className="bg-brand text-brand-foreground hover:bg-brand/90"><Plus className="h-4 w-4 mr-1.5" /> Novo Usuário</Button>
              </div>
            </div>

            <div className="mt-5 grid gap-2 md:grid-cols-2 xl:grid-cols-5">
              <div className="relative xl:col-span-2">
                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <input value={q} onChange={(e) => setQ(e.target.value)} className="h-10 w-full rounded-lg border border-border bg-card pl-9 pr-3 text-sm" placeholder="Buscar por nome, e-mail ou login..." />
              </div>
              <select value={sectorF} onChange={(e) => setSectorF(e.target.value)} className="h-10 rounded-lg border border-border bg-card px-3 text-sm">
                <option value="">Todos os setores</option>
                {sectors.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
              </select>
              <select value={roleF} onChange={(e) => setRoleF(e.target.value)} className="h-10 rounded-lg border border-border bg-card px-3 text-sm">
                <option value="">Todos os perfis</option>
                {ROLES.map((r) => <option key={r}>{r}</option>)}
              </select>
              <div className="flex gap-2">
                <select value={statusF} onChange={(e) => setStatusF(e.target.value)} className="h-10 flex-1 rounded-lg border border-border bg-card px-3 text-sm">
                  <option value="">Todos os status</option>
                  <option>Ativo</option><option>Inativo</option>
                </select>
                <button onClick={() => { setQ(""); setSectorF(""); setRoleF(""); setStatusF(""); }} className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-card px-3 text-sm font-medium hover:bg-muted">
                  <RotateCw className="h-4 w-4" /> Limpar
                </button>
              </div>
            </div>

            <div className="mt-5 overflow-hidden rounded-xl border border-border">
              <table className="w-full text-sm">
                <thead className="bg-muted/60 text-xs uppercase tracking-wider text-muted-foreground">
                  <tr>
                    <th className="px-4 py-3 text-left font-semibold">Usuário</th>
                    <th className="px-4 py-3 text-left font-semibold">Setor</th>
                    <th className="px-4 py-3 text-left font-semibold">Perfil</th>
                    <th className="px-4 py-3 text-left font-semibold">Status</th>
                    <th className="px-4 py-3 text-left font-semibold">Último acesso</th>
                    <th className="px-4 py-3 text-right font-semibold">Ações</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {filteredUsers.map((u) => (
                    <tr key={u.id} className="hover:bg-muted/30">
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          <div className="grid h-9 w-9 place-items-center rounded-full text-xs font-semibold text-white" style={{ background: u.color }}>{u.initials}</div>
                          <div>
                            <div className="font-medium">{u.name}</div>
                            <div className="text-xs text-muted-foreground">{u.email}</div>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-muted-foreground">{sectorName(u.sectorId)}</td>
                      <td className="px-4 py-3"><span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-medium ${roleBadge[u.role]}`}>{u.role}</span></td>
                      <td className="px-4 py-3"><span className="inline-flex items-center gap-1.5 text-sm"><span className={`h-2 w-2 rounded-full ${u.status === "Ativo" ? "bg-success" : "bg-muted-foreground"}`} />{u.status}</span></td>
                      <td className="px-4 py-3 text-muted-foreground tabular-nums">{u.lastAccess}</td>
                      <td className="px-4 py-3">
                        <div className="flex justify-end gap-1.5 text-muted-foreground">
                          <button title="Editar" onClick={() => setEditUserState(u.id)} className="rounded-md p-1.5 hover:bg-muted hover:text-foreground"><Pencil className="h-4 w-4" /></button>
                          <button title={u.status === "Ativo" ? "Desativar" : "Ativar"} onClick={() => { toggleUserStatus(u.id); toast.success(`Usuário ${u.status === "Ativo" ? "desativado" : "ativado"}.`); }} className="rounded-md p-1.5 hover:bg-muted hover:text-foreground"><Lock className="h-4 w-4" /></button>
                          <button title="Redefinir senha" onClick={() => toast.success(`Senha temporária enviada para ${u.email}.`)} className="rounded-md p-1.5 hover:bg-muted hover:text-foreground"><MoreVertical className="h-4 w-4" /></button>
                        </div>
                      </td>
                    </tr>
                  ))}
                  {filteredUsers.length === 0 && (
                    <tr><td colSpan={6} className="px-4 py-8 text-center text-sm text-muted-foreground">Nenhum usuário encontrado.</td></tr>
                  )}
                </tbody>
              </table>
            </div>
            <div className="mt-3 text-xs text-muted-foreground">Mostrando {filteredUsers.length} de {users.length} usuários</div>
          </div>
        )}

        {active === "setores" && (
          <div className="card-base p-6">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 className="text-lg font-bold">Setores</h2>
                <p className="text-sm text-muted-foreground">Cadastre e organize os setores do sistema.</p>
              </div>
              <Button onClick={() => setNewSectorOpen(true)} className="bg-brand text-brand-foreground hover:bg-brand/90"><Plus className="h-4 w-4 mr-1.5" /> Novo Setor</Button>
            </div>
            <div className="mt-5 grid gap-3 md:grid-cols-2 xl:grid-cols-3">
              {sectors.map((s) => (
                <div key={s.id} className="rounded-xl border border-border p-4 hover:bg-muted/30">
                  <div className="flex items-center gap-3">
                    <div className="grid h-10 w-10 place-items-center rounded-lg bg-success/10 text-success"><Building2 className="h-5 w-5" /></div>
                    <div className="flex-1">
                      <div className="font-semibold">{s.name}</div>
                      <div className="text-xs text-muted-foreground">{s.description}</div>
                    </div>
                  </div>
                  <div className="mt-3 flex items-center justify-between text-xs text-muted-foreground">
                    <span>{users.filter((u) => u.sectorId === s.id).length} usuários</span>
                    <span>{categories.filter((c) => c.sectorId === s.id).length} categorias</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {active === "categorias" && (
          <div className="card-base p-6">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 className="text-lg font-bold">Categorias</h2>
                <p className="text-sm text-muted-foreground">Cadastre categorias e vincule-as a setores.</p>
              </div>
              <Button onClick={() => setNewCategoryOpen(true)} className="bg-brand text-brand-foreground hover:bg-brand/90"><Plus className="h-4 w-4 mr-1.5" /> Nova Categoria</Button>
            </div>
            <div className="mt-5 space-y-4">
              {sectors.map((s) => {
                const cats = categories.filter((c) => c.sectorId === s.id);
                if (cats.length === 0) return null;
                return (
                  <div key={s.id}>
                    <div className="mb-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">{s.name}</div>
                    <div className="flex flex-wrap gap-2">
                      {cats.map((c) => (
                        <span key={c.id} className="inline-flex items-center gap-1.5 rounded-full border border-border bg-card px-3 py-1.5 text-sm">
                          <FolderTree className="h-3.5 w-3.5 text-[#a78bfa]" /> {c.name}
                        </span>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {active === "sla" && (
          <div className="card-base p-6">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 className="text-lg font-bold">SLA</h2>
                <p className="text-sm text-muted-foreground">Defina prazos de resposta e resolução por prioridade.</p>
              </div>
            </div>
            <div className="mt-5 overflow-hidden rounded-xl border border-border">
              <table className="w-full text-sm">
                <thead className="bg-muted/60 text-xs uppercase tracking-wider text-muted-foreground">
                  <tr>
                    <th className="px-4 py-3 text-left font-semibold">Prioridade</th>
                    <th className="px-4 py-3 text-left font-semibold">Resposta</th>
                    <th className="px-4 py-3 text-left font-semibold">Resolução</th>
                    <th className="px-4 py-3 text-right font-semibold">Ações</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {slas.map((s) => (
                    <tr key={s.id} className="hover:bg-muted/30">
                      <td className="px-4 py-3 font-medium">{s.priority}</td>
                      <td className="px-4 py-3 text-muted-foreground tabular-nums">{s.responseHours}h</td>
                      <td className="px-4 py-3 text-muted-foreground tabular-nums">{s.resolutionHours}h</td>
                      <td className="px-4 py-3 text-right">
                        <button onClick={() => setEditSlaId(s.id)} className="rounded-md p-1.5 text-muted-foreground hover:bg-muted hover:text-foreground"><Pencil className="h-4 w-4" /></button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {active === "config" && (
          <div className="card-base p-6">
            <h2 className="text-lg font-bold">Configurações Gerais</h2>
            <p className="text-sm text-muted-foreground">Personalize a plataforma de acordo com sua empresa.</p>
            <div className="mt-5 grid gap-4 md:grid-cols-2">
              {[
                { l: "Nome da empresa", v: "IT Universe Corp" },
                { l: "CNPJ", v: "00.000.000/0001-00" },
                { l: "Endereço", v: "R. Narciso Sturlini, 62 - Centro, Osasco - SP, 06018-090" },
                { l: "Telefone", v: "(11) 4000-0000" },
                { l: "Nome da plataforma", v: "IT Universe Demand Manager" },
                { l: "Tema padrão", v: "Claro" },
              ].map((f) => (
                <div key={f.l} className="space-y-1">
                  <Label className="text-xs uppercase text-muted-foreground">{f.l}</Label>
                  <Input defaultValue={f.v} />
                </div>
              ))}
            </div>
            <div className="mt-5 flex justify-end">
              <Button onClick={() => toast.success("Configurações salvas.")} className="bg-brand text-brand-foreground hover:bg-brand/90">Salvar alterações</Button>
            </div>
          </div>
        )}

        {/* Bottom panels */}
        <div className="grid gap-5 lg:grid-cols-2">
          <div className="card-base p-6">
            <h3 className="text-base font-bold">Permissões por Perfil</h3>
            <p className="text-sm text-muted-foreground">Visão geral das permissões de cada perfil do sistema.</p>
            <div className="mt-4 space-y-3">
              {(["Administrador", "Gestor", "Analista", "Solicitante"] as RoleName[]).map((r) => (
                <div key={r} className="flex flex-wrap items-center gap-3 rounded-lg border border-border p-3">
                  <span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-medium ${roleBadge[r]}`}>{r}</span>
                  <span className="flex-1 text-sm text-muted-foreground min-w-[200px]">
                    {r === "Administrador" && "Acesso total à plataforma e todas as funcionalidades."}
                    {r === "Gestor" && "Acesso aos chamados do departamento e relatórios gerenciais."}
                    {r === "Analista" && "Acesso aos chamados do setor e base de conhecimento."}
                    {r === "Solicitante" && "Acesso à abertura e acompanhamento de chamados."}
                  </span>
                  <span className="rounded-md bg-muted px-2.5 py-1 text-xs text-foreground">{users.filter((u) => u.role === r).length} usuários</span>
                </div>
              ))}
            </div>
          </div>

          <div className="card-base p-6">
            <h3 className="text-base font-bold">Atividades Recentes</h3>
            <p className="text-sm text-muted-foreground">Últimas ações realizadas na administração.</p>
            <ul className="mt-4 space-y-3">
              {activities.slice(0, 6).map((a) => {
                const Icon = activityIcon[a.kind].i;
                const color = activityIcon[a.kind].c;
                return (
                  <li key={a.id} className="flex items-start gap-3 rounded-lg border border-border p-3">
                    <div className="grid h-9 w-9 place-items-center rounded-full" style={{ background: `color-mix(in oklab, ${color} 14%, transparent)`, color }}>
                      <Icon className="h-4 w-4" />
                    </div>
                    <div className="flex-1">
                      <div className="text-sm font-medium">{a.title}</div>
                      <div className="text-xs text-muted-foreground">{a.description}</div>
                    </div>
                    <div className="text-xs text-muted-foreground tabular-nums">{a.at}</div>
                  </li>
                );
              })}
            </ul>
            <button className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-lg border border-border bg-card py-2.5 text-sm font-medium hover:bg-muted">
              Ver todas as atividades <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>

      <NewUserDialog open={newUserOpen} onOpenChange={setNewUserOpen} sectors={sectors} onSubmit={(u: any) => { addUser(u); toast.success("Usuário cadastrado."); }} />
      <EditUserDialog id={editUser} onClose={() => setEditUserState(null)} sectors={sectors} onSave={(id: string, patch: any) => { updateUser(id, patch); toast.success("Usuário atualizado."); }} />
      <NewSectorDialog open={newSectorOpen} onOpenChange={setNewSectorOpen} onSubmit={(n: string, d: string) => { addSector(n, d); toast.success("Setor cadastrado."); }} />
      <NewCategoryDialog open={newCategoryOpen} onOpenChange={setNewCategoryOpen} sectors={sectors} onSubmit={(sid: string, n: string) => { addCategory(sid, n); toast.success("Categoria cadastrada."); }} />
      <EditSlaDialog id={editSlaId} onClose={() => setEditSlaId(null)} onSave={(id: string, patch: any) => { updateSla(id, patch); toast.success("SLA atualizado."); }} />
    </AppShell>
  );
}

function NewUserDialog({ open, onOpenChange, sectors, onSubmit }: any) {
  const [name, setName] = useState(""); const [email, setEmail] = useState(""); const [login, setLogin] = useState("");
  const [position, setPosition] = useState(""); const [sectorId, setSectorId] = useState(""); const [role, setRole] = useState<RoleName>("Solicitante");
  const reset = () => { setName(""); setEmail(""); setLogin(""); setPosition(""); setSectorId(""); setRole("Solicitante"); };
  return (
    <Dialog open={open} onOpenChange={(o) => { onOpenChange(o); if (!o) reset(); }}>
      <DialogContent>
        <DialogHeader><DialogTitle>Novo Usuário</DialogTitle><DialogDescription>Preencha os dados do novo usuário.</DialogDescription></DialogHeader>
        <div className="grid gap-3">
          <div><Label>Nome completo</Label><Input value={name} onChange={(e) => setName(e.target.value)} /></div>
          <div className="grid grid-cols-2 gap-3">
            <div><Label>E-mail</Label><Input type="email" value={email} onChange={(e) => setEmail(e.target.value)} /></div>
            <div><Label>Login</Label><Input value={login} onChange={(e) => setLogin(e.target.value)} /></div>
          </div>
          <div><Label>Cargo</Label><Input value={position} onChange={(e) => setPosition(e.target.value)} /></div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label>Setor</Label>
              <select value={sectorId} onChange={(e) => setSectorId(e.target.value)} className="h-10 w-full rounded-md border border-border bg-card px-3 text-sm">
                <option value="">Selecione...</option>
                {sectors.map((s: any) => <option key={s.id} value={s.id}>{s.name}</option>)}
              </select>
            </div>
            <div>
              <Label>Perfil</Label>
              <select value={role} onChange={(e) => setRole(e.target.value as RoleName)} className="h-10 w-full rounded-md border border-border bg-card px-3 text-sm">
                {ROLES.map((r) => <option key={r}>{r}</option>)}
              </select>
            </div>
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>Cancelar</Button>
          <Button
            disabled={!name || !email || !sectorId}
            onClick={() => { onSubmit({ name, email, login: login || email.split("@")[0], position, sectorId, role, status: "Ativo" }); onOpenChange(false); reset(); }}
            className="bg-brand text-brand-foreground hover:bg-brand/90"
          >Cadastrar</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function EditUserDialog({ id, onClose, sectors, onSave }: any) {
  const user = useAdmin((s) => s.users.find((u) => u.id === id));
  const [name, setName] = useState(""); const [email, setEmail] = useState(""); const [position, setPosition] = useState("");
  const [sectorId, setSectorId] = useState(""); const [role, setRole] = useState<RoleName>("Solicitante");
  // initialize when user changes
  useMemo(() => { if (user) { setName(user.name); setEmail(user.email); setPosition(user.position); setSectorId(user.sectorId); setRole(user.role); } }, [user?.id]);
  if (!user) return null;
  return (
    <Dialog open={!!id} onOpenChange={(o) => !o && onClose()}>
      <DialogContent>
        <DialogHeader><DialogTitle>Editar Usuário</DialogTitle></DialogHeader>
        <div className="grid gap-3">
          <div><Label>Nome</Label><Input value={name} onChange={(e) => setName(e.target.value)} /></div>
          <div><Label>E-mail</Label><Input value={email} onChange={(e) => setEmail(e.target.value)} /></div>
          <div><Label>Cargo</Label><Input value={position} onChange={(e) => setPosition(e.target.value)} /></div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label>Setor</Label>
              <select value={sectorId} onChange={(e) => setSectorId(e.target.value)} className="h-10 w-full rounded-md border border-border bg-card px-3 text-sm">
                {sectors.map((s: any) => <option key={s.id} value={s.id}>{s.name}</option>)}
              </select>
            </div>
            <div>
              <Label>Perfil</Label>
              <select value={role} onChange={(e) => setRole(e.target.value as RoleName)} className="h-10 w-full rounded-md border border-border bg-card px-3 text-sm">
                {ROLES.map((r) => <option key={r}>{r}</option>)}
              </select>
            </div>
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={onClose}>Cancelar</Button>
          <Button onClick={() => { onSave(user.id, { name, email, position, sectorId, role }); onClose(); }} className="bg-brand text-brand-foreground hover:bg-brand/90">Salvar</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function NewSectorDialog({ open, onOpenChange, onSubmit }: any) {
  const [name, setName] = useState(""); const [description, setDescription] = useState("");
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader><DialogTitle>Novo Setor</DialogTitle></DialogHeader>
        <div className="grid gap-3">
          <div><Label>Nome do setor</Label><Input value={name} onChange={(e) => setName(e.target.value)} /></div>
          <div><Label>Descrição</Label><Textarea value={description} onChange={(e) => setDescription(e.target.value)} /></div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>Cancelar</Button>
          <Button disabled={!name} onClick={() => { onSubmit(name, description); onOpenChange(false); setName(""); setDescription(""); }} className="bg-brand text-brand-foreground hover:bg-brand/90">Cadastrar</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function NewCategoryDialog({ open, onOpenChange, sectors, onSubmit }: any) {
  const [name, setName] = useState(""); const [sectorId, setSectorId] = useState("");
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader><DialogTitle>Nova Categoria</DialogTitle></DialogHeader>
        <div className="grid gap-3">
          <div>
            <Label>Setor</Label>
            <select value={sectorId} onChange={(e) => setSectorId(e.target.value)} className="h-10 w-full rounded-md border border-border bg-card px-3 text-sm">
              <option value="">Selecione...</option>
              {sectors.map((s: any) => <option key={s.id} value={s.id}>{s.name}</option>)}
            </select>
          </div>
          <div><Label>Nome da categoria</Label><Input value={name} onChange={(e) => setName(e.target.value)} /></div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>Cancelar</Button>
          <Button disabled={!name || !sectorId} onClick={() => { onSubmit(sectorId, name); onOpenChange(false); setName(""); setSectorId(""); }} className="bg-brand text-brand-foreground hover:bg-brand/90">Cadastrar</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function EditSlaDialog({ id, onClose, onSave }: any) {
  const sla = useAdmin((s) => s.slas.find((x) => x.id === id));
  const [resp, setResp] = useState(0); const [reso, setReso] = useState(0);
  useMemo(() => { if (sla) { setResp(sla.responseHours); setReso(sla.resolutionHours); } }, [sla?.id]);
  if (!sla) return null;
  return (
    <Dialog open={!!id} onOpenChange={(o) => !o && onClose()}>
      <DialogContent>
        <DialogHeader><DialogTitle>Editar SLA — {sla.priority}</DialogTitle></DialogHeader>
        <div className="grid grid-cols-2 gap-3">
          <div><Label>Resposta (horas)</Label><Input type="number" value={resp} onChange={(e) => setResp(Number(e.target.value))} /></div>
          <div><Label>Resolução (horas)</Label><Input type="number" value={reso} onChange={(e) => setReso(Number(e.target.value))} /></div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={onClose}>Cancelar</Button>
          <Button onClick={() => { onSave(sla.id, { responseHours: resp, resolutionHours: reso }); onClose(); }} className="bg-brand text-brand-foreground hover:bg-brand/90">Salvar</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
