import { createFileRoute, Link } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { AppShell, PageHeader } from "@/components/AppShell";
import { useStore } from "@/store/demands";
import { Trophy, Medal, ArrowLeft, Zap, Star, Activity, ShieldCheck } from "lucide-react";

export const Route = createFileRoute("/relatorios/leaderboard")({
  head: () => ({
    meta: [
      { title: "Leaderboard · Relatórios · IT Universe" },
      { name: "description", content: "Ranking de analistas por produtividade, SLA e satisfação." },
    ],
  }),
  component: LeaderboardPage,
});

type Row = {
  name: string;
  initials: string;
  resolved: number;
  avgHours: number;
  slaPct: number;
  rating: number;
  score: number;
};

function LeaderboardPage() {
  const demands = useStore((s) => s.demands);
  const [period, setPeriod] = useState<"30" | "90" | "365" | "all">("90");
  const [sector, setSector] = useState<string>("");

  const sectors = useMemo(
    () => Array.from(new Set(demands.map((d) => d.sector))).sort(),
    [demands],
  );

  const rows: Row[] = useMemo(() => {
    const now = Date.now();
    const cutoff = period === "all" ? 0 : now - parseInt(period) * 86400000;
    const map = new Map<string, { name: string; initials: string; res: number; sla: number; total: number; sumH: number; sumR: number; nR: number }>();
    for (const d of demands) {
      if (!d.assignee) continue;
      if (sector && d.sector !== sector) continue;
      if (new Date(d.createdAt).getTime() < cutoff) continue;
      const key = d.assignee.name;
      const row = map.get(key) ?? { name: key, initials: d.assignee.initials, res: 0, sla: 0, total: 0, sumH: 0, sumR: 0, nR: 0 };
      row.total++;
      if (d.status === "Concluído") {
        row.res++;
        const hrs = (new Date(d.updatedAt).getTime() - new Date(d.createdAt).getTime()) / 3600000;
        row.sumH += hrs;
        if (hrs <= d.slaTotalHours) row.sla++;
      }
      if (d.rating?.overall) { row.sumR += d.rating.overall; row.nR++; }
      map.set(key, row);
    }
    const list: Row[] = Array.from(map.values()).map((r) => {
      const avg = r.res > 0 ? r.sumH / r.res : 0;
      const slaPct = r.res > 0 ? (r.sla / r.res) * 100 : 0;
      const rating = r.nR > 0 ? r.sumR / r.nR : 0;
      // composite score: produtividade + SLA + satisfação
      const score = r.res * 10 + slaPct + rating * 20 - avg * 0.5;
      return { name: r.name, initials: r.initials, resolved: r.res, avgHours: avg, slaPct, rating, score };
    });
    return list.sort((a, b) => b.score - a.score);
  }, [demands, period, sector]);

  const top3 = rows.slice(0, 3);
  const podiumOrder = top3.length === 3 ? [top3[1], top3[0], top3[2]] : top3;
  const medalColors = ["#c0c0c0", "#facc15", "#cd7f32"]; // silver, gold, bronze

  const fastest = [...rows].filter((r) => r.resolved > 0).sort((a, b) => a.avgHours - b.avgHours)[0];
  const topRated = [...rows].filter((r) => r.rating > 0).sort((a, b) => b.rating - a.rating)[0];
  const topVolume = [...rows].sort((a, b) => b.resolved - a.resolved)[0];

  return (
    <AppShell>
      <PageHeader
        title="Leaderboard de Analistas"
        subtitle="Ranking por produtividade, SLA e satisfação"
        right={
          <Link to="/relatorios" className="inline-flex items-center gap-2 rounded-lg border border-border bg-card px-3.5 py-2 text-sm font-medium hover:bg-muted">
            <ArrowLeft className="h-4 w-4" /> Relatórios
          </Link>
        }
      />

      <div className="space-y-5 px-4 pb-10 sm:px-6 lg:px-8">
        {/* Filtros */}
        <div className="card-base flex flex-wrap items-center gap-2 p-4">
          <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Período:</span>
          {([
            ["30", "30 dias"], ["90", "Trimestre"], ["365", "Ano"], ["all", "Tudo"],
          ] as const).map(([k, l]) => (
            <button key={k} onClick={() => setPeriod(k)} className={`rounded-full px-3 py-1.5 text-xs font-medium ${period === k ? "bg-brand text-brand-foreground" : "border border-border hover:bg-muted"}`}>
              {l}
            </button>
          ))}
          <select value={sector} onChange={(e) => setSector(e.target.value)} className="ml-auto h-9 rounded-lg border border-border bg-card px-3 text-sm">
            <option value="">Todos os setores</option>
            {sectors.map((s) => <option key={s}>{s}</option>)}
          </select>
        </div>

        {rows.length === 0 ? (
          <div className="card-base p-10 text-center text-muted-foreground">Sem dados para os filtros selecionados.</div>
        ) : (
          <>
            {/* Pódio */}
            <div className="card-base p-6">
              <h2 className="mb-5 text-center text-sm font-bold uppercase tracking-wider text-muted-foreground">🏆 Pódio</h2>
              <div className="grid items-end gap-4 sm:grid-cols-3">
                {podiumOrder.map((r, idx) => {
                  const rank = top3.length === 3 ? [2, 1, 3][idx] : idx + 1;
                  const height = rank === 1 ? "h-44" : rank === 2 ? "h-36" : "h-28";
                  const color = medalColors[rank - 1];
                  return (
                    <div key={r.name} className="flex flex-col items-center">
                      <div className="grid h-16 w-16 place-items-center rounded-full text-lg font-bold text-white shadow-lg" style={{ background: color }}>
                        {r.initials}
                      </div>
                      <div className="mt-2 text-center">
                        <div className="text-sm font-bold">{r.name}</div>
                        <div className="text-xs text-muted-foreground">{r.resolved} resolvidos · {r.slaPct.toFixed(0)}% SLA</div>
                      </div>
                      <div className={`mt-3 w-full rounded-t-xl ${height} flex items-start justify-center pt-3`} style={{ background: `color-mix(in oklab, ${color} 25%, var(--card))` }}>
                        <div className="grid h-9 w-9 place-items-center rounded-full bg-card text-base font-bold" style={{ color }}>
                          {rank}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Badges */}
            <div className="grid gap-3 sm:grid-cols-3">
              {fastest && <BadgeCard icon={Zap} color="var(--info)" title="Mais rápido" name={fastest.name} value={`${fastest.avgHours.toFixed(1)}h médias`} />}
              {topRated && <BadgeCard icon={Star} color="var(--warning)" title="Melhor avaliado" name={topRated.name} value={`${topRated.rating.toFixed(2)} ★`} />}
              {topVolume && <BadgeCard icon={Activity} color="var(--success)" title="Maior volume" name={topVolume.name} value={`${topVolume.resolved} chamados`} />}
            </div>

            {/* Tabela */}
            <div className="card-base p-2">
              <div className="overflow-x-auto rounded-xl border border-border">
                <table className="w-full text-sm">
                  <thead className="bg-muted/60 text-xs uppercase tracking-wider text-muted-foreground">
                    <tr>
                      <th className="px-4 py-3 text-left font-semibold">#</th>
                      <th className="px-4 py-3 text-left font-semibold">Analista</th>
                      <th className="px-4 py-3 text-right font-semibold">Resolvidos</th>
                      <th className="px-4 py-3 text-right font-semibold">Tempo médio</th>
                      <th className="px-4 py-3 text-right font-semibold">% SLA</th>
                      <th className="px-4 py-3 text-right font-semibold">Avaliação</th>
                      <th className="px-4 py-3 text-right font-semibold">Score</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {rows.map((r, i) => (
                      <tr key={r.name} className="hover:bg-muted/30">
                        <td className="px-4 py-3">
                          {i < 3 ? <Medal className="h-4 w-4" style={{ color: medalColors[i] }} /> : <span className="text-muted-foreground">{i + 1}</span>}
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-2">
                            <span className="grid h-8 w-8 place-items-center rounded-full bg-brand/15 text-xs font-bold text-brand">{r.initials}</span>
                            <span className="font-medium">{r.name}</span>
                          </div>
                        </td>
                        <td className="px-4 py-3 text-right tabular-nums">{r.resolved}</td>
                        <td className="px-4 py-3 text-right tabular-nums text-muted-foreground">{r.avgHours.toFixed(1)}h</td>
                        <td className="px-4 py-3 text-right tabular-nums"><span className="inline-flex items-center gap-1"><ShieldCheck className="h-3 w-3 text-success" />{r.slaPct.toFixed(0)}%</span></td>
                        <td className="px-4 py-3 text-right tabular-nums">{r.rating > 0 ? `${r.rating.toFixed(2)} ★` : "—"}</td>
                        <td className="px-4 py-3 text-right font-bold tabular-nums text-brand">{r.score.toFixed(0)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </>
        )}
      </div>
    </AppShell>
  );
}

function BadgeCard({ icon: Icon, color, title, name, value }: { icon: typeof Trophy; color: string; title: string; name: string; value: string }) {
  return (
    <div className="card-base p-4">
      <div className="flex items-center gap-3">
        <div className="grid h-10 w-10 place-items-center rounded-lg" style={{ background: `color-mix(in oklab, ${color} 14%, transparent)`, color }}>
          <Icon className="h-5 w-5" />
        </div>
        <div className="min-w-0">
          <div className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">{title}</div>
          <div className="truncate text-sm font-bold">{name}</div>
          <div className="text-xs text-muted-foreground">{value}</div>
        </div>
      </div>
    </div>
  );
}