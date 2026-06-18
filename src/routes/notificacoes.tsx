import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { AppShell, PageHeader } from "@/components/AppShell";
import { useStore } from "@/store/demands";
import {
  Search,
  CheckCheck,
  RotateCw,
  FilePlus2,
  UserCheck,
  RefreshCw,
  Clock,
  CheckCircle2,
  MessageSquare,
  X,
  Info,
  ExternalLink,
  Trash2,
  Bell,
} from "lucide-react";
import type { Notification } from "@/types/demand";

export const Route = createFileRoute("/notificacoes")({
  head: () => ({
    meta: [
      { title: "Notificações · IT Universe" },
      { name: "description", content: "Acompanhe alertas e atualizações." },
    ],
  }),
  component: NotificacoesPage,
});

const ICONS: Record<Notification["kind"], { i: typeof Bell; c: string }> = {
  "Chamado criado": { i: FilePlus2, c: "var(--info)" },
  "Chamado atribuído": { i: UserCheck, c: "var(--success)" },
  "Novo comentário": { i: MessageSquare, c: "var(--info)" },
  "Alteração de status": { i: RefreshCw, c: "var(--warning)" },
  "Prazo próximo do vencimento": { i: Clock, c: "var(--warning)" },
  "SLA vencido": { i: Clock, c: "var(--brand)" },
  "Chamado concluído": { i: CheckCircle2, c: "var(--success)" },
  Transferência: { i: RefreshCw, c: "var(--info)" },
};

function groupOf(iso: string) {
  const ms = Date.now() - new Date(iso).getTime();
  if (ms < 86400000) return "Hoje";
  if (ms < 86400000 * 2) return "Ontem";
  if (ms < 86400000 * 7) return "Últimos 7 dias";
  return "Mais antigas";
}

