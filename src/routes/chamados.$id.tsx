import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { useState } from "react";
import { AppShell } from "@/components/AppShell";
import { useDemand, useStore } from "@/store/demands";
import {
  STATUSES,
  formatBytes,
  formatDateTime,
  elapsedHuman,
  priorityTone,
  slaInfo,
  statusTone,
} from "@/lib/demand-utils";
import type { CommentKind, Rating } from "@/types/demand";
import {
  ArrowLeft,
  Calendar,
  CheckCircle2,
  ChevronDown,
  Circle,
  Clock,
  Copy,
  FileText,
  History as HistoryIcon,
  Lightbulb,
  Link as LinkIcon,
  MessageSquare,
  Paperclip,
  Plus,
  Send,
  ShieldCheck,
  Trash2,
  UserPlus,
  Upload,
  AlertTriangle,
} from "lucide-react";

export const Route = createFileRoute("/chamados/$id")({
  head: ({ params }) => ({
    meta: [
      { title: `Chamado ${params.id} · IT Universe` },
      { name: "description", content: `Detalhes, SLA e histórico do chamado.` },
    ],
  }),
  component: ChamadoDetalhe,
  notFoundComponent: () => (
    <AppShell>
      <div className="px-8 py-10">
        <h1 className="text-2xl font-bold">Chamado não encontrado</h1>
        <Link to="/chamados" className="mt-3 inline-flex text-sm text-brand hover:underline">Voltar</Link>
      </div>
    </AppShell>
  ),
  errorComponent: ({ error }) => (
    <AppShell>
      <div className="px-8 py-10"><div className="text-sm text-brand">{error.message}</div></div>
    </AppShell>
  ),
});

