import { createFileRoute, Link } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { AppShell, PageHeader } from "@/components/AppShell";
import { useStore } from "@/store/demands";
import {
  STATUSES,
  priorityTone,
  slaInfo,
  statusTone,
} from "@/lib/demand-utils";
import type { Demand, DemandStatus } from "@/types/demand";
import {
  Plus,
  Search,
  Filter,
  Inbox,
  Clock3,
  Hourglass,
  CheckCircle2,
  Star,
} from "lucide-react";

export const Route = createFileRoute("/meus-chamados")({
  head: () => ({
    meta: [
      { title: "Meus Chamados · IT Universe" },
      {
        name: "description",
        content: "Acompanhe as solicitações que você abriu.",
      },
    ],
  }),
  component: MeusChamadosPage,
});

function MeusChamadosPage() {
  const currentUser = useStore((s) => s.currentUser);
  const all = useStore((s) => s.demands);
  const [q, setQ] = useState("");
  const [statusF, setStatusF] = useState<string>("");

  const mine = useMemo(
    () => all.filter((d) => d.requester.name === currentUser.name),
    [all, currentUser.name]
  );

  const filtered = useMemo(() => {
    return mine.filter((d) => {
      if (statusF && d.status !== statusF) return false;
      if (q) {
        const s = `${d.protocol} ${d.title} ${d.category} ${d.subcategory}`.toLowerCase();
        if (!s.includes(q.toLowerCase())) return false;
      }
      return true;
    });
  }, [mine, statusF, q]);

  const counts = useMemo(() => {
    const c: Record<DemandStatus, number> = {
      Aberto: 0,
      "Em andamento": 0,
      Aguardando: 0,
      Concluído: 0,
      Cancelado: 0,
    };
    for (const d of mine) c[d.status]++;
    return c;
  }, [mine]);

  return (
    <AppShell>
      <PageHeader
        title="Meus Chamados"
        subtitle="Acompanhe as solicitações que você abriu."
        right={
          <Link
            to="/solicitar"
            className="inline-flex items-center gap-2 rounded-lg bg-brand px-3.5 py-2 text-sm font-semibold text-brand-foreground shadow-sm hover:bg-brand/90"
          >
            <Plus className="h-4 w-4" /> Nova Solicitação
          </Link>
        }
      />

      <div className="space-y-5 px-4 pb-10 sm:px-6 lg:px-8">
        <div className="grid gap-4 md:grid-cols-4">
          <SummaryCard
            label="Em aberto"
            value={counts["Aberto"]}
            icon={Inbox}
            color="var(--info)"
          />
          <SummaryCard
            label="Em andamento"
            value={counts["Em andamento"]}
            icon={Clock3}
            color="var(--warning)"
          />
          <SummaryCard
            label="Aguardando"
            value={counts["Aguardando"]}
            icon={Hourglass}
            color="#a78bfa"
          />
          <SummaryCard
            label="Concluídos"
            value={counts["Concluído"]}
            icon={CheckCircle2}
            color="var(--success)"
          />
        </div>

        <div className="card-base p-4">
          <div className="flex flex-wrap items-center gap-2">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <input
                value={q}
                onChange={(e) => setQ(e.target.value)}
                className="h-10 w-72 rounded-lg border border-border bg-card pl-9 pr-3 text-sm"
                placeholder="Pesquisar por protocolo, título, categoria..."
              />
            </div>
            <Filter className="ml-2 h-4 w-4 text-muted-foreground" />
            <select
              value={statusF}
              onChange={(e) => setStatusF(e.target.value)}
              className="h-10 rounded-lg border border-border bg-card px-3 text-sm"
            >
              <option value="">Todos os status</option>
              {STATUSES.map((s) => (
                <option key={s}>{s}</option>
              ))}
            </select>
            <span className="ml-auto text-xs text-muted-foreground">
              {filtered.length} de {mine.length} chamados
            </span>
          </div>
        </div>

        <div className="card-base p-2">
          <div className="overflow-hidden rounded-xl border border-border">
            <table className="w-full text-sm">
              <thead className="bg-muted/60 text-xs uppercase tracking-wider text-muted-foreground">
                <tr>
                  {[
                    "Protocolo",
                    "Título",
                    "Categoria",
                    "Prioridade",
                    "Status",
                    "Responsável",
                    "Abertura",
                    "SLA",
                    "Avaliação",
                  ].map((h) => (
                    <th key={h} className="px-3 py-3 text-left font-semibold">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {filtered.map((d) => (
                  <Row key={d.id} d={d} />
                ))}
                {filtered.length === 0 && (
                  <tr>
                    <td
                      colSpan={9}
                      className="px-3 py-12 text-center text-sm text-muted-foreground"
                    >
                      Você ainda não possui chamados aqui.{" "}
                      <Link
                        to="/solicitar"
                        className="font-medium text-brand hover:underline"
                      >
                        Abrir uma nova solicitação
                      </Link>
                      .
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </AppShell>
  );
}

function Row({ d }: { d: Demand }) {
  const pt = priorityTone(d.priority);
  const st = statusTone(d.status);
  const sla = slaInfo(d);
  return (
    <tr className="hover:bg-muted/30">
      <td className="px-3 py-3 font-medium tabular-nums">{d.protocol}</td>
      <td className="px-3 py-3">
        <Link
          to="/chamados/$id"
          params={{ id: d.id }}
          className="hover:text-brand"
        >
          {d.title}
        </Link>
      </td>
      <td className="px-3 py-3 text-muted-foreground">
        {d.category} · {d.subcategory}
      </td>
      <td className="px-3 py-3">
        <span
          className={`rounded-md px-2 py-0.5 text-xs font-medium ${pt.bg} ${pt.text}`}
        >
          {d.priority}
        </span>
      </td>
      <td className="px-3 py-3">
        <span
          className={`rounded-md px-2 py-0.5 text-xs font-medium ${st.bg} ${st.text}`}
        >
          {d.status}
        </span>
      </td>
      <td className="px-3 py-3">
        {d.assignee?.name ?? (
          <span className="text-muted-foreground">—</span>
        )}
      </td>
      <td className="px-3 py-3 text-muted-foreground tabular-nums">
        {new Date(d.createdAt).toLocaleDateString("pt-BR")}
      </td>
      <td className="px-3 py-3">
        <span
          className="text-xs font-medium"
          style={{ color: sla.color }}
        >
          {sla.remaining}
        </span>
      </td>
      <td className="px-3 py-3">
        {d.status === "Concluído" ? (
          d.rating ? (
            <span className="inline-flex items-center gap-1 text-warning">
              {Array.from({ length: d.rating.overall }).map((_, i) => (
                <Star key={i} className="h-3.5 w-3.5 fill-current" />
              ))}
            </span>
          ) : (
            <Link
              to="/chamados/$id"
              params={{ id: d.id }}
              className="text-xs font-medium text-brand hover:underline"
            >
              Avaliar
            </Link>
          )
        ) : (
          <span className="text-xs text-muted-foreground">—</span>
        )}
      </td>
    </tr>
  );
}

function SummaryCard({
  label,
  value,
  icon: Icon,
  color,
}: {
  label: string;
  value: number;
  icon: typeof Inbox;
  color: string;
}) {
  return (
    <div className="card-base p-5">
      <div className="flex items-center justify-between">
        <div>
          <div className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
            {label}
          </div>
          <div className="mt-1 text-3xl font-bold tabular-nums">{value}</div>
        </div>
        <div
          className="grid h-11 w-11 place-items-center rounded-full"
          style={{ background: `color-mix(in oklab, ${color} 14%, transparent)`, color }}
        >
          <Icon className="h-5 w-5" />
        </div>
      </div>
    </div>
  );
}
