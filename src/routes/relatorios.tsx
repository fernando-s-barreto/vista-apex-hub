import { createFileRoute } from "@tanstack/react-router";
import { AppShell, PageHeader } from "@/components/AppShell";
import { useMemo, useRef, useState } from "react";
import {
  Calendar,
  Users as UsersIcon,
  Folder,
  User,
  Flag,
  Gauge,
  TrendingUp,
  RotateCw,
  FileText,
  CheckCircle2,
  Clock,
  AlertTriangle,
  ShieldCheck,
  FileType,
  FileSpreadsheet,
  X,
  Loader2,
  Trophy,
} from "lucide-react";
import {
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  CartesianGrid,
} from "recharts";
import { toast } from "sonner";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
} from "@/components/ui/sheet";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  dataset,
  applyFilters,
  summarize,
  statusBreakdown,
  evolutionSeries,
  categoryBreakdown,
  toCSV,
  downloadBlob,
  SECTORS,
  CATEGORIES_BY_SECTOR,
  RESPONSAVEIS,
  STATUSES,
  type ReportFilters,
  type RChamado,
  type RStatus,
} from "@/lib/reports-data";

export const Route = createFileRoute("/relatorios")({
  head: () => ({
    meta: [
      { title: "Relatórios · IT Universe" },
      { name: "description", content: "Gere relatórios operacionais e gerenciais com filtros personalizados." },
    ],
  }),
  component: RelatoriosPage,
});

const types = [
  { id: "periodo", i: Calendar, t: "Por Período", d: "Análise de chamados em um período determinado.", color: "var(--info)" },
  { id: "setor", i: UsersIcon, t: "Por Setor", d: "Desempenho de chamados por setor responsável.", color: "var(--success)" },
  { id: "categoria", i: Folder, t: "Por Categoria", d: "Chamados agrupados por categoria de serviço.", color: "#a78bfa" },
  { id: "responsavel", i: User, t: "Por Responsável", d: "Chamados atribuídos a um responsável específico.", color: "var(--warning)" },
  { id: "status", i: Flag, t: "Por Status", d: "Análise de chamados com base no status atual.", color: "var(--brand)" },
  { id: "sla", i: Gauge, t: "Relatórios de SLA", d: "Acompanhamento de acordos de nível de serviço (SLA).", color: "var(--info)" },
  { id: "produtividade", i: TrendingUp, t: "Produtividade", d: "Desempenho e produtividade da equipe.", color: "var(--success)" },
] as const;

const initialFilters: ReportFilters = {
  from: "2025-05-01",
  to: "2025-05-31",
  sector: "all",
  category: "all",
  responsavel: "all",
  status: "all",
};

