import { createFileRoute } from "@tanstack/react-router";
import { AppShell, PageHeader } from "@/components/AppShell";
import { useMemo, useState } from "react";
import {
  Search, SlidersHorizontal, Monitor, Users as UsersIcon, Megaphone, ShoppingCart, Server,
  FolderKanban, FileText, PlayCircle, HelpCircle, Calendar, Eye, ChevronRight, Send, Info,
  Printer, Share2, ThumbsUp, ThumbsDown, X, Paperclip,
} from "lucide-react";
import { toast } from "sonner";
import {
  Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle,
} from "@/components/ui/dialog";
import {
  Accordion, AccordionContent, AccordionItem, AccordionTrigger,
} from "@/components/ui/accordion";
import { useKb, KB_CATEGORIES } from "@/store/kb";
import type { KbArticle, KbCategory, KbTutorial } from "@/types/kb";

export const Route = createFileRoute("/base-conhecimento")({
  head: () => ({
    meta: [
      { title: "Base de Conhecimento · IT Universe" },
      { name: "description", content: "Encontre artigos, tutoriais e respostas para facilitar o seu dia a dia." },
    ],
  }),
  component: KbPage,
});

const CAT_META: Record<KbCategory, { icon: any; bg: string; color: string }> = {
  "Tecnologia da Informação": { icon: Monitor, bg: "color-mix(in oklab, var(--info) 8%, white)", color: "var(--info)" },
  "Recursos Humanos": { icon: UsersIcon, bg: "color-mix(in oklab, var(--success) 8%, white)", color: "var(--success)" },
  Marketing: { icon: Megaphone, bg: "color-mix(in oklab, #a78bfa 10%, white)", color: "#7c3aed" },
  Compras: { icon: ShoppingCart, bg: "color-mix(in oklab, var(--warning) 10%, white)", color: "var(--warning)" },
  Infraestrutura: { icon: Server, bg: "color-mix(in oklab, var(--info) 8%, white)", color: "var(--info)" },
  Administrativo: { icon: FolderKanban, bg: "color-mix(in oklab, var(--brand) 8%, white)", color: "var(--brand)" },
};

