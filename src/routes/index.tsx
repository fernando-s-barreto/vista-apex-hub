import { createFileRoute } from "@tanstack/react-router";
import { Link } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { AppShell, PageHeader } from "@/components/AppShell";
import { useStore, useUnreadCount } from "@/store/demands";
import { slaInfo } from "@/lib/demand-utils";
import {
  FolderOpen,
  Clock,
  CheckCircle2,
  AlertTriangle,
  Calendar,
  FileBarChart,
  Info,
  Star,
  PlusCircle,
  Inbox,
  Bell,
  Zap,
  Timer,
} from "lucide-react";
import {
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  AreaChart,
  Area,
  LineChart,
  Line,
  Legend,
} from "recharts";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Dashboard · IT Universe Demand Manager" },
      { name: "description", content: "Centro de comando executivo: SLA, demandas, produtividade e desempenho operacional em tempo real." },
    ],
  }),
  component: DashboardPage,
});

const months = ["Dez", "Jan", "Fev", "Mar", "Abr", "Mai"];
const respData = months.map((m, i) => ({ m, v: [165, 140, 130, 115, 100, 84][i] }));
const resolData = months.map((m, i) => ({ m, v: [840, 720, 690, 600, 555, 517][i] }));
const volumeData = months.map((m, i) => ({ m, v: [2100, 2400, 2900, 3400, 3700, 3947][i] }));
const sectorData = [
  { name: "Tecnologia da Informação", value: 1452, color: "var(--brand)" },
  { name: "Marketing", value: 892, color: "#1f2937" },
  { name: "Recursos Humanos", value: 781, color: "#475569" },
  { name: "Compras", value: 498, color: "#f59e0b" },
  { name: "Infraestrutura", value: 230, color: "#94a3b8" },
  { name: "Administrativo", value: 94, color: "#a78bfa" },
];
const evolData = months.map((m, i) => ({
  m,
  sla: [88, 89, 90, 91, 92, 92.4][i],
  resp: [2.1, 1.9, 1.8, 1.6, 1.5, 1.4][i],
  resol: [11, 10.5, 9.8, 9.2, 8.8, 8.6][i],
}));

function Kpi({
  icon: Icon,
  label,
  value,
  delta,
  trend,
  tone,
}: {
  icon: typeof FolderOpen;
  label: string;
  value: string;
  delta: string;
  trend: "up" | "down";
  tone: "brand" | "dark" | "success" | "warning";
}) {
  const tones = {
    brand: "bg-brand text-brand-foreground",
    dark: "bg-foreground text-background",
    success: "bg-success text-white",
    warning: "bg-warning text-foreground",
  };
  return (
    <div className="card-base card-hover p-5">
      <div className="flex items-center gap-4">
        <div className={`grid h-16 w-16 shrink-0 place-items-center rounded-2xl ${tones[tone]}`}>
          <Icon className="h-8 w-8" />
        </div>
        <div className="min-w-0 flex-1">
          <div className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
            {label}
          </div>
          <div className="mt-1 text-3xl font-bold tracking-tight tabular-nums">{value}</div>
          <div className={`mt-0.5 text-xs font-medium ${trend === "up" ? "text-success" : "text-brand"}`}>
            {delta} <span className="text-muted-foreground font-normal">em relação ao mês anterior</span>
          </div>
        </div>
      </div>
    </div>
  );
}

function Panel({ title, info, children, action }: { title: string; info?: boolean; children: React.ReactNode; action?: React.ReactNode }) {
  return (
    <div className="card-base card-hover p-5">
      <div className="mb-3 flex items-center justify-between">
        <div className="flex items-center gap-1.5">
          <h3 className="text-[11px] font-bold uppercase tracking-[0.12em] text-muted-foreground">{title}</h3>
          {info && <Info className="h-3.5 w-3.5 text-muted-foreground/60" />}
        </div>
        {action}
      </div>
      {children}
    </div>
  );
}