function NotificacoesPage() {
  const navigate = useNavigate();
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  const notifications = useStore((s) => s.notifications);
  const demands = useStore((s) => s.demands);
  const markRead = useStore((s) => s.markRead);
  const markAllRead = useStore((s) => s.markAllRead);
  const del = useStore((s) => s.deleteNotification);

  const [tab, setTab] = useState<"todas" | "nao" | "lidas">("todas");
  const [q, setQ] = useState("");
  const [typeF, setTypeF] = useState("");
  const [selectedId, setSelectedId] = useState<string | null>(notifications[0]?.id ?? null);

  const filtered = useMemo(() => {
    return notifications.filter((n) => {
      if (tab === "nao" && n.read) return false;
      if (tab === "lidas" && !n.read) return false;
      if (typeF && n.kind !== typeF) return false;
      if (q) {
        const s = `${n.title} ${n.description} ${n.meta ?? ""}`.toLowerCase();
        if (!s.includes(q.toLowerCase())) return false;
      }
      return true;
    });
  }, [notifications, tab, typeF, q]);

  const groups = useMemo(() => {
    const out: Record<string, Notification[]> = { Hoje: [], Ontem: [], "Últimos 7 dias": [], "Mais antigas": [] };
    for (const n of filtered) out[groupOf(n.createdAt)].push(n);
    return out;
  }, [filtered]);

  const selected = notifications.find((n) => n.id === selectedId) ?? null;
  const selectedDemand = selected?.demandId ? demands.find((d) => d.id === selected.demandId) : undefined;
  const unreadCount = notifications.filter((n) => !n.read).length;
  const readCount = notifications.length - unreadCount;

  return (
    <AppShell>
      <PageHeader title="Notificações" subtitle="Acompanhe alertas e atualizações sobre seus chamados e atividades." />

      <div className="space-y-5 px-4 pb-10 sm:px-6 lg:px-8">
        <div className="card-base p-5">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border">
            <div className="flex gap-4">
              {[
                { k: "todas", l: "Todas", n: notifications.length },
                { k: "nao", l: "Não lidas", n: unreadCount },
                { k: "lidas", l: "Lidas", n: readCount },
              ].map((t) => (
                <button
                  key={t.k}
                  onClick={() => setTab(t.k as typeof tab)}
                  className={`inline-flex items-center gap-2 border-b-2 px-2 pb-3 text-sm font-medium ${tab === t.k ? "border-brand text-brand" : "border-transparent text-muted-foreground hover:text-foreground"}`}
                >
                  {t.l} <span className="rounded-full bg-muted px-1.5 text-[11px]">{t.n}</span>
                </button>
              ))}
            </div>
            <div className="flex gap-2 pb-2">
              <button onClick={markAllRead} className="inline-flex items-center gap-2 rounded-lg border border-border bg-card px-3 py-1.5 text-sm font-medium hover:bg-muted">
                <CheckCheck className="h-4 w-4 text-info" /> Marcar todas como lidas
              </button>
            </div>
          </div>

          <div className="mt-4 flex flex-wrap gap-2">
            <div className="relative flex-1 min-w-[240px]">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <input value={q} onChange={(e) => setQ(e.target.value)} className="h-10 w-full rounded-lg border border-border bg-card pl-9 pr-3 text-sm" placeholder="Buscar notificações..." />
            </div>
            <select value={typeF} onChange={(e) => setTypeF(e.target.value)} className="h-10 rounded-lg border border-border bg-card px-3 text-sm">
              <option value="">Todos os tipos</option>
              {Object.keys(ICONS).map((k) => <option key={k}>{k}</option>)}
            </select>
            <button onClick={() => { setQ(""); setTypeF(""); }} className="inline-flex items-center gap-2 rounded-lg border border-border bg-card px-3 py-2 text-sm font-medium hover:bg-muted">
              <RotateCw className="h-4 w-4" /> Limpar
            </button>
          </div>

          <div className="mt-5 grid gap-5 lg:grid-cols-[1fr_360px]">
            <div>
              {Object.entries(groups).map(([g, items]) =>
                items.length === 0 ? null : (
                  <div key={g} className="mb-5">
                    <div className="mb-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">{g}</div>
                    <ul className="space-y-2">
                      {items.map((n) => {
                        const Icon = ICONS[n.kind].i;
                        const sel = n.id === selectedId;
                        return (
                          <li
                            key={n.id}
                            onClick={() => { setSelectedId(n.id); if (!n.read) markRead(n.id, true); }}
                            className={`flex cursor-pointer items-start gap-3 rounded-xl border p-3.5 transition-colors ${sel ? "border-info/30 bg-info/5" : "border-border bg-card hover:bg-muted/30"}`}
                          >
                            <div className="grid h-10 w-10 shrink-0 place-items-center rounded-full" style={{ background: `color-mix(in oklab, ${ICONS[n.kind].c} 14%, transparent)`, color: ICONS[n.kind].c }}>
                              <Icon className="h-5 w-5" />
                            </div>
                            <div className="flex-1">
                              <div className="flex items-start justify-between gap-3">
                                <div className="font-semibold">{n.title}</div>
                                <span className="shrink-0 text-xs text-muted-foreground tabular-nums" suppressHydrationWarning>
                                  {mounted ? new Date(n.createdAt).toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" }) : ""}
                                </span>
                              </div>
                              <div className="text-sm text-muted-foreground">{n.description}</div>
                              {n.meta && <div className="text-xs text-muted-foreground/80">{n.meta}</div>}
                            </div>
                            {!n.read && <span className="mt-2 h-2 w-2 shrink-0 rounded-full bg-brand" />}
                          </li>
                        );
                      })}
                    </ul>
                  </div>
                )
              )}
              {filtered.length === 0 && <div className="py-10 text-center text-sm text-muted-foreground">Nenhuma notificação.</div>}
            </div>

            <aside className="card-base h-fit p-5">
              {!selected ? (
                <div className="py-10 text-center text-sm text-muted-foreground">Selecione uma notificação para ver os detalhes.</div>
              ) : (
                <>
                  <div className="mb-3 flex items-center justify-between">
                    <h3 className="font-semibold">Detalhes</h3>
                    <button onClick={() => setSelectedId(null)} className="text-muted-foreground hover:text-foreground"><X className="h-4 w-4" /></button>
                  </div>
                  <div className="flex flex-col items-center">
                    <div className="grid h-20 w-20 place-items-center rounded-full" style={{ background: `color-mix(in oklab, ${ICONS[selected.kind].c} 14%, transparent)`, color: ICONS[selected.kind].c }}>
                      {(() => { const I = ICONS[selected.kind].i; return <I className="h-10 w-10" />; })()}
                    </div>
                    <span className={`mt-2 rounded-full px-2.5 py-0.5 text-[11px] font-medium ${selected.read ? "bg-muted text-foreground" : "bg-brand text-brand-foreground"}`}>
                      {selected.read ? "Lida" : "Não lida"}
                    </span>
                  </div>
                  <dl className="mt-4 space-y-3 text-sm">
                    <div><dt className="text-xs uppercase text-muted-foreground">Evento</dt><dd className="font-medium">{selected.title}</dd></div>
                    <div><dt className="text-xs uppercase text-muted-foreground">Descrição</dt><dd>{selected.description}</dd></div>
                    {selected.meta && <div><dt className="text-xs uppercase text-muted-foreground">Informação</dt><dd>{selected.meta}</dd></div>}
                    <div><dt className="text-xs uppercase text-muted-foreground">Data/Hora</dt><dd suppressHydrationWarning>{mounted ? new Date(selected.createdAt).toLocaleString("pt-BR") : ""}</dd></div>
                    {selectedDemand && (
                      <div>
                        <dt className="text-xs uppercase text-muted-foreground mb-1">Chamado relacionado</dt>
                        <dd className="rounded-lg border border-border p-3 text-sm">
                          <div className="font-semibold tabular-nums">{selectedDemand.protocol}</div>
                          <div>{selectedDemand.title}</div>
                          <div className="text-xs text-muted-foreground">{selectedDemand.category} · {selectedDemand.priority}</div>
                        </dd>
                      </div>
                    )}
                  </dl>
                  <div className="mt-4 grid gap-2">
                    {selectedDemand && (
                      <button
                        onClick={() => navigate({ to: "/chamados/$id", params: { id: selectedDemand.id } })}
                        className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-brand py-2.5 text-sm font-semibold text-brand-foreground"
                      >
                        Abrir chamado <ExternalLink className="h-4 w-4" />
                      </button>
                    )}
                    <div className="flex gap-2">
                      <button onClick={() => markRead(selected.id, !selected.read)} className="flex-1 rounded-lg border border-border bg-card py-2 text-xs font-medium hover:bg-muted">
                        Marcar como {selected.read ? "não lida" : "lida"}
                      </button>
                      <button onClick={() => { del(selected.id); setSelectedId(null); }} className="rounded-lg border border-border bg-card px-3 py-2 text-muted-foreground hover:text-brand">
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                </>
              )}
            </aside>
          </div>
        </div>

        <div className="card-base flex items-start gap-3 p-4">
          <Info className="mt-0.5 h-5 w-5 text-info" />
          <div className="text-sm">
            <div className="font-semibold">Notificações atualizadas em tempo real.</div>
            <div className="text-xs text-muted-foreground">Você receberá alertas sobre criação, atribuição, comentários, SLA e encerramento dos chamados.</div>
          </div>
        </div>
      </div>
    </AppShell>
  );
}
