import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import {
  DndContext,
  PointerSensor,
  useSensor,
  useSensors,
  useDraggable,
  useDroppable,
  type DragEndEvent,
} from "@dnd-kit/core";
import { AppShell, PageHeader } from "@/components/AppShell";
import { useStore } from "@/store/demands";
import {
  CATEGORIES,
  PRIORITIES,
  SECTORS,
  STATUSES,
  priorityTone,
  slaInfo,
  statusTone,
} from "@/lib/demand-utils";
import type { Demand, DemandStatus } from "@/types/demand";
import {
  Search,
  Filter,
  Plus,
  LayoutGrid,
  List as ListIcon,
  MoreVertical,
  ChevronLeft,
  ChevronRight,
  RotateCw,
  Download,
  AlertTriangle,
  UserPlus,
} from "lucide-react";

export const Route = createFileRoute("/chamados/")({
  head: () => ({
    meta: [
      { title: "Chamados · IT Universe" },
      {
        name: "description",
        content: "Acompanhe e gerencie todas as solicitações em modo Kanban ou Lista.",
      },
    ],
  }),
  component: ChamadosPage,
});

const COL_BG: Record<DemandStatus, string> = {
  Aberto: "color-mix(in oklab, var(--info) 6%, white)",
  "Em andamento": "color-mix(in oklab, var(--warning) 7%, white)",
  Aguardando: "color-mix(in oklab, #a78bfa 7%, white)",
  Concluído: "color-mix(in oklab, var(--success) 6%, white)",
  Cancelado: "color-mix(in oklab, var(--brand) 6%, white)",
};

