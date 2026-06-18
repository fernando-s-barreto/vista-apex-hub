import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { AppShell, PageHeader } from "@/components/AppShell";
import { useStore } from "@/store/demands";
import {
  CATEGORIES,
  IMPACTS,
  PRIORITIES,
  SECTORS,
  TYPES_BY_CAT,
  URGENCIES,
  computeCriticality,
  formatBytes,
  priorityTone,
  slaHoursFor,
  tipsFor,
} from "@/lib/demand-utils";
import type { Attachment, Impact, Priority, Urgency } from "@/types/demand";
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  ChevronRight,
  Lightbulb,
  Paperclip,
  Send,
  Trash2,
  Upload,
  X,
  History,
} from "lucide-react";

export const Route = createFileRoute("/solicitar")({
  head: () => ({
    meta: [
      { title: "Solicitar Demanda · IT Universe" },
      { name: "description", content: "Abra uma nova solicitação para o setor responsável." },
    ],
  }),
  component: SolicitarPage,
});

const DRAFT_KEY = "itu-demand-draft-v1";
const STEP_TITLES = [
  { t: "Informações Gerais", d: "Preencha os dados da solicitação" },
  { t: "Detalhamento", d: "Descreva sua necessidade" },
  { t: "Anexos", d: "Anexe arquivos (opcional)" },
  { t: "Revisão", d: "Revise e envie sua solicitação" },
];

type FormState = {
  sector: string;
  category: string;
  subcategory: string;
  type: string;
  title: string;
  priority: Priority;
  description: string;
  impact: Impact;
  urgency: Urgency;
  attachments: Attachment[];
  custom: Record<string, string>;
};

const empty: FormState = {
  sector: "",
  category: "",
  subcategory: "",
  type: "",
  title: "",
  priority: "Média",
  description: "",
  impact: "Equipe",
  urgency: "Média",
  attachments: [],
  custom: {},
};

function customFieldsFor(category: string, sub: string): string[] {
  if (category === "Marketing" && sub === "Vídeo")
    return ["Objetivo do vídeo", "Público alvo", "Prazo desejado", "Referências", "Canal de publicação"];
  if (category === "Compras" && sub === "Equipamentos")
    return ["Equipamento desejado", "Justificativa", "Centro de custo", "Necessita aprovação?"];
  if (category === "Recursos Humanos" || (category === "RH" && sub === "Férias"))
    return sub === "Férias" ? ["Data início", "Data fim", "Gestor responsável"] : [];
  if (category === "Compras" && sub === "Solicitação de compra")
    return ["Item", "Quantidade", "Valor estimado", "Centro de custo"];
  return [];
}