function ChamadoDetalhe() {
  const { id } = Route.useParams();
  const d = useDemand(id);

  const updateStatus = useStore((s) => s.updateStatus);
  const assignToMe = useStore((s) => s.assignToMe);
  const transferTo = useStore((s) => s.transferTo);
  const addComment = useStore((s) => s.addComment);
  const addAttachment = useStore((s) => s.addAttachment);
  const removeAttachment = useStore((s) => s.removeAttachment);
  const rateDemand = useStore((s) => s.rateDemand);
  const currentUser = useStore((s) => s.currentUser);

  const [tab, setTab] = useState<"detalhes" | "comentarios" | "historico" | "anexos">("detalhes");
  const [statusOpen, setStatusOpen] = useState(false);
  const [transferOpen, setTransferOpen] = useState(false);
  const [transferTarget, setTransferTarget] = useState("");
  const [transferReason, setTransferReason] = useState("");
  const [commentBody, setCommentBody] = useState("");
  const [commentKind, setCommentKind] = useState<CommentKind>("Público");

  if (!d) throw notFound();

  const pt = priorityTone(d.priority);
  const st = statusTone(d.status);
  const sla = slaInfo(d);
  const isRequester =
    d.requester.name === currentUser.name &&
    d.assignee?.name !== currentUser.name;
  const backHref = isRequester ? "/meus-chamados" : "/chamados";

  const handleFiles = (files: FileList | null) => {
    if (!files) return;
    for (const f of Array.from(files)) {
      addAttachment(d.id, {
        id: Math.random().toString(36).slice(2),
        name: f.name,
        size: f.size,
        uploadedAt: new Date().toISOString(),
        uploadedBy: currentUser.name,
      });
    }
  };

  return (
    <AppShell>
      <div className="px-8 pt-7">
        <Link to={backHref} className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground">
          <ArrowLeft className="h-4 w-4" /> {isRequester ? "Voltar para meus chamados" : "Voltar para chamados"}
        </Link>
        <div className="mt-4 flex flex-wrap items-start justify-between gap-3">
          <div>
            <div className="flex items-center gap-3">
              <h1 className="text-3xl font-bold tracking-tight tabular-nums">{d.protocol}</h1>
              <span className={`rounded-md px-2.5 py-1 text-xs font-medium ${st.bg} ${st.text}`}>{d.status}</span>
              <span className={`rounded-md px-2.5 py-1 text-xs font-medium ${pt.bg} ${pt.text}`}>{d.priority}</span>
              {isRequester && (
                <span className="rounded-md bg-info/10 px-2.5 py-1 text-xs font-medium text-info">Visão do Solicitante</span>
              )}
            </div>
            <p className="mt-1 text-sm text-muted-foreground">{d.title}</p>
          </div>
          {!isRequester && (
            <div className="flex gap-2">
              {!d.assignee && (
                <button onClick={() => assignToMe(d.id)} className="inline-flex items-center gap-2 rounded-lg border border-border bg-card px-3.5 py-2 text-sm font-medium">
                  <UserPlus className="h-4 w-4" /> Assumir
                </button>
              )}
              <button onClick={() => setTransferOpen(true)} className="inline-flex items-center gap-2 rounded-lg border border-border bg-card px-3.5 py-2 text-sm font-medium">
                <LinkIcon className="h-4 w-4" /> Transferir
              </button>
              <div className="relative">
                <button onClick={() => setStatusOpen((v) => !v)} className="inline-flex items-center gap-2 rounded-lg bg-brand px-4 py-2 text-sm font-semibold text-brand-foreground">
                  Alterar status <ChevronDown className="h-4 w-4" />
                </button>
                {statusOpen && (
                  <div className="absolute right-0 z-40 mt-1 w-52 overflow-hidden rounded-lg border border-border bg-card shadow-lg">
                    {STATUSES.map((s) => (
                      <button
                        key={s}
                        onClick={() => { updateStatus(d.id, s); setStatusOpen(false); }}
                        className={`block w-full px-3 py-2 text-left text-sm hover:bg-muted ${s === d.status ? "font-semibold text-brand" : ""}`}
                      >
                        {s}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="space-y-5 px-8 py-6 pb-10">
        <div className="card-base p-5">
          <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-5">
            <Field label="Protocolo">
              <button
                onClick={() => navigator.clipboard.writeText(d.protocol)}
                className="inline-flex items-center gap-2 font-bold tabular-nums hover:text-brand"
              >
                {d.protocol} <Copy className="h-3.5 w-3.5 text-muted-foreground" />
              </button>
            </Field>
            <Field label="Solicitante">
              <div className="flex items-center gap-2">
                <div className="grid h-7 w-7 place-items-center rounded-full bg-info/15 text-xs font-semibold text-info">{d.requester.initials}</div>
                <div className="leading-tight">
                  <div className="text-sm font-medium">{d.requester.name}</div>
                  <div className="text-xs text-muted-foreground">{d.requester.email}</div>
                </div>
              </div>
            </Field>
            <Field label="Categoria">
              <div className="text-sm font-medium">{d.category}</div>
              <div className="text-xs text-muted-foreground">{d.subcategory}</div>
            </Field>
            <Field label="Responsável">
              {d.assignee ? (
                <div className="flex items-center gap-2">
                  <div className="grid h-7 w-7 place-items-center rounded-full bg-muted text-xs font-semibold">{d.assignee.initials}</div>
                  <div className="leading-tight">
                    <div className="text-sm font-medium">{d.assignee.name}</div>
                    <div className="text-xs text-muted-foreground">{d.assignee.role}</div>
                  </div>
                </div>
              ) : isRequester ? (
                <span className="text-sm text-muted-foreground">Aguardando atribuição</span>
              ) : (
                <button onClick={() => assignToMe(d.id)} className="text-sm font-medium text-brand hover:underline">
                  Não atribuído — assumir
                </button>
              )}
            </Field>
            <Field label="SLA">
              <div className="flex items-center gap-2 text-sm">
                {sla.breached ? <AlertTriangle className="h-4 w-4 text-brand" /> : <ShieldCheck className="h-4 w-4" style={{ color: sla.color }} />}
                <div>
                  <div className="font-medium" style={{ color: sla.color }}>{sla.remaining}</div>
                  <div className="text-xs text-muted-foreground">{Math.round(sla.pct)}% consumido</div>
                </div>
              </div>
            </Field>
          </div>
          <div className="my-5 border-t border-border" />
          <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-4">
            <Field label="Datas">
              <div className="space-y-1 text-sm">
                <div className="flex items-center gap-2"><Calendar className="h-3.5 w-3.5 text-muted-foreground" /> Abertura: {formatDateTime(d.createdAt)}</div>
                <div className="flex items-center gap-2"><Calendar className="h-3.5 w-3.5 text-muted-foreground" /> Atualização: {formatDateTime(d.updatedAt)}</div>
              </div>
            </Field>
            <Field label="Tempo decorrido">
              <div className="flex items-center gap-2 text-sm"><Clock className="h-4 w-4 text-muted-foreground" /> <span className="font-medium">{elapsedHuman(d.createdAt)}</span></div>
            </Field>
            <Field label="Impacto / Urgência">
              <div className="text-sm">{d.impact} · {d.urgency}</div>
              <div className="text-xs text-muted-foreground">Criticidade: {d.criticality}</div>
            </Field>
            <Field label="Setor / Tipo">
              <div className="text-sm">{d.sector}</div>
              <div className="text-xs text-muted-foreground">{d.type}</div>
            </Field>
          </div>
        </div>

        <div className="flex gap-1 border-b border-border">
          {[
            { k: "detalhes", l: "Detalhes", i: FileText },
            { k: "comentarios", l: "Comentários", i: MessageSquare, badge: d.comments.length },
            { k: "historico", l: "Histórico", i: HistoryIcon, badge: d.history.length },
            { k: "anexos", l: "Anexos", i: Paperclip, badge: d.attachments.length },
          ].map((t) => (
            <button
              key={t.k}
              onClick={() => setTab(t.k as typeof tab)}
              className={`inline-flex items-center gap-2 border-b-2 px-4 py-2.5 text-sm font-medium ${tab === t.k ? "border-brand text-brand" : "border-transparent text-muted-foreground hover:text-foreground"}`}
            >
              <t.i className="h-4 w-4" /> {t.l}
              {t.badge ? <span className="rounded-full bg-muted px-1.5 text-[11px]">{t.badge}</span> : null}
            </button>
          ))}
        </div>

        <div className="grid gap-5 lg:grid-cols-3">
          <div className="lg:col-span-2 space-y-5">
            {tab === "detalhes" && (
              <div className="card-base p-6 space-y-5" style={{ borderLeft: "3px solid var(--brand)" }}>
                <div>
                  <div className="text-xs font-medium uppercase text-muted-foreground">Descrição</div>
                  <p className="mt-1 whitespace-pre-wrap text-sm leading-relaxed">{d.description}</p>
                </div>
                {d.customFields && Object.keys(d.customFields).length > 0 && (
                  <div>
                    <div className="text-xs font-medium uppercase text-muted-foreground">Campos personalizados</div>
                    <dl className="mt-2 grid gap-2 md:grid-cols-2 text-sm">
                      {Object.entries(d.customFields).map(([k, v]) => (
                        <div key={k} className="flex justify-between gap-3 rounded-md bg-muted/40 px-3 py-2">
                          <dt className="text-muted-foreground">{k}</dt>
                          <dd className="font-medium text-right">{v || "—"}</dd>
                        </div>
                      ))}
                    </dl>
                  </div>
                )}
                <div>
                  <div className="text-xs font-medium uppercase text-muted-foreground">Informações técnicas</div>
                  <ul className="mt-2 space-y-1 text-sm">
                    <li><span className="text-muted-foreground">Navegador:</span> Google Chrome</li>
                    <li><span className="text-muted-foreground">Sistema:</span> Windows 11</li>
                    <li><span className="text-muted-foreground">Origem:</span> Plataforma Web</li>
                  </ul>
                </div>
              </div>
            )}

            {tab === "detalhes" && isRequester && d.status === "Concluído" && (
              <RatingPanel
                existing={d.rating}
                onSubmit={(r) => rateDemand(d.id, r)}
              />
            )}

            {tab === "comentarios" && (
              <div className="card-base p-5">
                <div className="rounded-lg border border-border p-3">
                  <textarea
                    value={commentBody}
                    onChange={(e) => setCommentBody(e.target.value)}
                    rows={3}
                    placeholder="Escreva um comentário..."
                    className="w-full resize-none bg-transparent text-sm focus:outline-none"
                  />
                  <div className="mt-2 flex items-center justify-between">
                    <div className="flex gap-1">
                      {(["Público", "Interno", "Nota"] as CommentKind[]).map((k) => (
                        <button
                          key={k}
                          onClick={() => setCommentKind(k)}
                          className={`rounded-md px-2.5 py-1 text-xs font-medium ${commentKind === k ? "bg-brand text-brand-foreground" : "border border-border text-muted-foreground"}`}
                        >
                          {k}
                        </button>
                      ))}
                    </div>
                    <button
                      disabled={!commentBody.trim()}
                      onClick={() => { addComment(d.id, commentBody.trim(), commentKind); setCommentBody(""); }}
                      className="inline-flex items-center gap-2 rounded-lg bg-brand px-3 py-1.5 text-xs font-semibold text-brand-foreground disabled:opacity-50"
                    >
                      <Send className="h-3.5 w-3.5" /> Enviar
                    </button>
                  </div>
                </div>

                <ul className="mt-4 space-y-3">
                  {d.comments.length === 0 && <li className="py-6 text-center text-sm text-muted-foreground">Sem comentários ainda.</li>}
                  {d.comments.map((c) => (
                    <li key={c.id} className="rounded-lg border border-border p-3">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <div className="grid h-7 w-7 place-items-center rounded-full bg-muted text-xs font-semibold">{c.initials}</div>
                          <div className="text-sm font-medium">{c.author}</div>
                          <span className={`rounded-md px-1.5 py-0.5 text-[10px] font-medium ${
                            c.kind === "Interno" ? "bg-warning/15 text-warning" : c.kind === "Nota" ? "bg-info/10 text-info" : "bg-muted text-foreground"
                          }`}>{c.kind}</span>
                        </div>
                        <span className="text-xs text-muted-foreground">{formatDateTime(c.createdAt)}</span>
                      </div>
                      <p className="mt-2 whitespace-pre-wrap text-sm">{c.body}</p>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {tab === "historico" && (
              <div className="card-base p-5">
                <ol className="space-y-3">
                  {d.history.map((h) => (
                    <li key={h.id} className="flex gap-3">
                      <div className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-brand" />
                      <div className="flex-1 border-l border-border pl-4">
                        <div className="flex items-center justify-between">
                          <div className="text-sm font-medium">{h.action}</div>
                          <div className="text-xs text-muted-foreground">{formatDateTime(h.at)}</div>
                        </div>
                        <div className="text-xs text-muted-foreground">por {h.by}{h.detail ? ` — ${h.detail}` : ""}</div>
                      </div>
                    </li>
                  ))}
                </ol>
              </div>
            )}

            {tab === "anexos" && (
              <div className="card-base p-5">
                <label className="grid cursor-pointer place-items-center rounded-xl border-2 border-dashed border-border bg-muted/20 p-6 text-center">
                  <input type="file" multiple className="hidden" onChange={(e) => handleFiles(e.target.files)} />
                  <Upload className="h-6 w-6 text-muted-foreground" />
                  <div className="mt-2 text-sm font-medium">Adicionar anexos</div>
                </label>
                <ul className="mt-4 space-y-2">
                  {d.attachments.length === 0 && <li className="py-2 text-center text-sm text-muted-foreground">Sem anexos.</li>}
                  {d.attachments.map((a) => (
                    <li key={a.id} className="flex items-center gap-3 rounded-lg border border-border p-3">
                      <Paperclip className="h-4 w-4 text-muted-foreground" />
                      <div className="flex-1">
                        <div className="text-sm font-medium">{a.name}</div>
                        <div className="text-xs text-muted-foreground">
                          {formatBytes(a.size)} · {formatDateTime(a.uploadedAt)} · {a.uploadedBy}
                        </div>
                      </div>
                      <button onClick={() => removeAttachment(d.id, a.id)} className="text-muted-foreground hover:text-brand">
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          <div className="space-y-5">
            <div className="card-base p-5">
              <div className="mb-3 flex items-center justify-between">
                <h3 className="font-semibold">Linha do tempo do SLA</h3>
                <span className="text-xs font-medium" style={{ color: sla.color }}>{sla.remaining}</span>
              </div>
              <div className="h-2 overflow-hidden rounded-full bg-muted">
                <div className="h-full transition-all" style={{ width: `${sla.pct}%`, background: sla.color }} />
              </div>
              <ul className="mt-4 space-y-3 text-sm">
                <li className="flex items-center justify-between">
                  <span className="flex items-center gap-2"><CheckCircle2 className="h-5 w-5 text-success" /> Abertura</span>
                  <span className="text-muted-foreground">{formatDateTime(d.createdAt)}</span>
                </li>
                <li className="flex items-center justify-between">
                  <span className="flex items-center gap-2">
                    {d.status === "Concluído" ? <CheckCircle2 className="h-5 w-5 text-success" /> : <Circle className="h-5 w-5 text-muted-foreground" />}
                    Prazo de resolução
                  </span>
                  <span className="text-muted-foreground">{formatDateTime(new Date(new Date(d.createdAt).getTime() + d.slaTotalHours * 3600 * 1000).toISOString())}</span>
                </li>
              </ul>
            </div>

            <div className="card-base p-5">
              <div className="flex items-center gap-2 text-sm font-semibold">
                <Lightbulb className="h-4 w-4 text-warning" /> Artigos relacionados
              </div>
              <ul className="mt-3 space-y-2 text-sm">
                <li className="rounded-md p-2 hover:bg-muted/40">
                  <Link to="/base-conhecimento" className="hover:text-brand">Como redefinir a senha de acesso</Link>
                </li>
                <li className="rounded-md p-2 hover:bg-muted/40">
                  <Link to="/base-conhecimento" className="hover:text-brand">Procedimento de solicitação · {d.category}</Link>
                </li>
              </ul>
            </div>

            <div className="card-base p-5">
              <h3 className="font-semibold">Relacionamentos</h3>
              <p className="mt-1 text-sm text-muted-foreground">Sem dependências.</p>
              <button className="mt-3 inline-flex items-center gap-2 text-sm font-medium text-brand hover:underline">
                <Plus className="h-4 w-4" /> Vincular chamado
              </button>
            </div>
          </div>
        </div>
      </div>

      {transferOpen && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-black/40 p-4" onClick={() => setTransferOpen(false)}>
          <div className="card-base w-full max-w-md p-6" onClick={(e) => e.stopPropagation()}>
            <h3 className="text-lg font-bold">Transferir chamado</h3>
            <div className="mt-4 space-y-3">
              <label className="block text-sm">
                Destinatário
                <input value={transferTarget} onChange={(e) => setTransferTarget(e.target.value)} className="mt-1 h-10 w-full rounded-lg border border-border bg-card px-3 text-sm" placeholder="Nome do analista ou equipe" />
              </label>
              <label className="block text-sm">
                Motivo
                <textarea value={transferReason} onChange={(e) => setTransferReason(e.target.value)} rows={3} className="mt-1 w-full rounded-lg border border-border bg-card px-3 py-2 text-sm" />
              </label>
            </div>
            <div className="mt-5 flex justify-end gap-2">
              <button onClick={() => setTransferOpen(false)} className="rounded-lg border border-border px-3 py-1.5 text-sm">Cancelar</button>
              <button
                disabled={!transferTarget.trim()}
                onClick={() => {
                  transferTo(d.id, transferTarget.trim(), transferReason);
                  setTransferOpen(false);
                  setTransferTarget("");
                  setTransferReason("");
                }}
                className="rounded-lg bg-brand px-4 py-1.5 text-sm font-semibold text-brand-foreground disabled:opacity-50"
              >
                Transferir
              </button>
            </div>
          </div>
        </div>
      )}
    </AppShell>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <div className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground">{label}</div>
      <div className="mt-1.5">{children}</div>
    </div>
  );
}

function StarPicker({
  value,
  onChange,
  readOnly,
}: {
  value: number;
  onChange?: (n: number) => void;
  readOnly?: boolean;
}) {
  return (
    <div className="inline-flex items-center gap-1">
      {[1, 2, 3, 4, 5].map((n) => (
        <button
          key={n}
          type="button"
          disabled={readOnly}
          onClick={() => onChange?.(n)}
          className={`text-2xl leading-none transition-transform ${
            readOnly ? "cursor-default" : "hover:scale-110"
          } ${n <= value ? "text-warning" : "text-muted-foreground/30"}`}
          aria-label={`${n} estrelas`}
        >
          ★
        </button>
      ))}
    </div>
  );
}

function RatingPanel({
  existing,
  onSubmit,
}: {
  existing?: Rating;
  onSubmit: (r: { overall: number; responseTime: number; quality: number; comment?: string }) => void;
}) {
  const [overall, setOverall] = useState(existing?.overall ?? 0);
  const [responseTime, setResponseTime] = useState(existing?.responseTime ?? 0);
  const [quality, setQuality] = useState(existing?.quality ?? 0);
  const [comment, setComment] = useState(existing?.comment ?? "");
  const saved = !!existing;
  const canSubmit = overall > 0 && responseTime > 0 && quality > 0;
  return (
    <div className="card-base p-6" style={{ borderLeft: "3px solid var(--warning)" }}>
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-base font-semibold">Avalie este atendimento</h3>
          <p className="text-xs text-muted-foreground">
            {saved
              ? `Avaliação registrada em ${formatDateTime(existing!.ratedAt)}`
              : "Sua avaliação ajuda a melhorar o atendimento dos setores."}
          </p>
        </div>
        {saved && (
          <span className="rounded-md bg-success/10 px-2.5 py-1 text-xs font-medium text-success">
            Avaliado
          </span>
        )}
      </div>

      <div className="mt-5 grid gap-4 md:grid-cols-3">
        <div className="rounded-lg border border-border p-4">
          <div className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
            Nota geral
          </div>
          <div className="mt-2">
            <StarPicker value={overall} onChange={setOverall} readOnly={saved} />
          </div>
        </div>
        <div className="rounded-lg border border-border p-4">
          <div className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
            Tempo de atendimento
          </div>
          <div className="mt-2">
            <StarPicker value={responseTime} onChange={setResponseTime} readOnly={saved} />
          </div>
        </div>
        <div className="rounded-lg border border-border p-4">
          <div className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
            Qualidade da solução
          </div>
          <div className="mt-2">
            <StarPicker value={quality} onChange={setQuality} readOnly={saved} />
          </div>
        </div>
      </div>

      <div className="mt-4">
        <label className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
          Comentário (opcional)
        </label>
        <textarea
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          disabled={saved}
          rows={3}
          placeholder="Conte como foi sua experiência com o atendimento..."
          className="mt-1.5 w-full rounded-lg border border-border bg-card px-3 py-2 text-sm disabled:opacity-70"
        />
      </div>

      {!saved && (
        <div className="mt-4 flex justify-end">
          <button
            disabled={!canSubmit}
            onClick={() =>
              onSubmit({
                overall,
                responseTime,
                quality,
                comment: comment.trim() || undefined,
              })
            }
            className="inline-flex items-center gap-2 rounded-lg bg-brand px-4 py-2 text-sm font-semibold text-brand-foreground shadow-sm disabled:opacity-50"
          >
            Enviar avaliação
          </button>
        </div>
      )}
    </div>
  );
}