function KbPage() {
  const { articles, tutorials, faqs, votes, vote, incView, addSuggestion } = useKb();
  const [query, setQuery] = useState("");
  const [tab, setTab] = useState<"artigos" | "tutoriais" | "faq">("artigos");
  const [categoryFilter, setCategoryFilter] = useState<KbCategory | null>(null);
  const [openArticle, setOpenArticle] = useState<KbArticle | null>(null);
  const [openTutorial, setOpenTutorial] = useState<KbTutorial | null>(null);
  const [openSuggest, setOpenSuggest] = useState(false);

  const q = query.trim().toLowerCase();
  const matches = (text: string) => !q || text.toLowerCase().includes(q);

  const filteredArticles = useMemo(
    () =>
      articles.filter(
        (a) =>
          (!categoryFilter || a.category === categoryFilter) &&
          (matches(a.title) || matches(a.summary) || matches(a.category) || a.keywords.some(matches))
      ),
    [articles, categoryFilter, q]
  );
  const filteredTutorials = useMemo(
    () =>
      tutorials.filter(
        (t) =>
          (!categoryFilter || t.category === categoryFilter) &&
          (matches(t.title) || matches(t.description) || matches(t.category))
      ),
    [tutorials, categoryFilter, q]
  );
  const filteredFaqs = useMemo(
    () =>
      faqs.filter(
        (f) =>
          (!categoryFilter || f.category === categoryFilter) &&
          (matches(f.question) || matches(f.answer))
      ),
    [faqs, categoryFilter, q]
  );

  const faqByCategory = useMemo(() => {
    const map = new Map<KbCategory, typeof faqs>();
    for (const f of filteredFaqs) {
      const arr = map.get(f.category) ?? [];
      arr.push(f);
      map.set(f.category, arr);
    }
    return Array.from(map.entries());
  }, [filteredFaqs]);

  function openArt(a: KbArticle) {
    incView(a.id);
    setOpenArticle(a);
  }

  const topArticles = [...articles].sort((a, b) => b.views - a.views).slice(0, 5);

  return (
    <AppShell>
      <PageHeader title="Base de Conhecimento" subtitle="Encontre artigos, tutoriais e respostas para facilitar o seu dia a dia." />

      <div className="space-y-5 px-4 pb-10 sm:px-6 lg:px-8">
        <div className="flex gap-3">
          <div className="card-base relative flex-1">
            <Search className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-muted-foreground" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="h-14 w-full rounded-xl bg-transparent pl-12 pr-4 text-base placeholder:text-muted-foreground/70 focus:outline-none"
              placeholder="Pesquisar artigos, tutoriais, FAQs..."
            />
          </div>
          <button
            onClick={() => toast("Pesquisa avançada em breve")}
            className="card-base inline-flex items-center gap-2 px-4 text-sm font-medium hover:bg-muted"
          >
            <SlidersHorizontal className="h-4 w-4" /> Pesquisa Avançada
          </button>
        </div>

        <div>
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-base font-semibold">Categorias</h2>
            {categoryFilter && (
              <button
                onClick={() => setCategoryFilter(null)}
                className="inline-flex items-center gap-1 rounded-full bg-brand/10 px-3 py-1 text-xs font-medium text-brand hover:bg-brand/20"
              >
                {categoryFilter} <X className="h-3 w-3" />
              </button>
            )}
          </div>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
            {KB_CATEGORIES.map((c) => {
              const meta = CAT_META[c.name];
              const count = articles.filter((a) => a.category === c.name).length;
              const active = categoryFilter === c.name;
              return (
                <button
                  key={c.slug}
                  onClick={() => setCategoryFilter((cur) => (cur === c.name ? null : c.name))}
                  className={`card-base card-hover p-4 text-left transition-all ${active ? "ring-2 ring-brand" : ""}`}
                  style={{ background: meta.bg }}
                >
                  <div className="grid h-12 w-12 place-items-center rounded-xl bg-card" style={{ color: meta.color }}>
                    <meta.icon className="h-6 w-6" />
                  </div>
                  <div className="mt-3 font-semibold leading-tight">{c.name}</div>
                  <div className="mt-1 text-xs text-muted-foreground leading-snug">{c.description}</div>
                  <div className="mt-3 flex items-center justify-between">
                    <span className="rounded-full bg-card px-2.5 py-1 text-xs font-medium" style={{ color: meta.color }}>
                      {count} artigos
                    </span>
                    <ChevronRight className="h-4 w-4 text-muted-foreground" />
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid gap-5 lg:grid-cols-3">
          <div className="lg:col-span-2 space-y-4">
            <div className="card-base p-5">
              <div className="flex gap-4 border-b border-border">
                {([
                  { id: "artigos" as const, l: "Artigos", i: FileText, n: filteredArticles.length },
                  { id: "tutoriais" as const, l: "Tutoriais", i: PlayCircle, n: filteredTutorials.length },
                  { id: "faq" as const, l: "Perguntas Frequentes", i: HelpCircle, n: filteredFaqs.length },
                ]).map((t) => (
                  <button
                    key={t.id}
                    onClick={() => setTab(t.id)}
                    className={`inline-flex items-center gap-2 border-b-2 px-3 py-2.5 text-sm font-medium ${
                      tab === t.id ? "border-brand text-brand" : "border-transparent text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    <t.i className="h-4 w-4" /> {t.l}
                    <span className="rounded-full bg-muted px-1.5 py-0.5 text-[10px]">{t.n}</span>
                  </button>
                ))}
              </div>

              {tab === "artigos" && (
                <>
                  <h3 className="mt-5 mb-3 text-sm font-semibold">
                    {categoryFilter ? `Artigos · ${categoryFilter}` : "Artigos em destaque"}
                  </h3>
                  <ul className="space-y-2">
                    {filteredArticles.slice(0, 12).map((a) => {
                      const meta = CAT_META[a.category];
                      return (
                        <li
                          key={a.id}
                          onClick={() => openArt(a)}
                          className="group flex cursor-pointer items-start gap-4 rounded-lg border border-transparent p-3 hover:border-border hover:bg-muted/30"
                        >
                          <div className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-muted" style={{ color: meta.color }}>
                            <meta.icon className="h-5 w-5" />
                          </div>
                          <div className="flex-1">
                            <div className="font-medium">{a.title}</div>
                            <div className="text-sm text-muted-foreground">{a.summary}</div>
                            <div className="mt-2 flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
                              <span className="rounded-md bg-info/10 px-2 py-0.5 text-info">{a.category}</span>
                              <span className="inline-flex items-center gap-1"><Calendar className="h-3 w-3" /> {a.publishedAt}</span>
                              <span className="inline-flex items-center gap-1"><Eye className="h-3 w-3" /> {a.views.toLocaleString("pt-BR")}</span>
                            </div>
                          </div>
                          <ChevronRight className="h-5 w-5 self-center text-muted-foreground group-hover:text-foreground" />
                        </li>
                      );
                    })}
                    {filteredArticles.length === 0 && (
                      <li className="py-8 text-center text-sm text-muted-foreground">Nenhum artigo encontrado.</li>
                    )}
                  </ul>
                </>
              )}

              {tab === "tutoriais" && (
                <>
                  <h3 className="mt-5 mb-3 text-sm font-semibold">Tutoriais</h3>
                  <div className="grid gap-3 sm:grid-cols-2">
                    {filteredTutorials.map((tu) => (
                      <button
                        key={tu.id}
                        onClick={() => setOpenTutorial(tu)}
                        className="flex gap-3 rounded-lg border border-border p-3 text-left hover:bg-muted/30"
                      >
                        <div className="relative grid h-16 w-24 shrink-0 place-items-center rounded-lg bg-foreground text-background">
                          <PlayCircle className="h-7 w-7" />
                          <span className="absolute bottom-1 right-1 rounded bg-black/70 px-1 text-[10px] text-white">{tu.duration}</span>
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="truncate font-medium">{tu.title}</div>
                          <div className="text-xs text-muted-foreground line-clamp-2">{tu.description}</div>
                          <div className="mt-1 flex items-center gap-3 text-[11px] text-muted-foreground">
                            <span className="rounded-md bg-muted px-1.5 py-0.5">{tu.category}</span>
                            <span className="inline-flex items-center gap-1"><Eye className="h-3 w-3" /> {tu.views}</span>
                          </div>
                        </div>
                      </button>
                    ))}
                    {filteredTutorials.length === 0 && (
                      <div className="col-span-2 py-8 text-center text-sm text-muted-foreground">Nenhum tutorial encontrado.</div>
                    )}
                  </div>
                </>
              )}

              {tab === "faq" && (
                <div className="mt-5 space-y-5">
                  {faqByCategory.map(([cat, items]) => (
                    <div key={cat}>
                      <div className="mb-2 text-sm font-semibold">{cat} <span className="text-xs text-muted-foreground">({items.length})</span></div>
                      <Accordion type="single" collapsible className="rounded-lg border border-border">
                        {items.map((f) => (
                          <AccordionItem key={f.id} value={f.id} className="border-b border-border last:border-b-0 px-3">
                            <AccordionTrigger className="text-left text-sm">{f.question}</AccordionTrigger>
                            <AccordionContent className="text-sm text-muted-foreground">{f.answer}</AccordionContent>
                          </AccordionItem>
                        ))}
                      </Accordion>
                    </div>
                  ))}
                  {faqByCategory.length === 0 && (
                    <div className="py-8 text-center text-sm text-muted-foreground">Nenhuma pergunta encontrada.</div>
                  )}
                </div>
              )}
            </div>

            <div className="card-base flex items-start gap-3 p-4">
              <Info className="h-5 w-5 shrink-0 text-info" />
              <div className="text-sm">
                <div className="font-medium">Nossa base de conhecimento está sempre sendo atualizada.</div>
                <div className="text-xs text-muted-foreground">Última atualização: 31/05/2025 às 10:30</div>
              </div>
            </div>
          </div>

          <div className="space-y-4">
            <div className="card-base p-5">
              <h3 className="mb-3 text-sm font-semibold">Artigos mais acessados</h3>
              <ol className="space-y-2.5 text-sm">
                {topArticles.map((a, i) => (
                  <li key={a.id} className="flex items-start gap-2.5">
                    <span className="grid h-6 w-6 shrink-0 place-items-center rounded-md bg-brand/10 text-xs font-bold text-brand">{i + 1}</span>
                    <button onClick={() => openArt(a)} className="flex-1 text-left hover:text-brand">{a.title}</button>
                    <span className="inline-flex items-center gap-1 text-xs text-muted-foreground"><Eye className="h-3 w-3" /> {a.views.toLocaleString("pt-BR")}</span>
                  </li>
                ))}
              </ol>
            </div>

            <div className="card-base p-5">
              <h3 className="mb-3 text-sm font-semibold">Tutoriais em destaque</h3>
              <ul className="space-y-3">
                {tutorials.slice(0, 3).map((tu) => (
                  <li key={tu.id} className="flex cursor-pointer items-center gap-3 rounded-md p-1 hover:bg-muted/40" onClick={() => setOpenTutorial(tu)}>
                    <div className="relative grid h-14 w-20 shrink-0 place-items-center rounded-lg bg-foreground text-background">
                      <PlayCircle className="h-6 w-6" />
                      <span className="absolute bottom-1 right-1 rounded bg-black/70 px-1 text-[10px] text-white">{tu.duration}</span>
                    </div>
                    <div className="text-sm">{tu.title}</div>
                  </li>
                ))}
              </ul>
              <button
                onClick={() => setTab("tutoriais")}
                className="mt-3 inline-flex w-full items-center justify-center gap-2 rounded-lg border border-border py-2 text-sm font-medium hover:bg-muted"
              >
                Ver todos os tutoriais <ChevronRight className="h-4 w-4" />
              </button>
            </div>

            <div className="card-base p-5">
              <h3 className="text-sm font-semibold">Ainda não encontrou?</h3>
              <p className="mt-1 text-xs text-muted-foreground">Envie sua pergunta para nossa equipe ou sugira um novo artigo para a base de conhecimento.</p>
              <button
                onClick={() => setOpenSuggest(true)}
                className="mt-3 inline-flex w-full items-center justify-center gap-2 rounded-lg bg-brand py-2.5 text-sm font-semibold text-brand-foreground hover:bg-brand/90"
              >
                <Send className="h-4 w-4" /> Enviar solicitação
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Article dialog */}
      <Dialog open={!!openArticle} onOpenChange={(o) => !o && setOpenArticle(null)}>
        <DialogContent className="max-h-[90vh] max-w-3xl overflow-y-auto">
          {openArticle && (
            <>
              <DialogHeader>
                <DialogTitle className="text-xl">{openArticle.title}</DialogTitle>
                <DialogDescription>
                  <span className="inline-flex flex-wrap items-center gap-3 text-xs">
                    <span className="rounded-md bg-info/10 px-2 py-0.5 text-info">{openArticle.category}</span>
                    <span>Autor: <strong>{openArticle.author}</strong></span>
                    <span>Publicado em {openArticle.publishedAt}</span>
                    <span>Atualizado em {openArticle.updatedAt}</span>
                    <span className="inline-flex items-center gap-1"><Eye className="h-3 w-3" /> {openArticle.views.toLocaleString("pt-BR")}</span>
                  </span>
                </DialogDescription>
              </DialogHeader>
              <div className="mt-2 whitespace-pre-wrap text-sm leading-relaxed">{openArticle.content}</div>
              <div className="mt-4 rounded-lg border border-border p-3">
                <div className="text-sm font-medium">Este conteúdo foi útil?</div>
                <div className="mt-2 flex gap-2">
                  <button
                    onClick={() => { vote(openArticle.id, "up"); toast.success("Obrigado pelo feedback!"); }}
                    className={`inline-flex items-center gap-2 rounded-lg border border-border px-3 py-1.5 text-sm hover:bg-muted ${votes[openArticle.id] === "up" ? "bg-success/10 text-success border-success/40" : ""}`}
                  >
                    <ThumbsUp className="h-4 w-4" /> Sim
                  </button>
                  <button
                    onClick={() => { vote(openArticle.id, "down"); toast("Vamos melhorar este conteúdo."); }}
                    className={`inline-flex items-center gap-2 rounded-lg border border-border px-3 py-1.5 text-sm hover:bg-muted ${votes[openArticle.id] === "down" ? "bg-brand/10 text-brand border-brand/40" : ""}`}
                  >
                    <ThumbsDown className="h-4 w-4" /> Não
                  </button>
                </div>
              </div>
              <div className="mt-4">
                <div className="mb-2 text-sm font-semibold">Artigos relacionados</div>
                <ul className="space-y-1.5">
                  {articles.filter((x) => x.category === openArticle.category && x.id !== openArticle.id).slice(0, 4).map((a) => (
                    <li key={a.id}>
                      <button onClick={() => openArt(a)} className="text-sm text-brand hover:underline">{a.title}</button>
                    </li>
                  ))}
                </ul>
              </div>
              <DialogFooter className="mt-4 flex-wrap gap-2 sm:justify-between">
                <div className="flex gap-2">
                  <button onClick={() => window.print()} className="inline-flex items-center gap-2 rounded-lg border border-border px-3 py-2 text-sm hover:bg-muted">
                    <Printer className="h-4 w-4" /> Imprimir
                  </button>
                  <button
                    onClick={() => {
                      navigator.clipboard?.writeText(window.location.href);
                      toast.success("Link copiado");
                    }}
                    className="inline-flex items-center gap-2 rounded-lg border border-border px-3 py-2 text-sm hover:bg-muted"
                  >
                    <Share2 className="h-4 w-4" /> Compartilhar
                  </button>
                </div>
                <button
                  onClick={() => setOpenArticle(null)}
                  className="inline-flex items-center gap-2 rounded-lg bg-brand px-4 py-2 text-sm font-semibold text-brand-foreground hover:bg-brand/90"
                >
                  Fechar
                </button>
              </DialogFooter>
            </>
          )}
        </DialogContent>
      </Dialog>

      {/* Tutorial dialog */}
      <Dialog open={!!openTutorial} onOpenChange={(o) => !o && setOpenTutorial(null)}>
        <DialogContent className="max-h-[90vh] max-w-2xl overflow-y-auto">
          {openTutorial && (
            <>
              <DialogHeader>
                <DialogTitle>{openTutorial.title}</DialogTitle>
                <DialogDescription>
                  <span className="inline-flex items-center gap-3 text-xs">
                    <span className="rounded-md bg-info/10 px-2 py-0.5 text-info">{openTutorial.category}</span>
                    <span>Duração: {openTutorial.duration}</span>
                    <span className="inline-flex items-center gap-1"><Eye className="h-3 w-3" /> {openTutorial.views}</span>
                  </span>
                </DialogDescription>
              </DialogHeader>
              <div className="mt-2 grid aspect-video place-items-center rounded-lg bg-foreground text-background">
                <PlayCircle className="h-16 w-16 opacity-90" />
              </div>
              <p className="mt-3 text-sm text-muted-foreground">{openTutorial.description}</p>
              <div className="mt-3">
                <div className="mb-1 text-sm font-semibold">Passos</div>
                <ol className="list-decimal pl-5 text-sm space-y-1">
                  {openTutorial.steps.map((s, i) => <li key={i}>{s}</li>)}
                </ol>
              </div>
              <div className="mt-3">
                <div className="mb-1 text-sm font-semibold">Anexos</div>
                <ul className="space-y-1.5">
                  {openTutorial.attachments.map((a) => (
                    <li key={a.name} className="flex items-center gap-2 rounded-md border border-border px-3 py-1.5 text-sm">
                      <Paperclip className="h-4 w-4 text-muted-foreground" />
                      <span className="flex-1">{a.name}</span>
                      <span className="text-xs text-muted-foreground">{a.size}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>

      {/* Suggestion dialog */}
      <Dialog open={openSuggest} onOpenChange={setOpenSuggest}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>Enviar solicitação de conteúdo</DialogTitle>
            <DialogDescription>
              Não encontrou o que precisa? Sugira um artigo ou faça uma pergunta.
            </DialogDescription>
          </DialogHeader>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              const fd = new FormData(e.currentTarget as HTMLFormElement);
              addSuggestion({
                name: String(fd.get("name") || ""),
                email: String(fd.get("email") || ""),
                subject: String(fd.get("subject") || ""),
                description: String(fd.get("description") || ""),
              });
              toast.success("Solicitação enviada", { description: "Nossa equipe avaliará seu pedido." });
              setOpenSuggest(false);
            }}
            className="space-y-3"
          >
            <div className="grid grid-cols-2 gap-3">
              <label className="text-sm">Nome
                <input name="name" required className="mt-1 h-9 w-full rounded-md border border-border bg-card px-2 text-sm" />
              </label>
              <label className="text-sm">E-mail
                <input name="email" type="email" required className="mt-1 h-9 w-full rounded-md border border-border bg-card px-2 text-sm" />
              </label>
            </div>
            <label className="block text-sm">Assunto
              <input name="subject" required className="mt-1 h-9 w-full rounded-md border border-border bg-card px-2 text-sm" />
            </label>
            <label className="block text-sm">Descrição
              <textarea name="description" required rows={4} className="mt-1 w-full rounded-md border border-border bg-card p-2 text-sm" />
            </label>
            <DialogFooter>
              <button type="button" onClick={() => setOpenSuggest(false)} className="rounded-lg border border-border px-3 py-2 text-sm hover:bg-muted">Cancelar</button>
              <button type="submit" className="inline-flex items-center gap-2 rounded-lg bg-brand px-4 py-2 text-sm font-semibold text-brand-foreground hover:bg-brand/90">
                <Send className="h-4 w-4" /> Enviar
              </button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </AppShell>
  );
}