function ChamadosPage() {
  const demands = useStore((s) => s.demands);
  const updateStatus = useStore((s) => s.updateStatus);
  const assignToMe = useStore((s) => s.assignToMe);
  const [view, setView] = useState<"kanban" | "lista">("kanban");
  const [q, setQ] = useState("");
  const [sectorF, setSectorF] = useState("");
  const [catF, setCatF] = useState("");
  const [priF, setPriF] = useState("");
  const [statusF, setStatusF] = useState("");
  const [page, setPage] = useState(1);
  const perPage = 10;

  const filtered = useMemo(() => {
    return demands.filter((d) => {
      if (q) {
        const s = `${d.protocol} ${d.title} ${d.requester.name} ${d.assignee?.name ?? ""}`.toLowerCase();
        if (!s.includes(q.toLowerCase())) return false;
      }
      if (sectorF && d.sector !== sectorF) return false;
      if (catF && d.category !== catF) return false;
      if (priF && d.priority !== priF) return false;
      if (statusF && d.status !== statusF) return false;
      return true;
    });
  }, [demands, q, sectorF, catF, priF, statusF]);

  const byStatus = useMemo(() => {
    const map: Record<DemandStatus, Demand[]> = {
      Aberto: [],
      "Em andamento": [],
      Aguardando: [],
      Concluído: [],
      Cancelado: [],
    };
    for (const d of filtered) map[d.status].push(d);
    return map;
  }, [filtered]);

  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 6 } }));
  const onDragEnd = (e: DragEndEvent) => {
    const id = e.active.id as string;
    const over = e.over?.id as DemandStatus | undefined;
    if (over && STATUSES.includes(over as DemandStatus)) updateStatus(id, over);
  };

  const exportCSV = () => {
    const rows = [
      ["Protocolo", "Título", "Categoria", "Setor", "Prioridade", "Status", "Responsável", "Abertura"],
      ...filtered.map((d) => [
        d.protocol,
        d.title,
        d.category,
        d.sector,
        d.priority,
        d.status,
        d.assignee?.name ?? "—",
        new Date(d.createdAt).toLocaleString("pt-BR"),
      ]),
    ];
    const csv = rows.map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `chamados-${Date.now()}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const pageRows = filtered.slice((page - 1) * perPage, page * perPage);
  const totalPages = Math.max(1, Math.ceil(filtered.length / perPage));

  return (
    <AppShell>
      <PageHeader title="Chamados Recebidos" subtitle="Atenda e gerencie todas as solicitações recebidas pelos setores." />

      <div className="px-4 pb-10 sm:px-6 lg:px-8">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <div className="inline-flex gap-1 rounded-lg border border-border bg-card p-1">
            <button
              onClick={() => setView("kanban")}
              className={`inline-flex items-center gap-2 rounded-md px-3 py-1.5 text-sm font-medium ${view === "kanban" ? "bg-brand text-brand-foreground" : "text-muted-foreground hover:text-foreground"}`}
            >
              <LayoutGrid className="h-4 w-4" /> Kanban
            </button>
            <button
              onClick={() => setView("lista")}
              className={`inline-flex items-center gap-2 rounded-md px-3 py-1.5 text-sm font-medium ${view === "lista" ? "bg-brand text-brand-foreground" : "text-muted-foreground hover:text-foreground"}`}
            >
              <ListIcon className="h-4 w-4" /> Lista
            </button>
          </div>
          <div className="flex flex-wrap gap-2">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <input
                value={q}
                onChange={(e) => setQ(e.target.value)}
                className="h-10 w-72 rounded-lg border border-border bg-card pl-9 pr-3 text-sm"
                placeholder="Pesquisar por protocolo, título, usuário..."
              />
            </div>
            <Link
              to="/solicitar"
              className="inline-flex items-center gap-2 rounded-lg bg-brand px-3.5 py-2 text-sm font-semibold text-brand-foreground shadow-sm hover:bg-brand/90"
            >
              <Plus className="h-4 w-4" /> Novo Chamado
            </Link>
          </div>
        </div>

        <div className="card-base mb-5 p-4">
          <div className="flex flex-wrap items-center gap-2">
            <Filter className="h-4 w-4 text-muted-foreground" />
            <select value={sectorF} onChange={(e) => setSectorF(e.target.value)} className="h-9 rounded-lg border border-border bg-card px-3 text-sm">
              <option value="">Todos os setores</option>
              {SECTORS.map((s) => <option key={s}>{s}</option>)}
            </select>
            <select value={catF} onChange={(e) => setCatF(e.target.value)} className="h-9 rounded-lg border border-border bg-card px-3 text-sm">
              <option value="">Todas as categorias</option>
              {Object.keys(CATEGORIES).map((c) => <option key={c}>{c}</option>)}
            </select>
            <select value={priF} onChange={(e) => setPriF(e.target.value)} className="h-9 rounded-lg border border-border bg-card px-3 text-sm">
              <option value="">Todas as prioridades</option>
              {PRIORITIES.map((p) => <option key={p}>{p}</option>)}
            </select>
            <select value={statusF} onChange={(e) => setStatusF(e.target.value)} className="h-9 rounded-lg border border-border bg-card px-3 text-sm">
              <option value="">Todos os status</option>
              {STATUSES.map((s) => <option key={s}>{s}</option>)}
            </select>
            <button
              onClick={() => { setSectorF(""); setCatF(""); setPriF(""); setStatusF(""); setQ(""); }}
              className="inline-flex h-9 items-center gap-2 rounded-lg border border-border bg-card px-3 text-sm font-medium hover:bg-muted"
            >
              <RotateCw className="h-3.5 w-3.5" /> Limpar
            </button>
            {view === "lista" && (
              <button onClick={exportCSV} className="ml-auto inline-flex h-9 items-center gap-2 rounded-lg border border-border bg-card px-3 text-sm font-medium hover:bg-muted">
                <Download className="h-3.5 w-3.5" /> Exportar CSV
              </button>
            )}
          </div>
        </div>

        {view === "kanban" ? (
          <DndContext sensors={sensors} onDragEnd={onDragEnd}>
            <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-5">
              {STATUSES.map((status) => (
                <Column key={status} status={status} demands={byStatus[status]} onAssign={assignToMe} />
              ))}
            </div>
          </DndContext>
        ) : (
          <div className="card-base p-2">
            <div className="overflow-hidden rounded-xl border border-border">
              <table className="w-full text-sm">
                <thead className="bg-muted/60 text-xs uppercase tracking-wider text-muted-foreground">
                  <tr>
                    {["Protocolo", "Título", "Categoria", "Prioridade", "Status", "Responsável", "Abertura", "SLA", "Ações"].map((h) => (
                      <th key={h} className="px-3 py-3 text-left font-semibold">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {pageRows.map((d) => {
                    const pt = priorityTone(d.priority);
                    const st = statusTone(d.status);
                    const sla = slaInfo(d);
                    return (
                      <tr key={d.id} className="hover:bg-muted/30">
                        <td className="px-3 py-3 font-medium tabular-nums">{d.protocol}</td>
                        <td className="px-3 py-3">
                          <Link to="/chamados/$id" params={{ id: d.id }} className="hover:text-brand">{d.title}</Link>
                        </td>
                        <td className="px-3 py-3 text-muted-foreground">{d.category} · {d.subcategory}</td>
                        <td className="px-3 py-3">
                          <span className={`rounded-md px-2 py-0.5 text-xs font-medium ${pt.bg} ${pt.text}`}>{d.priority}</span>
                        </td>
                        <td className="px-3 py-3">
                          <span className={`rounded-md px-2 py-0.5 text-xs font-medium ${st.bg} ${st.text}`}>{d.status}</span>
                        </td>
                        <td className="px-3 py-3">{d.assignee?.name ?? <span className="text-muted-foreground">—</span>}</td>
                        <td className="px-3 py-3 text-muted-foreground tabular-nums">
                          {new Date(d.createdAt).toLocaleDateString("pt-BR")}
                        </td>
                        <td className="px-3 py-3">
                          <span className="text-xs font-medium" style={{ color: sla.color }}>
                            {sla.remaining}
                          </span>
                        </td>
                        <td className="px-3 py-3">
                          <Link to="/chamados/$id" params={{ id: d.id }} className="text-xs font-medium text-brand hover:underline">
                            Visualizar
                          </Link>
                        </td>
                      </tr>
                    );
                  })}
                  {pageRows.length === 0 && (
                    <tr><td colSpan={9} className="px-3 py-10 text-center text-sm text-muted-foreground">Nenhum chamado encontrado.</td></tr>
                  )}
                </tbody>
              </table>
            </div>
            <div className="mt-4 flex items-center justify-between px-2 text-sm">
              <span className="text-muted-foreground">
                Mostrando {Math.min(filtered.length, (page - 1) * perPage + 1)} a {Math.min(filtered.length, page * perPage)} de {filtered.length} chamados
              </span>
              <div className="flex items-center gap-1">
                <button disabled={page === 1} onClick={() => setPage((p) => p - 1)} className="grid h-8 w-8 place-items-center rounded-md border border-border hover:bg-muted disabled:opacity-40"><ChevronLeft className="h-4 w-4" /></button>
                <span className="px-3 text-sm font-medium">{page} / {totalPages}</span>
                <button disabled={page === totalPages} onClick={() => setPage((p) => p + 1)} className="grid h-8 w-8 place-items-center rounded-md border border-border hover:bg-muted disabled:opacity-40"><ChevronRight className="h-4 w-4" /></button>
              </div>
            </div>
          </div>
        )}
      </div>
    </AppShell>
  );
}

function Column({ status, demands, onAssign }: { status: DemandStatus; demands: Demand[]; onAssign: (id: string) => void }) {
  const tone = statusTone(status);
  const { setNodeRef, isOver } = useDroppable({ id: status });
  return (
    <div
      ref={setNodeRef}
      className={`rounded-xl border p-3 transition-colors ${isOver ? "border-brand" : "border-border"}`}
      style={{ background: COL_BG[status] }}
    >
      <div className="mb-3 flex items-center justify-between px-1">
        <div className="flex items-center gap-2">
          <span className="h-2.5 w-2.5 rounded-full" style={{ background: tone.dot }} />
          <span className="text-sm font-semibold">{status}</span>
        </div>
        <span className="rounded-full bg-card px-2 py-0.5 text-xs font-medium text-muted-foreground">{demands.length}</span>
      </div>
      <div className="space-y-2.5">
        {demands.map((d) => <CardItem key={d.id} d={d} onAssign={onAssign} />)}
        {demands.length === 0 && (
          <div className="rounded-lg border border-dashed border-border/60 p-6 text-center text-xs text-muted-foreground">
            Solte cards aqui
          </div>
        )}
      </div>
    </div>
  );
}

function CardItem({ d, onAssign }: { d: Demand; onAssign: (id: string) => void }) {
  const navigate = useNavigate();
  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({ id: d.id });
  const tone = priorityTone(d.priority);
  const stTone = statusTone(d.status);
  const sla = slaInfo(d);
  const style = transform ? { transform: `translate3d(${transform.x}px,${transform.y}px,0)`, zIndex: 50 } : undefined;
  return (
    <div
      ref={setNodeRef}
      style={style}
      {...attributes}
      {...listeners}
      className={`card-base block cursor-grab p-3 ${isDragging ? "opacity-70" : ""}`}
      onClick={(e) => {
        // ignore click during drag
        if (!isDragging) navigate({ to: "/chamados/$id", params: { id: d.id } });
      }}
      role="button"
    >
      <div className="flex items-start justify-between" style={{ borderLeft: `3px solid ${stTone.dot}`, marginLeft: -6, paddingLeft: 6 }}>
        <span className="text-xs font-semibold tabular-nums text-muted-foreground">{d.protocol}</span>
        <MoreVertical className="h-4 w-4 text-muted-foreground" />
      </div>
      <div className="mt-1 line-clamp-2 text-sm font-medium leading-snug">{d.title}</div>
      <div className="mt-2 flex flex-wrap gap-1.5">
        <span className="rounded-md bg-muted px-2 py-0.5 text-[11px]">{d.category}</span>
        <span className={`rounded-md px-2 py-0.5 text-[11px] font-medium ${tone.bg} ${tone.text}`}>{d.priority}</span>
        {sla.breached && (
          <span className="inline-flex items-center gap-1 rounded-md bg-brand/10 px-2 py-0.5 text-[11px] font-medium text-brand">
            <AlertTriangle className="h-3 w-3" /> SLA vencido
          </span>
        )}
        {sla.atRisk && !sla.breached && (
          <span className="inline-flex items-center gap-1 rounded-md bg-warning/15 px-2 py-0.5 text-[11px] font-medium text-warning">
            <AlertTriangle className="h-3 w-3" /> SLA em risco
          </span>
        )}
      </div>
      <div className="mt-2 flex items-center justify-between text-xs text-muted-foreground">
        {d.assignee ? (
          <span className="truncate">{d.assignee.name}</span>
        ) : (
          <button
            onClick={(e) => { e.stopPropagation(); onAssign(d.id); }}
            className="inline-flex items-center gap-1 font-medium text-brand hover:underline"
          >
            <UserPlus className="h-3 w-3" /> Assumir
          </button>
        )}
        <span>{new Date(d.createdAt).toLocaleDateString("pt-BR")}</span>
      </div>
    </div>
  );
}