function SolicitarPage() {
  const navigate = useNavigate();
  const createDemand = useStore((s) => s.createDemand);
  const demands = useStore((s) => s.demands);
  const currentUserName = useStore((s) => s.currentUser.name);

  const [step, setStep] = useState(0);
  const [form, setForm] = useState<FormState>(empty);
  const [showDraft, setShowDraft] = useState(false);
  const [successProtocol, setSuccessProtocol] = useState<string | null>(null);
  const [successId, setSuccessId] = useState<string | null>(null);

  const myDemands = useMemo(
    () => demands.filter((d) => d.requester.name === currentUserName).slice(0, 4),
    [demands, currentUserName]
  );

  // Draft recovery
  useEffect(() => {
    try {
      const raw = localStorage.getItem(DRAFT_KEY);
      if (raw) setShowDraft(true);
    } catch {}
  }, []);
  useEffect(() => {
    if (!form.title && !form.description) return;
    try {
      localStorage.setItem(DRAFT_KEY, JSON.stringify(form));
    } catch {}
  }, [form]);

  const recoverDraft = () => {
    try {
      const raw = localStorage.getItem(DRAFT_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<FormState>;
        setForm({
          ...empty,
          ...parsed,
          attachments: Array.isArray(parsed?.attachments) ? parsed.attachments! : [],
          custom: parsed?.custom && typeof parsed.custom === "object" ? parsed.custom! : {},
        });
      }
    } catch {}
    setShowDraft(false);
  };
  const discardDraft = () => {
    localStorage.removeItem(DRAFT_KEY);
    setShowDraft(false);
  };

  const cats = form.sector
    ? CATEGORIES[form.sector] ?? Object.values(CATEGORIES).flat()
    : Object.keys(CATEGORIES);
  const types = TYPES_BY_CAT[form.subcategory] ?? [];
  const customs = customFieldsFor(form.sector, form.subcategory);
  const criticality = computeCriticality(form.impact, form.urgency);

  const completion = useMemo(() => {
    let n = 0;
    if (form.sector) n++;
    if (form.category) n++;
    if (form.subcategory) n++;
    if (form.title.trim().length > 3) n++;
    if (form.priority) n++;
    if (form.description.trim().length > 10) n++;
    if (form.impact) n++;
    if (form.urgency) n++;
    return Math.round((n / 8) * 100);
  }, [form]);

  const canNext = () => {
    if (step === 0) return form.sector && form.category && form.subcategory && form.title.trim().length > 3;
    if (step === 1) return form.description.trim().length > 10;
    return true;
  };

  const handleFiles = (files: FileList | File[]) => {
    const list: Attachment[] = Array.from(files).map((f) => ({
      id: Math.random().toString(36).slice(2),
      name: f.name,
      size: f.size,
      uploadedAt: new Date().toISOString(),
      uploadedBy: "Fernando Barreto",
    }));
    setForm((s) => ({ ...s, attachments: [...s.attachments, ...list] }));
  };

  const submit = () => {
    const created = createDemand({
      title: form.title,
      sector: form.sector,
      category: form.category,
      subcategory: form.subcategory,
      type: form.type || form.subcategory,
      priority: form.priority,
      description: form.description,
      impact: form.impact,
      urgency: form.urgency,
      attachments: form.attachments,
      customFields: form.custom,
    });
    localStorage.removeItem(DRAFT_KEY);
    setForm(empty);
    setStep(0);
    setSuccessProtocol(created.protocol);
    setSuccessId(created.id);
    // redireciona para Meus Chamados após breve confirmação
    setTimeout(() => {
      navigate({ to: "/meus-chamados" });
    }, 1400);
  };

  return (
    <AppShell>
      <PageHeader
        title="Solicitar Demanda"
        subtitle="Abra uma nova solicitação para o setor responsável."
      />

      <div className="space-y-5 px-4 pb-10 sm:px-6 lg:px-8">
        {showDraft && (
          <div className="card-base flex flex-wrap items-center justify-between gap-3 border-warning/30 bg-warning/5 p-4">
            <div className="text-sm">
              <span className="font-semibold">Rascunho encontrado.</span>{" "}
              <span className="text-muted-foreground">Deseja recuperar a solicitação não enviada?</span>
            </div>
            <div className="flex gap-2">
              <button onClick={discardDraft} className="rounded-lg border border-border bg-card px-3 py-1.5 text-sm">Descartar</button>
              <button onClick={recoverDraft} className="rounded-lg bg-brand px-3 py-1.5 text-sm font-medium text-brand-foreground">Recuperar</button>
            </div>
          </div>
        )}

        <div className="card-base p-5">
          <div className="mb-4 flex items-center justify-between">
            <div className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Progresso do preenchimento
            </div>
            <span className="text-sm font-semibold">{completion}%</span>
          </div>
          <div className="mb-5 h-1.5 overflow-hidden rounded-full bg-muted">
            <div className="h-full bg-brand transition-all" style={{ width: `${completion}%` }} />
          </div>
          <div className="grid gap-3 md:grid-cols-4">
            {STEP_TITLES.map((s, i) => {
              const done = i < step;
              const active = i === step;
              return (
                <button
                  key={i}
                  onClick={() => i < step && setStep(i)}
                  className={`flex items-center gap-3 rounded-lg border p-3 text-left transition-colors ${
                    active ? "border-brand bg-brand/5" : done ? "border-success/40 bg-success/5" : "border-border"
                  }`}
                >
                  <div className={`grid h-9 w-9 shrink-0 place-items-center rounded-full font-semibold ${
                    active ? "bg-brand text-brand-foreground" : done ? "bg-success text-white" : "bg-muted text-muted-foreground"
                  }`}>
                    {done ? <Check className="h-4 w-4" /> : i + 1}
                  </div>
                  <div className="leading-tight">
                    <div className={`text-sm font-semibold ${active ? "text-brand" : ""}`}>{s.t}</div>
                    <div className="text-xs text-muted-foreground">{s.d}</div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid gap-5 lg:grid-cols-3">
          <div className="card-base p-6 lg:col-span-2">
            {step === 0 && (
              <Step1 form={form} setForm={setForm} cats={cats} types={types} customs={customs} />
            )}
            {step === 1 && <Step2 form={form} setForm={setForm} criticality={criticality} />}
            {step === 2 && <Step3 form={form} setForm={setForm} onFiles={handleFiles} />}
            {step === 3 && <Step4 form={form} criticality={criticality} onJump={(i) => setStep(i)} />}

            <div className="mt-6 flex items-center justify-between border-t border-border pt-5">
              <button
                onClick={() => setStep((s) => Math.max(0, s - 1))}
                disabled={step === 0}
                className="inline-flex items-center gap-2 rounded-lg border border-border bg-card px-4 py-2 text-sm font-medium disabled:opacity-40"
              >
                <ArrowLeft className="h-4 w-4" /> Voltar
              </button>
              {step < 3 ? (
                <button
                  disabled={!canNext()}
                  onClick={() => setStep((s) => s + 1)}
                  className="inline-flex items-center gap-2 rounded-lg bg-brand px-5 py-2 text-sm font-semibold text-brand-foreground shadow-sm hover:bg-brand/90 disabled:opacity-50"
                >
                  Próxima <ArrowRight className="h-4 w-4" />
                </button>
              ) : (
                <button
                  onClick={submit}
                  className="inline-flex items-center gap-2 rounded-lg bg-brand px-5 py-2 text-sm font-semibold text-brand-foreground shadow-md hover:bg-brand/90"
                >
                  <Send className="h-4 w-4" /> Enviar Solicitação
                </button>
              )}
            </div>
          </div>

          <div className="space-y-5">
            <div className="card-base p-5">
              <div className="flex items-center gap-2 text-sm font-semibold">
                <Lightbulb className="h-4 w-4 text-warning" /> Dicas para esta solicitação
              </div>
              <ul className="mt-3 space-y-2 text-sm text-muted-foreground">
                {tipsFor(form.subcategory || form.category).map((t) => (
                  <li key={t} className="flex gap-2">
                    <span className="text-brand">✓</span> {t}
                  </li>
                ))}
              </ul>
            </div>

            <div className="card-base p-5">
              <div className="flex items-center gap-2 text-sm font-semibold">
                <History className="h-4 w-4 text-muted-foreground" /> Solicitações recentes
              </div>
              <ul className="mt-3 space-y-3">
                {myDemands.length === 0 && (
                  <li className="text-xs text-muted-foreground">Você ainda não abriu solicitações.</li>
                )}
                {myDemands.map((d) => (
                  <li
                    key={d.id}
                    onClick={() => navigate({ to: "/chamados/$id", params: { id: d.id } })}
                    className="cursor-pointer rounded-md p-1 hover:bg-muted/50"
                  >
                    <div className="text-xs font-semibold text-muted-foreground">{d.protocol}</div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="line-clamp-1 text-sm">{d.title}</span>
                      <span className="shrink-0 rounded-md bg-muted px-2 py-0.5 text-[11px] font-medium">{d.status}</span>
                    </div>
                  </li>
                ))}
              </ul>
            </div>

            <div className="card-base p-5">
              <div className="flex items-center gap-2 text-sm font-semibold">
                <AlertCircle className="h-4 w-4 text-info" /> SLA estimado
              </div>
              <p className="mt-2 text-sm text-muted-foreground">
                Com prioridade <strong className="text-foreground">{form.priority}</strong>, o prazo de resolução é de{" "}
                <strong className="text-foreground">{slaHoursFor(form.priority)}h</strong>.
              </p>
            </div>
          </div>
        </div>
      </div>

      {successProtocol && successId && (
        <SuccessModal
          protocol={successProtocol}
          sector={form.sector}
          category={form.subcategory}
          sla={slaHoursFor(form.priority)}
          onTrack={() => {
            setForm(empty);
            setStep(0);
            setSuccessProtocol(null);
            setSuccessId(null);
            navigate({ to: "/meus-chamados" });
          }}
          onNew={() => {
            setForm(empty);
            setStep(0);
            setSuccessProtocol(null);
            setSuccessId(null);
          }}
        />
      )}
    </AppShell>
  );
}

function Field({ label, children, required }: { label: React.ReactNode; required?: boolean; children: React.ReactNode }) {
  return (
    <div>
      <label className="mb-1.5 block text-sm font-medium">
        {label} {required && <span className="text-brand">*</span>}
      </label>
      {children}
    </div>
  );
}

function Select({
  value,
  onChange,
  options,
  placeholder,
}: {
  value: string;
  onChange: (v: string) => void;
  options: string[];
  placeholder?: string;
}) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return (
      <div className="flex h-10 w-full items-center rounded-lg border border-border bg-card px-3 text-sm text-muted-foreground">
        {value || placeholder || "Selecione..."}
      </div>
    );
  }

  return (
    <select
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className="h-10 w-full rounded-lg border border-border bg-card px-3 text-sm"
    >
      <option value="" disabled>{placeholder ?? "Selecione..."}</option>
      {options.map((o) => (
        <option key={o} value={o}>{o}</option>
      ))}
    </select>
  );
}

function Step1({
  form,
  setForm,
  cats,
  types,
  customs,
}: {
  form: FormState;
  setForm: (u: (s: FormState) => FormState) => void;
  cats: string[];
  types: string[];
  customs: string[];
}) {
  return (
    <>
      <h2 className="text-base font-semibold text-brand">Informações Gerais</h2>
      <p className="text-sm text-muted-foreground">Preencha os campos abaixo para abrir sua solicitação.</p>

      <div className="mt-5 grid gap-4 md:grid-cols-3">
        <Field label="Setor Solicitante" required>
          <Select value={form.sector} onChange={(v) => setForm((s) => ({ ...s, sector: v, category: "", subcategory: "" }))} options={SECTORS} />
        </Field>
        <Field label="Categoria" required>
          <Select value={form.category} onChange={(v) => setForm((s) => ({ ...s, category: v, subcategory: v }))} options={cats} />
        </Field>
        <Field label="Tipo de Solicitação" required>
          <Select value={form.type} onChange={(v) => setForm((s) => ({ ...s, type: v }))} options={types.length ? types : ["Padrão"]} />
        </Field>
        <div className="md:col-span-2">
          <Field label="Título da Solicitação" required>
            <input
              value={form.title}
              onChange={(e) => setForm((s) => ({ ...s, title: e.target.value }))}
              className="h-10 w-full rounded-lg border border-border bg-card px-3 text-sm"
              placeholder="Ex.: Erro ao acessar o sistema financeiro"
            />
          </Field>
        </div>
        <Field label="Prioridade" required>
          <div className="grid grid-cols-2 gap-2">
            {PRIORITIES.map((p) => {
              const t = priorityTone(p);
              const active = form.priority === p;
              return (
                <button
                  key={p}
                  onClick={() => setForm((s) => ({ ...s, priority: p }))}
                  className={`flex items-center gap-2 rounded-lg border px-2.5 py-2 text-sm ${
                    active ? "border-brand bg-brand/5 font-semibold" : "border-border"
                  }`}
                >
                  <span className="h-2.5 w-2.5 rounded-full" style={{ background: t.dot }} />
                  {p}
                </button>
              );
            })}
          </div>
        </Field>
      </div>

      {customs.length > 0 && (
        <div className="mt-5">
          <div className="mb-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            Campos específicos · {form.category}
          </div>
          <div className="grid gap-4 md:grid-cols-2">
            {customs.map((c) => (
              <Field key={c} label={c}>
                <input
                  value={form.custom[c] ?? ""}
                  onChange={(e) => setForm((s) => ({ ...s, custom: { ...s.custom, [c]: e.target.value } }))}
                  className="h-10 w-full rounded-lg border border-border bg-card px-3 text-sm"
                  placeholder={c}
                />
              </Field>
            ))}
          </div>
        </div>
      )}
    </>
  );
}

function Step2({
  form,
  setForm,
  criticality,
}: {
  form: FormState;
  setForm: (u: (s: FormState) => FormState) => void;
  criticality: Priority;
}) {
  const max = 4000;
  const apply = (tag: string) => {
    const surround = (l: string, r: string) =>
      setForm((s) => ({ ...s, description: s.description + l + "texto" + r }));
    if (tag === "b") surround("**", "**");
    if (tag === "i") surround("*", "*");
    if (tag === "u") surround("__", "__");
    if (tag === "ul") setForm((s) => ({ ...s, description: s.description + "\n- item" }));
    if (tag === "ol") setForm((s) => ({ ...s, description: s.description + "\n1. item" }));
    if (tag === "link") surround("[", "](https://)");
  };
  const t = priorityTone(criticality);
  return (
    <>
      <h2 className="text-base font-semibold text-brand">Detalhamento</h2>
      <p className="text-sm text-muted-foreground">Descreva sua necessidade com riqueza de detalhes.</p>

      <div className="mt-5">
        <Field label="Descrição Completa" required>
          <div className="rounded-lg border border-border bg-card">
            <div className="flex flex-wrap gap-1 border-b border-border px-2 py-1.5 text-xs">
              {[
                ["b", "B"],
                ["i", "I"],
                ["u", "U"],
                ["ul", "• Lista"],
                ["ol", "1. Lista"],
                ["link", "Link"],
              ].map(([k, l]) => (
                <button key={k} onClick={() => apply(k)} className="rounded px-2 py-1 hover:bg-muted">
                  {l}
                </button>
              ))}
            </div>
            <textarea
              rows={8}
              maxLength={max}
              value={form.description}
              onChange={(e) => setForm((s) => ({ ...s, description: e.target.value }))}
              className="w-full resize-none rounded-b-lg bg-card px-3 py-2 text-sm focus:outline-none"
              placeholder="Descreva o contexto, o problema, quando começou, o que já tentou..."
            />
            <div className="border-t border-border px-3 py-1.5 text-right text-xs text-muted-foreground">
              {form.description.length}/{max} caracteres
            </div>
          </div>
        </Field>
      </div>

      <div className="mt-5 grid gap-4 md:grid-cols-2">
        <Field label="Impacto">
          <Select
            value={form.impact}
            onChange={(v) => setForm((s) => ({ ...s, impact: v as Impact }))}
            options={IMPACTS}
          />
        </Field>
        <Field label="Urgência">
          <Select
            value={form.urgency}
            onChange={(v) => setForm((s) => ({ ...s, urgency: v as Urgency }))}
            options={URGENCIES}
          />
        </Field>
      </div>

      <div className="mt-4 flex items-center gap-3 rounded-lg border border-border bg-muted/30 p-4">
        <AlertCircle className="h-5 w-5 text-brand" />
        <div className="text-sm">
          Criticidade calculada:{" "}
          <span className={`ml-1 rounded-md px-2 py-0.5 font-semibold ${t.bg} ${t.text}`}>{criticality}</span>
          <span className="ml-2 text-xs text-muted-foreground">(Impacto + Urgência)</span>
        </div>
      </div>
    </>
  );
}

function Step3({
  form,
  setForm,
  onFiles,
}: {
  form: FormState;
  setForm: (u: (s: FormState) => FormState) => void;
  onFiles: (files: FileList | File[]) => void;
}) {
  const [dragging, setDragging] = useState(false);
  return (
    <>
      <h2 className="text-base font-semibold text-brand">Anexos</h2>
      <p className="text-sm text-muted-foreground">PDF, DOCX, XLSX, PNG, JPG, MP4 — até 25 MB cada.</p>

      <label
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragging(false);
          onFiles(e.dataTransfer.files);
        }}
        className={`mt-5 grid cursor-pointer place-items-center rounded-xl border-2 border-dashed p-10 transition-colors ${
          dragging ? "border-brand bg-brand/5" : "border-border bg-muted/20"
        }`}
      >
        <input
          type="file"
          multiple
          className="hidden"
          onChange={(e) => e.target.files && onFiles(e.target.files)}
        />
        <Upload className="h-8 w-8 text-muted-foreground" />
        <div className="mt-2 text-sm font-medium">Arraste arquivos aqui ou clique para selecionar</div>
        <div className="text-xs text-muted-foreground">Múltiplos arquivos suportados</div>
      </label>

      {form.attachments.length > 0 && (
        <ul className="mt-5 space-y-2">
          {form.attachments.map((a) => (
            <li key={a.id} className="flex items-center gap-3 rounded-lg border border-border p-3">
              <Paperclip className="h-4 w-4 text-muted-foreground" />
              <div className="flex-1">
                <div className="text-sm font-medium">{a.name}</div>
                <div className="text-xs text-muted-foreground">{formatBytes(a.size)} · agora</div>
              </div>
              <button
                onClick={() => setForm((s) => ({ ...s, attachments: s.attachments.filter((x) => x.id !== a.id) }))}
                className="text-muted-foreground hover:text-brand"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}

function Step4({
  form,
  criticality,
  onJump,
}: {
  form: FormState;
  criticality: Priority;
  onJump: (i: number) => void;
}) {
  const pt = priorityTone(form.priority);
  const ct = priorityTone(criticality);
  return (
    <>
      <h2 className="text-base font-semibold text-brand">Revisão</h2>
      <p className="text-sm text-muted-foreground">Confira os dados antes de enviar.</p>

      <div className="mt-5 space-y-5">
        <Section title="Informações Gerais" onEdit={() => onJump(0)}>
          <Row k="Setor" v={form.sector} />
          <Row k="Categoria" v={form.category} />
          <Row k="Tipo" v={form.type || form.subcategory} />
          <Row k="Título" v={form.title} />
          <Row
            k="Prioridade"
            v={<span className={`rounded-md px-2 py-0.5 text-xs font-medium ${pt.bg} ${pt.text}`}>{form.priority}</span>}
          />
        </Section>
        <Section title="Detalhamento" onEdit={() => onJump(1)}>
          <div>
            <div className="text-xs text-muted-foreground">Descrição</div>
            <p className="mt-1 whitespace-pre-wrap text-sm">{form.description || "—"}</p>
          </div>
          <Row k="Impacto" v={form.impact} />
          <Row k="Urgência" v={form.urgency} />
          <Row
            k="Criticidade"
            v={<span className={`rounded-md px-2 py-0.5 text-xs font-medium ${ct.bg} ${ct.text}`}>{criticality}</span>}
          />
        </Section>
        <Section title="Anexos" onEdit={() => onJump(2)}>
          {form.attachments.length === 0 ? (
            <div className="text-sm text-muted-foreground">Nenhum arquivo anexado.</div>
          ) : (
            <ul className="space-y-1.5 text-sm">
              {form.attachments.map((a) => (
                <li key={a.id} className="flex items-center gap-2">
                  <Paperclip className="h-3.5 w-3.5 text-muted-foreground" /> {a.name}{" "}
                  <span className="text-xs text-muted-foreground">({formatBytes(a.size)})</span>
                </li>
              ))}
            </ul>
          )}
        </Section>
      </div>
    </>
  );
}

function Section({ title, onEdit, children }: { title: string; onEdit: () => void; children: React.ReactNode }) {
  return (
    <div className="rounded-lg border border-border p-4">
      <div className="mb-3 flex items-center justify-between">
        <h3 className="text-sm font-semibold">{title}</h3>
        <button onClick={onEdit} className="text-xs font-medium text-brand hover:underline">
          Editar
        </button>
      </div>
      <div className="space-y-2">{children}</div>
    </div>
  );
}

function Row({ k, v }: { k: string; v: React.ReactNode }) {
  return (
    <div className="flex items-start justify-between gap-3 text-sm">
      <span className="text-muted-foreground">{k}</span>
      <span className="text-right font-medium">{v || "—"}</span>
    </div>
  );
}

function SuccessModal({
  protocol,
  sector,
  category,
  sla,
  onTrack,
  onNew,
}: {
  protocol: string;
  sector: string;
  category: string;
  sla: number;
  onTrack: () => void;
  onNew: () => void;
}) {
  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-black/40 p-4">
      <div className="card-base w-full max-w-md p-7">
        <div className="grid place-items-center">
          <div className="grid h-16 w-16 place-items-center rounded-full bg-success/15 text-success">
            <CheckCircle2 className="h-8 w-8" />
          </div>
          <h3 className="mt-4 text-xl font-bold">Solicitação registrada com sucesso!</h3>
          <p className="mt-1 text-center text-sm text-muted-foreground">
            Sua demanda foi encaminhada ao setor responsável.
          </p>
        </div>
        <dl className="my-5 space-y-2.5 rounded-lg border border-border bg-muted/30 p-4 text-sm">
          <div className="flex justify-between"><dt className="text-muted-foreground">Protocolo</dt><dd className="font-bold tabular-nums">{protocol}</dd></div>
          <div className="flex justify-between"><dt className="text-muted-foreground">Setor</dt><dd className="font-medium">{sector}</dd></div>
          <div className="flex justify-between"><dt className="text-muted-foreground">Categoria</dt><dd className="font-medium">{category}</dd></div>
          <div className="flex justify-between"><dt className="text-muted-foreground">Prazo SLA</dt><dd className="font-medium">{sla}h</dd></div>
        </dl>
        <div className="flex gap-2">
          <button onClick={onNew} className="flex-1 rounded-lg border border-border bg-card px-4 py-2.5 text-sm font-medium">
            Abrir Nova
          </button>
          <button onClick={onTrack} className="flex-1 inline-flex items-center justify-center gap-2 rounded-lg bg-brand px-4 py-2.5 text-sm font-semibold text-brand-foreground shadow-sm">
            Acompanhar <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