function Gauge({ value, max = 100, label, color = "var(--brand)" }: { value: number; max?: number; label: string; color?: string }) {
  const pct = Math.min(1, value / max);
  const r = 70, cx = 90, cy = 80;
  const start = Math.PI, end = 0;
  const a = start - pct * (start - end);
  const x = cx + r * Math.cos(a);
  const y = cy - r * Math.sin(a);
  const arc = `M ${cx - r} ${cy} A ${r} ${r} 0 0 1 ${x} ${y}`;
  const bg = `M ${cx - r} ${cy} A ${r} ${r} 0 0 1 ${cx + r} ${cy}`;
  return (
    <div className="flex flex-col items-center">
      <svg viewBox="0 0 180 100" className="w-full max-w-[200px]">
        <path d={bg} fill="none" stroke="oklch(0.92 0.005 270)" strokeWidth="14" strokeLinecap="round" />
        <path d={arc} fill="none" stroke={color} strokeWidth="14" strokeLinecap="round" />
        <circle cx={x} cy={y} r="6" fill={color} />
      </svg>
      <div className="-mt-2 flex w-full max-w-[200px] justify-between text-[10px] text-muted-foreground">
        <span>0%</span><span>{label}</span><span>{max}%</span>
      </div>
    </div>
  );
}

function StarRating({ value }: { value: number }) {
  const full = Math.floor(value);
  const half = value - full >= 0.5;
  return (
    <div className="flex gap-0.5">
      {Array.from({ length: 5 }).map((_, i) => {
        const fill = i < full ? "var(--brand)" : i === full && half ? "url(#half)" : "transparent";
        return (
          <svg key={i} viewBox="0 0 24 24" className="h-6 w-6" fill={fill} stroke="var(--brand)" strokeWidth="1.5">
            <defs>
              <linearGradient id="half">
                <stop offset="50%" stopColor="var(--brand)" />
                <stop offset="50%" stopColor="transparent" />
              </linearGradient>
            </defs>
            <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" strokeLinejoin="round" />
          </svg>
        );
      })}
    </div>
  );
}

function DashboardPage() {
  return DashboardPageInner();
}

function Shortcut({
  to, icon: Icon, title, desc, tone,
}: {
  to: string; icon: typeof PlusCircle; title: string; desc: string;
  tone: "brand" | "info" | "warning" | "dark";
}) {
  const tones = {
    brand: "bg-brand text-brand-foreground",
    info: "bg-info text-white",
    warning: "bg-warning text-foreground",
    dark: "bg-foreground text-background",
  };
  return (
    <Link to={to} className="card-base card-hover flex items-center gap-3 p-4">
      <div className={`grid h-12 w-12 shrink-0 place-items-center rounded-xl ${tones[tone]}`}>
        <Icon className="h-6 w-6" />
      </div>
      <div className="min-w-0">
        <div className="text-sm font-bold">{title}</div>
        <div className="truncate text-xs text-muted-foreground">{desc}</div>
      </div>
    </Link>
  );
}