function RelatoriosPage() {
  const [filters, setFilters] = useState<ReportFilters>(initialFilters);
  const [applied, setApplied] = useState<ReportFilters>({});
  const [selectedType, setSelectedType] = useState<string>("periodo");
  const [selectedStatus, setSelectedStatus] = useState<RStatus | null>(null);
  const [generating, setGenerating] = useState(false);
  const [drillCategory, setDrillCategory] = useState<string | null>(null);
  const [typeDialog, setTypeDialog] = useState<string | null>(null);
  const [draft, setDraft] = useState<ReportFilters>(initialFilters);
  const chartsRef = useRef<HTMLDivElement | null>(null);

  const data = useMemo(() => {
    const effective: ReportFilters = {
      ...applied,
      status: selectedStatus ?? applied.status,
    };
    return applyFilters(dataset(), effective);
  }, [applied, selectedStatus]);

  const sum = summarize(data);
  const status = statusBreakdown(data);
  const evol = evolutionSeries(data);
  const detail = categoryBreakdown(data);

  const activeFilters = useMemo(() => {
    const chips: { key: keyof ReportFilters; label: string }[] = [];
    if (applied.from || applied.to)
      chips.push({ key: "from", label: `Período: ${applied.from || "—"} → ${applied.to || "—"}` });
    if (applied.sector && applied.sector !== "all")
      chips.push({ key: "sector", label: `Setor: ${applied.sector}` });
    if (applied.category && applied.category !== "all")
      chips.push({ key: "category", label: `Categoria: ${applied.category}` });
    if (applied.responsavel && applied.responsavel !== "all")
      chips.push({ key: "responsavel", label: `Responsável: ${applied.responsavel}` });
    if (applied.status && applied.status !== "all")
      chips.push({ key: "status", label: `Status: ${applied.status}` });
    if (selectedStatus)
      chips.push({ key: "status", label: `Gráfico: ${selectedStatus}` });
    return chips;
  }, [applied, selectedStatus]);

  const categoriesForSector =
    filters.sector && filters.sector !== "all"
      ? CATEGORIES_BY_SECTOR[filters.sector] ?? []
      : Object.values(CATEGORIES_BY_SECTOR).flat();

  function generateReport() {
    setGenerating(true);
    setTimeout(() => {
      setApplied(filters);
      setSelectedStatus(null);
      setGenerating(false);
      toast.success("Relatório gerado com sucesso", {
        description: `${types.find((t) => t.id === selectedType)?.t} · ${
          applyFilters(dataset(), { ...filters }).length
        } registros`,
      });
    }, 450);
  }

  function clearFilters() {
    setFilters(initialFilters);
    setApplied({});
    setSelectedStatus(null);
    toast("Filtros limpos");
  }

  function removeChip(key: keyof ReportFilters) {
    if (key === "from") {
      setApplied((a) => ({ ...a, from: undefined, to: undefined }));
      setFilters((f) => ({ ...f, from: undefined, to: undefined }));
    } else if (key === "status") {
      setApplied((a) => ({ ...a, status: undefined }));
      setFilters((f) => ({ ...f, status: undefined }));
      setSelectedStatus(null);
    } else {
      setApplied((a) => ({ ...a, [key]: undefined }));
      setFilters((f) => ({ ...f, [key]: undefined }));
    }
  }

  function exportPdf() {
    toast.success("Relatório PDF preparado", { description: "Abrindo janela de impressão..." });
    setTimeout(() => window.print(), 200);
  }

  function exportExcel() {
    const rows = data.slice(0, 1000).map((d) => ({
      Protocolo: d.protocol,
      Título: d.title,
      Setor: d.sector,
      Categoria: d.category,
      Responsável: d.responsavel,
      Status: d.status,
      Prioridade: d.priority,
      "Criado em": new Date(d.createdAt).toLocaleString("pt-BR"),
      "Horas (duração)": d.durationHours,
      SLA: d.slaOk ? "Dentro" : "Fora",
    }));
    const csv = toCSV(rows);
    downloadBlob(`relatorio-${Date.now()}.csv`, "text/csv", csv);
    toast.success("Arquivo Excel/CSV gerado", { description: `${rows.length} linhas exportadas.` });
  }

  const drillRows = useMemo(() => {
    if (!drillCategory) return [];
    return data.filter((d) => d.sector === drillCategory).slice(0, 50);
  }, [drillCategory, data]);

  const tipDetails: Record<string, { title: string; body: string; metric: string }> = {
    periodo: { title: "Análise por Período", body: "Mostra volume de chamados, evolução e SLA dentro do intervalo selecionado.", metric: `${sum.total.toLocaleString("pt-BR")} chamados no período` },
    setor: { title: "Análise por Setor", body: "Compara o desempenho operacional entre setores responsáveis.", metric: `${detail.length} setores ativos` },
    categoria: { title: "Análise por Categoria", body: "Quebra os chamados por categoria de serviço.", metric: `${new Set(data.map((d) => d.category)).size} categorias` },
    responsavel: { title: "Análise por Responsável", body: "Acompanhe carga de trabalho por responsável.", metric: `${new Set(data.map((d) => d.responsavel)).size} responsáveis` },
    status: { title: "Análise por Status", body: "Distribuição dos chamados por status atual.", metric: `${sum.concluidos.toLocaleString("pt-BR")} concluídos` },
    sla: { title: "Relatórios de SLA", body: "Percentual de chamados atendidos dentro do SLA.", metric: `${sum.slaPct.toFixed(1)}% dentro do SLA` },
    produtividade: { title: "Produtividade", body: "Avalia desempenho da equipe e tempo médio de atendimento.", metric: `Tempo médio: ${(data.reduce((a, b) => a + b.durationHours, 0) / Math.max(1, data.length)).toFixed(1)}h` },
  };
  const currentDetail = tipDetails[selectedType];

  function openTypeDialog(id: string) {
    setSelectedType(id);
    setDraft({ ...filters });
    setTypeDialog(id);
  }

  function applyTypeDialog() {
    setFilters(draft);
    setApplied(draft);
    setSelectedStatus(draft.status && draft.status !== "all" ? (draft.status as RStatus) : null);
    setTypeDialog(null);
    toast.success("Filtro aplicado", {
      description: types.find((t) => t.id === selectedType)?.t,
    });
    setTimeout(() => chartsRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }), 80);
  }

  const dialogTitle = types.find((t) => t.id === typeDialog)?.t ?? "Filtro";

  return (
    <AppShell>
      <PageHeader title="Relatórios" subtitle="Gere relatórios operacionais e gerenciais com filtros personalizados." />

      <div className="space-y-5 px-4 pb-10 sm:px-6 lg:px-8">
        {/* Leaderboard CTA */}
        <a
          href="/relatorios/leaderboard"
          className="card-base card-hover flex items-center gap-4 p-5"
        >
          <div className="grid h-12 w-12 place-items-center rounded-xl bg-gradient-to-br from-warning to-brand text-white shadow-lg">
            <Trophy className="h-6 w-6" />
          </div>
          <div className="flex-1">
            <div className="text-base font-bold">🏆 Leaderboard de Analistas</div>
            <div className="text-sm text-muted-foreground">Ranking de produtividade, SLA e satisfação — pódio e medalhas.</div>
          </div>
          <span className="text-sm font-medium text-brand">Abrir →</span>
        </a>

        {/* Tipos */}
        <div className="card-base p-5">
          <h2 className="mb-3 text-sm font-semibold">Tipos de Relatórios</h2>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-7">
            {types.map((t) => {
              const active = selectedType === t.id;
              return (
                <button
                  key={t.id}
                  onClick={() => {
                    openTypeDialog(t.id);
                  }}
                  className={`card-base card-hover p-3 text-left transition-all ${
                    active ? "ring-2 ring-brand bg-accent" : ""
                  }`}
                >
                  <div
                    className="grid h-10 w-10 place-items-center rounded-lg"
                    style={{ background: `color-mix(in oklab, ${t.color} 12%, transparent)`, color: t.color }}
                  >
                    <t.i className="h-5 w-5" />
                  </div>
                  <div className="mt-2 text-sm font-semibold">{t.t}</div>
                  <div className="text-[11px] text-muted-foreground leading-snug">{t.d}</div>
                </button>
              );
            })}
          </div>
          <div className="mt-4 rounded-xl border border-border bg-muted/30 p-4">
            <div className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Detalhes do relatório</div>
            <div className="mt-1 text-base font-bold">{currentDetail.title}</div>
            <div className="text-sm text-muted-foreground">{currentDetail.body}</div>
            <div className="mt-2 inline-flex rounded-full bg-brand/10 px-3 py-1 text-xs font-medium text-brand">
              {currentDetail.metric}
            </div>
          </div>
        </div>

        {/* Filtros */}
        <div className="card-base p-5">
          <h2 className="mb-3 text-sm font-semibold">Filtros</h2>
          <div className="grid gap-3 md:grid-cols-3 xl:grid-cols-7">
            <Field label="Período (de)">
              <input
                type="date"
                className="h-10 w-full rounded-lg border border-border bg-card px-3 text-sm focus:outline-none focus:ring-2 focus:ring-brand/30"
                value={filters.from ?? ""}
                onChange={(e) => setFilters((f) => ({ ...f, from: e.target.value || undefined }))}
              />
            </Field>
            <Field label="Período (até)">
              <input
                type="date"
                className="h-10 w-full rounded-lg border border-border bg-card px-3 text-sm focus:outline-none focus:ring-2 focus:ring-brand/30"
                value={filters.to ?? ""}
                onChange={(e) => setFilters((f) => ({ ...f, to: e.target.value || undefined }))}
              />
            </Field>
            <Field label="Setor">
              <select
                className="h-10 w-full rounded-lg border border-border bg-card px-3 text-sm focus:outline-none focus:ring-2 focus:ring-brand/30"
                value={filters.sector ?? "all"}
                onChange={(e) =>
                  setFilters((f) => ({ ...f, sector: e.target.value, category: "all" }))
                }
              >
                <option value="all">Todos os setores</option>
                {SECTORS.map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            </Field>
            <Field label="Categoria">
              <select
                className="h-10 w-full rounded-lg border border-border bg-card px-3 text-sm focus:outline-none focus:ring-2 focus:ring-brand/30"
                value={filters.category ?? "all"}
                onChange={(e) => setFilters((f) => ({ ...f, category: e.target.value }))}
              >
                <option value="all">Todas as categorias</option>
                {Array.from(new Set(categoriesForSector)).map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </Field>
            <Field label="Responsável">
              <select
                className="h-10 w-full rounded-lg border border-border bg-card px-3 text-sm focus:outline-none focus:ring-2 focus:ring-brand/30"
                value={filters.responsavel ?? "all"}
                onChange={(e) => setFilters((f) => ({ ...f, responsavel: e.target.value }))}
              >
                <option value="all">Todos os responsáveis</option>
                {RESPONSAVEIS.map((r) => (
                  <option key={r} value={r}>{r}</option>
                ))}
              </select>
            </Field>
            <Field label="Status">
              <select
                className="h-10 w-full rounded-lg border border-border bg-card px-3 text-sm focus:outline-none focus:ring-2 focus:ring-brand/30"
                value={filters.status ?? "all"}
                onChange={(e) => setFilters((f) => ({ ...f, status: e.target.value as RStatus | "all" }))}
              >
                <option value="all">Todos os status</option>
                {STATUSES.map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            </Field>
            <div className="flex items-end gap-2 xl:col-span-1">
              <button
                onClick={clearFilters}
                className="inline-flex h-10 flex-1 items-center justify-center gap-2 rounded-lg border border-border bg-card text-sm font-medium hover:bg-muted"
              >
                <RotateCw className="h-4 w-4" /> Limpar
              </button>
            </div>
          </div>
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <button
              onClick={generateReport}
              disabled={generating}
              className="inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-brand px-4 text-sm font-semibold text-brand-foreground hover:bg-brand/90 disabled:opacity-60"
            >
              {generating ? <Loader2 className="h-4 w-4 animate-spin" /> : <FileText className="h-4 w-4" />}
              {generating ? "Gerando..." : "Gerar Relatório"}
            </button>
            {activeFilters.length === 0 ? (
              <span className="text-xs text-muted-foreground">Nenhum filtro ativo — exibindo todo o período.</span>
            ) : (
              activeFilters.map((c, i) => (
                <span key={i} className="inline-flex items-center gap-1.5 rounded-full bg-brand/10 px-2.5 py-1 text-xs font-medium text-brand">
                  {c.label}
                  <button onClick={() => removeChip(c.key)} aria-label="Remover filtro" className="grid h-4 w-4 place-items-center rounded-full hover:bg-brand/20">
                    <X className="h-3 w-3" />
                  </button>
                </span>
              ))
            )}
          </div>
        </div>

        {/* Resumo */}
        <div className="card-base p-5">
          <h2 className="mb-3 text-sm font-semibold">Resumo Geral</h2>
          <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-5">
            {[
              { l: "Total de Chamados", v: sum.total.toLocaleString("pt-BR"), d: "+10%", i: FileText, c: "var(--info)" },
              { l: "Concluídos", v: sum.concluidos.toLocaleString("pt-BR"), d: "+15%", i: CheckCircle2, c: "var(--success)" },
              { l: "Em Andamento", v: sum.andamento.toLocaleString("pt-BR"), d: "-8%", i: Clock, c: "var(--warning)" },
              { l: "Em Atraso", v: sum.atraso.toLocaleString("pt-BR"), d: "-5%", i: AlertTriangle, c: "var(--brand)" },
              { l: "Dentro do SLA", v: `${sum.slaPct.toFixed(1).replace(".", ",")}%`, d: "+6,2%", i: ShieldCheck, c: "var(--info)" },
            ].map((s) => (
              <div key={s.l} className="rounded-xl border border-border p-4 transition-colors hover:bg-muted/40">
                <div className="flex items-center justify-between text-xs text-muted-foreground">
                  {s.l}
                  <div className="grid h-8 w-8 place-items-center rounded-lg" style={{ background: `color-mix(in oklab, ${s.c} 12%, transparent)`, color: s.c }}>
                    <s.i className="h-4 w-4" />
                  </div>
                </div>
                <div className="mt-1 text-2xl font-bold tabular-nums">{s.v}</div>
                <div className="text-[11px] text-success">{s.d} em relação ao período anterior</div>
              </div>
            ))}
          </div>
        </div>

        {/* Charts */}
        <div ref={chartsRef} className="grid gap-4 xl:grid-cols-3">
          <div className="card-base p-5">
            <h3 className="mb-2 text-sm font-semibold">Chamados por Status</h3>
            <div className="grid grid-cols-2 items-center gap-3">
              <div className="h-[220px]">
                <ResponsiveContainer>
                  <PieChart>
                    <Tooltip contentStyle={{ borderRadius: 8, fontSize: 12 }} />
                    <Pie
                      data={status}
                      dataKey="v"
                      nameKey="n"
                      innerRadius={55}
                      outerRadius={90}
                      stroke="none"
                      onClick={(e: any) => {
                        const name = e?.payload?.n as RStatus | undefined;
                        if (!name) return;
                        setSelectedStatus((cur) => (cur === name ? null : name));
                        toast(cur(selectedStatus, name));
                      }}
                      style={{ cursor: "pointer" }}
                    >
                      {status.map((s, i) => (
                        <Cell
                          key={i}
                          fill={s.c}
                          stroke={selectedStatus === s.n ? "var(--foreground)" : "none"}
                          strokeWidth={selectedStatus === s.n ? 2 : 0}
                        />
                      ))}
                    </Pie>
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="space-y-2 text-xs">
                {status.map((s) => (
                  <button
                    key={s.n}
                    onClick={() => {
                      setSelectedStatus((cur) => (cur === s.n ? null : s.n));
                    }}
                    className={`flex w-full items-center gap-2 rounded-md p-1.5 text-left transition-colors hover:bg-muted ${
                      selectedStatus === s.n ? "bg-muted ring-1 ring-brand/40" : ""
                    }`}
                  >
                    <span className="h-2.5 w-2.5 rounded-full" style={{ background: s.c }} />
                    <span className="flex-1">{s.n}</span>
                    <span className="tabular-nums font-medium">
                      {s.v.toLocaleString("pt-BR")} ({s.p.toLocaleString("pt-BR", { maximumFractionDigits: 1 })}%)
                    </span>
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="card-base p-5 xl:col-span-1">
            <h3 className="mb-2 text-sm font-semibold">Evolução de Chamados</h3>
            <div className="h-[260px]">
              <ResponsiveContainer>
                <LineChart data={evol}>
                  <CartesianGrid stroke="var(--border)" strokeDasharray="3 3" vertical={false} />
                  <XAxis dataKey="m" axisLine={false} tickLine={false} tick={{ fontSize: 11, fill: "var(--muted-foreground)" }} />
                  <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 11, fill: "var(--muted-foreground)" }} />
                  <Tooltip contentStyle={{ borderRadius: 8, fontSize: 12 }} />
                  <Legend iconType="circle" wrapperStyle={{ fontSize: 11, cursor: "pointer" }} />
                  <Line dataKey="ab" name="Abertos" stroke="var(--info)" strokeWidth={2} dot={{ r: 2 }} />
                  <Line dataKey="co" name="Concluídos" stroke="var(--success)" strokeWidth={2} dot={{ r: 2 }} />
                  <Line dataKey="an" name="Em Andamento" stroke="var(--warning)" strokeWidth={2} dot={{ r: 2 }} />
                  <Line dataKey="at" name="Em Atraso" stroke="var(--brand)" strokeWidth={2} dot={{ r: 2 }} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="card-base p-5">
            <h3 className="mb-2 text-sm font-semibold">SLA no Período</h3>
            <SlaGauge pct={sum.slaPct} />
          </div>
        </div>

        {/* Tabela detalhamento */}
        <div className="grid gap-4 xl:grid-cols-3">
          <div className="card-base p-5 xl:col-span-2">
            <h3 className="mb-3 text-sm font-semibold">Detalhamento dos Chamados</h3>
            <div className="overflow-hidden rounded-xl border border-border">
              <table className="w-full text-sm">
                <thead className="bg-muted/60 text-xs uppercase tracking-wider text-muted-foreground">
                  <tr>
                    {["Categoria", "Total", "Concluídos", "Em Andamento", "Em Atraso", "Dentro do SLA", "Fora do SLA"].map((h) => (
                      <th key={h} className="px-3 py-2.5 text-left font-semibold">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {detail.map((r) => (
                    <tr
                      key={r.sector}
                      onClick={() => setDrillCategory(r.sector)}
                      className="cursor-pointer transition-colors hover:bg-muted/40"
                    >
                      <td className="px-3 py-2.5 font-medium">{r.sector}</td>
                      <td className="px-3 py-2.5 tabular-nums text-muted-foreground">{r.total.toLocaleString("pt-BR")}</td>
                      <td className="px-3 py-2.5 tabular-nums text-muted-foreground">{r.concluidos.toLocaleString("pt-BR")}</td>
                      <td className="px-3 py-2.5 tabular-nums text-muted-foreground">{r.andamento.toLocaleString("pt-BR")}</td>
                      <td className="px-3 py-2.5 tabular-nums text-muted-foreground">{r.atraso.toLocaleString("pt-BR")}</td>
                      <td className="px-3 py-2.5 tabular-nums text-muted-foreground">{r.slaOk}</td>
                      <td className="px-3 py-2.5 tabular-nums text-muted-foreground">{r.slaKo}</td>
                    </tr>
                  ))}
                  {detail.length === 0 && (
                    <tr>
                      <td colSpan={7} className="px-3 py-6 text-center text-muted-foreground">
                        Nenhum chamado para os filtros aplicados.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
            <div className="mt-2 text-xs text-muted-foreground">
              Clique em uma linha para ver os chamados da categoria.
            </div>
          </div>

          <div className="card-base p-5">
            <h3 className="text-sm font-semibold">Exportar Relatório</h3>
            <p className="text-xs text-muted-foreground">Selecione o formato desejado para exportar o relatório gerado.</p>
            <div className="mt-3 space-y-2">
              <button
                onClick={exportPdf}
                className="flex w-full items-center gap-3 rounded-lg border border-border p-3 text-left hover:bg-muted"
              >
                <div className="grid h-10 w-10 place-items-center rounded-lg bg-brand/10 text-brand">
                  <FileType className="h-5 w-5" />
                </div>
                <div>
                  <div className="text-sm font-semibold">Exportar em PDF</div>
                  <div className="text-xs text-muted-foreground">Abre janela de impressão</div>
                </div>
              </button>
              <button
                onClick={exportExcel}
                className="flex w-full items-center gap-3 rounded-lg border border-border p-3 text-left hover:bg-muted"
              >
                <div className="grid h-10 w-10 place-items-center rounded-lg bg-success/10 text-success">
                  <FileSpreadsheet className="h-5 w-5" />
                </div>
                <div>
                  <div className="text-sm font-semibold">Exportar em Excel</div>
                  <div className="text-xs text-muted-foreground">Planilha CSV compatível</div>
                </div>
              </button>
            </div>
          </div>
        </div>

        <div className="text-center text-xs text-muted-foreground">
          Relatório gerado em {new Date().toLocaleString("pt-BR")}
        </div>
      </div>

      <Sheet open={!!drillCategory} onOpenChange={(o) => !o && setDrillCategory(null)}>
        <SheetContent className="w-[min(640px,100vw)] overflow-y-auto sm:max-w-[640px]">
          <SheetHeader>
            <SheetTitle>{drillCategory}</SheetTitle>
            <SheetDescription>Detalhamento dos chamados desta categoria.</SheetDescription>
          </SheetHeader>
          <div className="mt-4 space-y-2">
            {drillRows.map((r) => (
              <div key={r.id} className="rounded-lg border border-border p-3 text-sm">
                <div className="flex items-center justify-between gap-2">
                  <div className="font-medium">{r.title}</div>
                  <span className="rounded-full bg-muted px-2 py-0.5 text-[11px]">{r.status}</span>
                </div>
                <div className="mt-1 flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground">
                  <span>{r.protocol}</span>
                  <span>Responsável: {r.responsavel}</span>
                  <span>SLA: {r.slaOk ? "Dentro" : "Fora"}</span>
                  <span>{new Date(r.createdAt).toLocaleDateString("pt-BR")}</span>
                </div>
              </div>
            ))}
            {drillRows.length === 0 && (
              <div className="text-sm text-muted-foreground">Nenhum chamado.</div>
            )}
          </div>
        </SheetContent>
      </Sheet>

      <Dialog open={!!typeDialog} onOpenChange={(o) => !o && setTypeDialog(null)}>
        <DialogContent className="sm:max-w-[460px]">
          <DialogHeader>
            <DialogTitle>{dialogTitle}</DialogTitle>
            <DialogDescription>
              Defina os parâmetros do relatório. Ao confirmar, a página rola até os gráficos com o filtro aplicado.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-3 py-1">
            {typeDialog === "periodo" && (
              <div className="grid grid-cols-2 gap-3">
                <Field label="De">
                  <input type="date" className="h-10 w-full rounded-lg border border-border bg-card px-3 text-sm"
                    value={draft.from ?? ""} onChange={(e) => setDraft((d) => ({ ...d, from: e.target.value || undefined }))} />
                </Field>
                <Field label="Até">
                  <input type="date" className="h-10 w-full rounded-lg border border-border bg-card px-3 text-sm"
                    value={draft.to ?? ""} onChange={(e) => setDraft((d) => ({ ...d, to: e.target.value || undefined }))} />
                </Field>
              </div>
            )}
            {typeDialog === "setor" && (
              <Field label="Setor">
                <select className="h-10 w-full rounded-lg border border-border bg-card px-3 text-sm"
                  value={draft.sector ?? "all"} onChange={(e) => setDraft((d) => ({ ...d, sector: e.target.value, category: "all" }))}>
                  <option value="all">Todos os setores</option>
                  {SECTORS.map((s) => <option key={s} value={s}>{s}</option>)}
                </select>
              </Field>
            )}
            {typeDialog === "categoria" && (
              <>
                <Field label="Setor (opcional)">
                  <select className="h-10 w-full rounded-lg border border-border bg-card px-3 text-sm"
                    value={draft.sector ?? "all"} onChange={(e) => setDraft((d) => ({ ...d, sector: e.target.value, category: "all" }))}>
                    <option value="all">Todos os setores</option>
                    {SECTORS.map((s) => <option key={s} value={s}>{s}</option>)}
                  </select>
                </Field>
                <Field label="Categoria">
                  <select className="h-10 w-full rounded-lg border border-border bg-card px-3 text-sm"
                    value={draft.category ?? "all"} onChange={(e) => setDraft((d) => ({ ...d, category: e.target.value }))}>
                    <option value="all">Todas as categorias</option>
                    {Array.from(new Set(
                      draft.sector && draft.sector !== "all"
                        ? CATEGORIES_BY_SECTOR[draft.sector] ?? []
                        : Object.values(CATEGORIES_BY_SECTOR).flat()
                    )).map((c) => <option key={c} value={c}>{c}</option>)}
                  </select>
                </Field>
              </>
            )}
            {typeDialog === "responsavel" && (
              <Field label="Responsável">
                <select className="h-10 w-full rounded-lg border border-border bg-card px-3 text-sm"
                  value={draft.responsavel ?? "all"} onChange={(e) => setDraft((d) => ({ ...d, responsavel: e.target.value }))}>
                  <option value="all">Todos os responsáveis</option>
                  {RESPONSAVEIS.map((r) => <option key={r} value={r}>{r}</option>)}
                </select>
              </Field>
            )}
            {typeDialog === "status" && (
              <Field label="Status">
                <select className="h-10 w-full rounded-lg border border-border bg-card px-3 text-sm"
                  value={draft.status ?? "all"} onChange={(e) => setDraft((d) => ({ ...d, status: e.target.value as RStatus | "all" }))}>
                  <option value="all">Todos os status</option>
                  {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
                </select>
              </Field>
            )}
            {(typeDialog === "sla" || typeDialog === "produtividade") && (
              <div className="grid grid-cols-2 gap-3">
                <Field label="De">
                  <input type="date" className="h-10 w-full rounded-lg border border-border bg-card px-3 text-sm"
                    value={draft.from ?? ""} onChange={(e) => setDraft((d) => ({ ...d, from: e.target.value || undefined }))} />
                </Field>
                <Field label="Até">
                  <input type="date" className="h-10 w-full rounded-lg border border-border bg-card px-3 text-sm"
                    value={draft.to ?? ""} onChange={(e) => setDraft((d) => ({ ...d, to: e.target.value || undefined }))} />
                </Field>
              </div>
            )}
          </div>
          <DialogFooter>
            <button onClick={() => setTypeDialog(null)} className="h-10 rounded-lg border border-border px-4 text-sm font-medium hover:bg-muted">Cancelar</button>
            <button onClick={applyTypeDialog} className="h-10 rounded-lg bg-brand px-4 text-sm font-semibold text-brand-foreground hover:bg-brand/90">Aplicar e ver gráficos</button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </AppShell>
  );
}

function cur(prev: RStatus | null, name: RStatus) {
  return prev === name ? `Filtro de status removido` : `Filtrando por status: ${name}`;
}

function SlaGauge({ pct }: { pct: number }) {
  const clamped = Math.max(0, Math.min(100, pct));
  // arc end: angle from 180deg (left) sweeping to 0deg (right)
  const theta = Math.PI * (1 - clamped / 100);
  const cx = 100,
    cy = 100,
    r = 80;
  const ex = cx + r * Math.cos(theta);
  const ey = cy - r * Math.sin(theta);
  const large = clamped > 50 ? 1 : 0;
  return (
    <div className="flex flex-col items-center">
      <div className="relative w-[260px]">
        <svg viewBox="0 0 200 120" className="block w-full">
          <path d="M 20 100 A 80 80 0 0 1 180 100" fill="none" stroke="oklch(0.92 0.005 270)" strokeWidth="20" strokeLinecap="round" />
          <path d={`M 20 100 A 80 80 0 ${large} 1 ${ex.toFixed(2)} ${ey.toFixed(2)}`} fill="none" stroke="var(--info)" strokeWidth="20" strokeLinecap="round" />
        </svg>
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-end pb-3 text-center">
          <div className="text-3xl font-bold leading-none">{clamped.toFixed(1).replace(".", ",")}%</div>
          <div className="mt-1 text-xs text-muted-foreground">Dentro do SLA</div>
        </div>
      </div>
      <div className="mt-2 flex w-[260px] justify-between text-xs text-muted-foreground">
        <span>0%</span>
        <span>100%</span>
      </div>
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <label className="mb-1 block text-xs font-medium text-muted-foreground">{label}</label>
      {children}
    </div>
  );
}