function DashboardPageInner() {
  const demands = useStore((s) => s.demands);
  const unread = useUnreadCount();

  // tick every minute to refresh SLA countdowns
  const [, setTick] = useState(0);
  useEffect(() => {
    const i = setInterval(() => setTick((t) => t + 1), 60000);
    return () => clearInterval(i);
  }, []);

  const slaRisk = useMemo(() => {
    return demands
      .filter((d) => d.status !== "Concluído" && d.status !== "Cancelado")
      .map((d) => ({ d, sla: slaInfo(d) }))
      .filter((x) => x.sla.atRisk || x.sla.breached)
      .sort((a, b) => (b.sla.breached ? 1 : 0) - (a.sla.breached ? 1 : 0) || b.sla.pct - a.sla.pct)
      .slice(0, 5);
  }, [demands]);

  const myPending = demands.filter((d) => d.status === "Aberto" || d.status === "Em andamento").length;
  const overdue = demands.filter((d) => slaInfo(d).breached).length;

  return (
    <AppShell>
      <PageHeader
        title="Dashboard"
        subtitle="Visão geral dos indicadores de desempenho"
        right={
          <>
            <button className="inline-flex items-center gap-2 rounded-lg border border-border bg-card px-3.5 py-2 text-sm font-medium shadow-sm hover:bg-muted">
              <Calendar className="h-4 w-4 text-muted-foreground" /> 01/05/2025 - 31/05/2025
            </button>
            <button className="inline-flex items-center gap-2 rounded-lg border border-brand/30 bg-accent px-3.5 py-2 text-sm font-medium text-brand hover:bg-brand/10">
              <FileBarChart className="h-4 w-4" /> Relatórios
            </button>
          </>
        }
      />

      <div className="space-y-5 px-4 pb-10 sm:px-6 lg:px-8">
        {/* Atalhos rápidos */}
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          <Shortcut to="/solicitar" icon={PlusCircle} title="Nova Solicitação" desc="Abrir um novo chamado" tone="brand" />
          <Shortcut to="/meus-chamados" icon={Inbox} title="Meus Pendentes" desc={`${myPending} em aberto`} tone="info" />
          <Shortcut to="/chamados" icon={AlertTriangle} title="Em Atraso" desc={`${overdue} fora do SLA`} tone="warning" />
          <Shortcut to="/notificacoes" icon={Bell} title="Notificações" desc={`${unread} não lidas`} tone="dark" />
        </div>

        {/* Row 1 — KPIs */}
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          <Kpi icon={FolderOpen} label="Demandas Abertas" value="1.248" delta="+12%" trend="up" tone="brand" />
          <Kpi icon={Clock} label="Em Andamento" value="512" delta="-8%" trend="down" tone="dark" />
          <Kpi icon={CheckCircle2} label="Concluídas" value="2.187" delta="+15%" trend="up" tone="success" />
          <Kpi icon={AlertTriangle} label="Em Atraso" value="142" delta="-5%" trend="up" tone="warning" />
        </div>

        {/* SLA tempo real */}
        <div className="card-base p-5">
          <div className="mb-3 flex items-center gap-2">
            <div className="grid h-8 w-8 place-items-center rounded-lg bg-warning/15 text-warning">
              <Timer className="h-4 w-4" />
            </div>
            <div>
              <h3 className="text-sm font-bold">SLA — Atenção Imediata</h3>
              <p className="text-xs text-muted-foreground">Chamados com prazo próximo de vencer ou já vencidos. Atualiza em tempo real.</p>
            </div>
            <span className="ml-auto inline-flex items-center gap-1 rounded-full bg-brand/10 px-2.5 py-1 text-xs font-bold text-brand">
              <Zap className="h-3 w-3" /> {slaRisk.length} em risco
            </span>
          </div>
          {slaRisk.length === 0 ? (
            <div className="rounded-lg border border-dashed border-border p-6 text-center text-sm text-muted-foreground">
              Nenhum chamado em risco no momento. 🎉
            </div>
          ) : (
            <ul className="divide-y divide-border">
              {slaRisk.map(({ d, sla }) => (
                <li key={d.id}>
                  <Link
                    to="/chamados/$id"
                    params={{ id: d.id }}
                    className="flex items-center gap-3 py-3 hover:bg-muted/30"
                  >
                    <span className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ background: sla.color }} />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2 text-xs text-muted-foreground">
                        <span className="font-semibold tabular-nums">{d.protocol}</span>
                        <span className="truncate">· {d.sector}</span>
                      </div>
                      <div className="truncate text-sm font-medium">{d.title}</div>
                    </div>
                    <span className="shrink-0 text-xs font-bold tabular-nums" style={{ color: sla.color }}>
                      {sla.breached ? "VENCIDO" : sla.remaining}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Row 2 — Strategic */}
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          <Panel title="Demandas Dentro do SLA" info>
            <div className="text-3xl font-bold text-brand">92,4%</div>
            <div className="mt-1 text-[11px] text-success font-medium">+6,2% em relação ao mês anterior</div>
            <div className="mt-3 h-[160px]">
              <ResponsiveContainer>
                <PieChart>
                  <Pie data={[{ v: 92.4 }, { v: 7.6 }]} dataKey="v" innerRadius={48} outerRadius={68} startAngle={90} endAngle={-270} stroke="none">
                    <Cell fill="var(--brand)" />
                    <Cell fill="oklch(0.92 0.005 270)" />
                  </Pie>
                </PieChart>
              </ResponsiveContainer>
              <div className="-mt-[100px] text-center text-2xl font-bold">92,4%</div>
            </div>
          </Panel>

          <Panel title="Tempo Médio de Resposta" info>
            <div className="text-3xl font-bold">1h 24m</div>
            <div className="mt-1 text-[11px] text-success font-medium">-18% em relação ao mês anterior</div>
            <div className="mt-3 h-[160px]">
              <ResponsiveContainer>
                <BarChart data={respData}>
                  <XAxis dataKey="m" axisLine={false} tickLine={false} tick={{ fontSize: 11, fill: "var(--muted-foreground)" }} />
                  <Bar dataKey="v" fill="var(--brand)" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </Panel>

          <Panel title="Tempo Médio de Resolução" info>
            <div className="text-3xl font-bold">8h 37m</div>
            <div className="mt-1 text-[11px] text-success font-medium">-14% em relação ao mês anterior</div>
            <div className="mt-3 h-[160px]">
              <ResponsiveContainer>
                <BarChart data={resolData}>
                  <XAxis dataKey="m" axisLine={false} tickLine={false} tick={{ fontSize: 11, fill: "var(--muted-foreground)" }} />
                  <Bar dataKey="v" fill="var(--foreground)" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </Panel>

          <Panel title="Volume de Demandas" info>
            <div className="text-3xl font-bold">3.947</div>
            <div className="mt-1 text-[11px] text-success font-medium">+10% em relação ao mês anterior</div>
            <div className="mt-3 h-[160px]">
              <ResponsiveContainer>
                <AreaChart data={volumeData}>
                  <defs>
                    <linearGradient id="vol" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="var(--brand)" stopOpacity={0.35} />
                      <stop offset="100%" stopColor="var(--brand)" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <XAxis dataKey="m" axisLine={false} tickLine={false} tick={{ fontSize: 11, fill: "var(--muted-foreground)" }} />
                  <Area type="monotone" dataKey="v" stroke="var(--brand)" strokeWidth={2.5} fill="url(#vol)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </Panel>
        </div>

        {/* Row 3 — Quality */}
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          <Panel title="Taxa de Retrabalho" info>
            <div className="text-3xl font-bold text-brand">4,6%</div>
            <div className="mt-1 text-[11px] text-success font-medium">-1,3% em relação ao mês anterior</div>
            <div className="mt-4"><Gauge value={4.6} max={15} label="" color="var(--brand)" /></div>
          </Panel>
          <Panel title="Satisfação dos Usuários" info>
            <div className="text-3xl font-bold">4,6 <span className="text-lg text-muted-foreground">/ 5</span></div>
            <div className="mt-1 text-[11px] text-success font-medium">+0,4 em relação ao mês anterior</div>
            <div className="mt-6 flex flex-col items-center gap-2"><StarRating value={4.6} /><div className="text-xs text-muted-foreground">Baseado em 582 avaliações</div></div>
          </Panel>
          <Panel title="Qualidade do Atendimento" info>
            <div className="text-3xl font-bold">4,7 <span className="text-lg text-muted-foreground">/ 5</span></div>
            <div className="mt-1 text-[11px] text-success font-medium">+0,3 em relação ao mês anterior</div>
            <div className="mt-6 flex flex-col items-center gap-2"><StarRating value={4.7} /><div className="text-xs text-muted-foreground">Baseado em 582 avaliações</div></div>
          </Panel>
          <Panel title="Horas Improdutivas Evitadas" info>
            <div className="text-3xl font-bold">306h</div>
            <div className="mt-1 text-[11px] text-success font-medium">+22% em relação ao mês anterior</div>
            <div className="mt-4"><Gauge value={306} max={500} label="" color="var(--brand)" /></div>
          </Panel>
        </div>

        {/* Row 4 — Management */}
        <div className="grid gap-4 xl:grid-cols-12">
          <Panel title="Volume de Demandas por Setor" info>
            <div className="grid grid-cols-2 items-center gap-4">
              <div className="relative h-[220px]">
                <ResponsiveContainer>
                  <PieChart>
                    <Pie data={sectorData} dataKey="value" innerRadius={55} outerRadius={90} stroke="none">
                      {sectorData.map((s, i) => <Cell key={i} fill={s.color} />)}
                    </Pie>
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="space-y-2.5">
                {sectorData.map((s) => {
                  const total = sectorData.reduce((a, b) => a + b.value, 0);
                  const pct = ((s.value / total) * 100).toFixed(1);
                  return (
                    <div key={s.name} className="flex items-center gap-2 text-xs">
                      <span className="h-2.5 w-2.5 rounded-full" style={{ background: s.color }} />
                      <span className="flex-1 truncate text-foreground">{s.name}</span>
                      <span className="tabular-nums font-medium">{s.value.toLocaleString("pt-BR")} ({pct}%)</span>
                    </div>
                  );
                })}
              </div>
            </div>
          </Panel>

          <div className="xl:col-span-5">
          <Panel title="Evolução dos Principais Indicadores" info>
            <div className="h-[260px]">
              <ResponsiveContainer>
                <LineChart data={evolData}>
                  <XAxis dataKey="m" axisLine={false} tickLine={false} tick={{ fontSize: 11, fill: "var(--muted-foreground)" }} />
                  <YAxis hide />
                  <Tooltip contentStyle={{ borderRadius: 8, fontSize: 12, border: "1px solid var(--border)" }} />
                  <Legend iconType="circle" wrapperStyle={{ fontSize: 11 }} />
                  <Line type="monotone" name="Dentro do SLA (%)" dataKey="sla" stroke="var(--brand)" strokeWidth={2.5} dot={{ r: 3 }} />
                  <Line type="monotone" name="Tempo médio de resposta (h)" dataKey="resp" stroke="var(--foreground)" strokeWidth={2.5} dot={{ r: 3 }} />
                  <Line type="monotone" name="Tempo médio de resolução (h)" dataKey="resol" stroke="#94a3b8" strokeWidth={2.5} dot={{ r: 3 }} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </Panel>
          </div>

          <div className="xl:col-span-4 space-y-4">
            <Panel title="Resumo Operacional">
              <ul className="divide-y divide-border">
                {[
                  ["SLA Atual", "92,4%"],
                  ["Demandas em atraso", "142"],
                  ["Tempo médio de resposta", "1h 24m"],
                  ["Qualidade do atendimento", "4,7 / 5"],
                  ["Satisfação dos usuários", "4,6 / 5"],
                ].map(([k, v]) => (
                  <li key={k} className="flex items-center justify-between py-2.5 text-sm">
                    <span className="text-muted-foreground">{k}</span>
                    <span className="font-bold text-brand tabular-nums">{v}</span>
                  </li>
                ))}
              </ul>
            </Panel>

            <Panel title="Metas do Mês">
              <div className="space-y-3.5">
                {[
                  { l: "Dentro do SLA", t: "≥ 90%", v: "92,4%", p: 92 },
                  { l: "Tempo de resposta", t: "≤ 2h", v: "1h 24m", p: 88 },
                  { l: "Tempo de resolução", t: "≤ 10h", v: "8h 37m", p: 86 },
                  { l: "Satisfação", t: "≥ 4,5", v: "4,6", p: 92 },
                ].map((g) => (
                  <div key={g.l}>
                    <div className="mb-1 flex items-center justify-between text-xs">
                      <span className="text-foreground">{g.l}</span>
                      <span className="tabular-nums text-muted-foreground">{g.t}</span>
                      <span className="font-bold text-brand tabular-nums">{g.v}</span>
                    </div>
                    <div className="h-2 overflow-hidden rounded-full bg-muted">
                      <div className="h-full rounded-full bg-brand" style={{ width: `${g.p}%` }} />
                    </div>
                  </div>
                ))}
              </div>
            </Panel>
          </div>
        </div>

        <div className="flex items-center justify-center gap-2 pt-2 text-xs text-muted-foreground">
          <Star className="h-3 w-3" /> Dados atualizados em 31/05/2025 às 23:59
        </div>
      </div>
    </AppShell>
  );
}
