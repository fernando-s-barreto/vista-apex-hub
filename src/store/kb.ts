import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { KbArticle, KbCategory, KbFaq, KbSuggestion, KbTutorial } from "@/types/kb";

const C: Record<string, KbCategory> = {
  TI: "Tecnologia da Informação",
  RH: "Recursos Humanos",
  MKT: "Marketing",
  CMP: "Compras",
  INF: "Infraestrutura",
  ADM: "Administrativo",
};

const longBody = (title: string) => `
## Introdução

Este artigo descreve o procedimento completo para **${title.toLowerCase()}** na plataforma corporativa.
Antes de iniciar, certifique-se de estar com seu acesso liberado e de ter as informações necessárias em mãos.

## Pré-requisitos

- Acesso à rede corporativa.
- Credenciais ativas no diretório.
- Aprovação do gestor imediato, quando aplicável.

## Passo a passo

1. Acesse o módulo correspondente no menu principal.
2. Preencha os campos obrigatórios indicados com *.
3. Anexe a documentação de suporte, se houver.
4. Confirme a ação e aguarde o protocolo de retorno.
5. Acompanhe pelo painel de "Meus Chamados".

## Observações

Em caso de erro, registre um chamado em **Tecnologia da Informação** informando o protocolo e a mensagem completa de erro.
Mantenha a documentação atualizada e revise periodicamente este artigo.

## Conclusão

Seguindo este procedimento, o tempo médio de atendimento cai significativamente e a rastreabilidade da solicitação é preservada.
`;

function mkArticle(
  i: number,
  title: string,
  category: KbCategory,
  summary: string,
  author: string,
  views: number,
  keywords: string[]
): KbArticle {
  const slug = title
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
  return {
    id: `art-${i}`,
    slug,
    title,
    summary,
    category,
    author,
    publishedAt: "2025-05-" + String(2 + (i % 26)).padStart(2, "0"),
    updatedAt: "2025-05-" + String(15 + (i % 14)).padStart(2, "0"),
    views,
    keywords,
    content: longBody(title),
  };
}

const articles: KbArticle[] = [
  mkArticle(1, "Como redefinir a senha de acesso ao sistema", C.TI, "Passo a passo para redefinir sua senha de acesso de forma rápida e segura.", "Carlos Lima", 1245, ["senha", "acesso", "login"]),
  mkArticle(2, "Configuração de impressora de rede", C.TI, "Configure impressoras de rede no Windows e resolva problemas comuns.", "Carlos Lima", 987, ["impressora", "rede", "instalação"]),
  mkArticle(3, "Configuração de VPN corporativa", C.TI, "Instale e configure o cliente VPN para acesso remoto seguro.", "João Santos", 854, ["vpn", "remoto", "acesso"]),
  mkArticle(4, "Boas práticas de segurança da informação", C.TI, "Recomendações essenciais para proteger seus dados corporativos.", "Carlos Lima", 1102, ["segurança", "boas práticas"]),
  mkArticle(5, "Como solicitar férias no portal de RH", C.RH, "Aprenda a solicitar e acompanhar o período de férias pelo sistema.", "Maria Silva", 645, ["férias", "rh", "ausência"]),
  mkArticle(6, "Política de home office", C.RH, "Diretrizes e regras corporativas para trabalho remoto.", "Maria Silva", 512, ["home office", "trabalho remoto"]),
  mkArticle(7, "Como solicitar segunda via de holerite", C.RH, "Solicite e baixe segunda via do holerite no portal de RH.", "Maria Silva", 432, ["holerite", "pagamento"]),
  mkArticle(8, "Criação de assinatura de e-mail corporativa", C.MKT, "Modelo oficial de assinatura para uso em e-mails corporativos.", "Carla Mendes", 388, ["assinatura", "email", "marketing"]),
  mkArticle(9, "Padrões de identidade visual da marca", C.MKT, "Cores, tipografia e diretrizes da identidade visual corporativa.", "Carla Mendes", 295, ["marca", "identidade", "padrão"]),
  mkArticle(10, "Como abrir uma campanha de marketing", C.MKT, "Fluxo de aprovação e execução de campanhas internas e externas.", "Carla Mendes", 244, ["campanha", "fluxo"]),
  mkArticle(11, "Como solicitar compra de materiais", C.CMP, "Abra uma requisição de compra e acompanhe o status pelo sistema.", "Patricia Souza", 756, ["compra", "requisição"]),
  mkArticle(12, "Cadastro de fornecedor — passo a passo", C.CMP, "Documentação necessária e fluxo de aprovação para novos fornecedores.", "Patricia Souza", 418, ["fornecedor", "cadastro"]),
  mkArticle(13, "Aprovação de orçamento e cotação", C.CMP, "Como aprovar cotações e orçamentos dentro do limite de alçada.", "Patricia Souza", 312, ["orçamento", "aprovação"]),
  mkArticle(14, "Monitoramento de rede corporativa", C.INF, "Procedimentos para verificar saúde de links e ativos de rede.", "Marcos Rocha", 274, ["rede", "monitoramento"]),
  mkArticle(15, "Política de backup e retenção", C.INF, "Regras corporativas para backup, retenção e recuperação de dados.", "Marcos Rocha", 366, ["backup", "retenção", "dados"]),
  mkArticle(16, "Acesso ao datacenter corporativo", C.INF, "Procedimento e regras para acesso físico ao datacenter.", "Marcos Rocha", 178, ["datacenter", "acesso físico"]),
  mkArticle(17, "Solicitação de reembolso de despesas", C.ADM, "Como preencher e enviar relatório de despesas para reembolso.", "Fernanda Lima", 489, ["reembolso", "despesa"]),
  mkArticle(18, "Reserva de sala de reunião", C.ADM, "Reserve salas e recursos pela agenda corporativa.", "Fernanda Lima", 322, ["sala", "reserva"]),
  mkArticle(19, "Solicitação de viagem corporativa", C.ADM, "Fluxo de aprovação e prestação de contas de viagens.", "Fernanda Lima", 412, ["viagem", "passagem"]),
  mkArticle(20, "Instalação de impressoras locais", C.TI, "Procedimento para instalação manual de impressoras USB.", "Carlos Lima", 268, ["impressora", "instalação"]),
  mkArticle(21, "Aprovação multinível de compras", C.CMP, "Como funciona a aprovação multinível de acordo com o valor.", "Patricia Souza", 198, ["aprovação", "multinível"]),
  mkArticle(22, "Como solicitar acesso a sistemas", C.TI, "Solicite novos acessos com aprovação do gestor responsável.", "João Santos", 712, ["acesso", "sistema"]),
];

function mkTut(
  i: number,
  title: string,
  category: KbCategory,
  duration: string,
  description: string,
  views: number,
  steps: string[]
): KbTutorial {
  return {
    id: `tut-${i}`,
    slug: title.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-"),
    title,
    description,
    category,
    duration,
    views,
    steps,
    attachments: [
      { name: "guia-completo.pdf", size: "1.2 MB" },
      { name: "modelo-checklist.xlsx", size: "48 KB" },
    ],
  };
}

const tutorials: KbTutorial[] = [
  mkTut(1, "Configurando o Outlook no computador", C.TI, "08:35", "Tutorial passo a passo para configurar o Outlook corporativo.", 982, ["Abrir Outlook", "Adicionar conta", "Configurar IMAP", "Testar envio e recebimento"]),
  mkTut(2, "Dicas para melhorar o desempenho do Windows", C.TI, "04:12", "Otimize seu computador com práticas simples.", 754, ["Limpar arquivos temporários", "Desativar inicialização", "Verificar antivírus"]),
  mkTut(3, "Instalação de impressora de rede", C.TI, "05:48", "Veja como adicionar uma impressora de rede no Windows.", 612, ["Painel de controle", "Adicionar impressora", "Selecionar rede", "Testar página"]),
  mkTut(4, "Como solicitar férias", C.RH, "03:21", "Solicite férias diretamente pelo portal corporativo.", 488, ["Acessar portal", "Selecionar período", "Enviar para gestor"]),
  mkTut(5, "Solicitando compra de materiais", C.CMP, "06:05", "Passo a passo da solicitação de compra.", 401, ["Nova solicitação", "Preencher itens", "Enviar para aprovação"]),
  mkTut(6, "Aprovação de cotações", C.CMP, "04:30", "Como aprovar cotações como gestor.", 256, ["Acessar lista", "Comparar fornecedores", "Aprovar cotação"]),
  mkTut(7, "Criando assinatura de e-mail", C.MKT, "03:50", "Crie a assinatura padrão para uso corporativo.", 312, ["Abrir gerador", "Preencher dados", "Copiar HTML"]),
  mkTut(8, "Boas práticas de segurança", C.TI, "07:15", "Aprenda hábitos para proteger sua conta corporativa.", 528, ["Senhas fortes", "MFA", "Reconhecer phishing"]),
  mkTut(9, "Reserva de sala de reunião", C.ADM, "02:48", "Reserve salas no calendário corporativo.", 184, ["Abrir agenda", "Selecionar sala", "Confirmar reserva"]),
  mkTut(10, "Configurando VPN corporativa", C.TI, "06:20", "Configure o cliente VPN para acesso remoto.", 437, ["Instalar cliente", "Importar perfil", "Testar conexão"]),
  mkTut(11, "Solicitação de reembolso", C.ADM, "05:10", "Envie relatório de despesas para reembolso.", 221, ["Criar relatório", "Anexar notas", "Enviar para aprovação"]),
];

function mkFaqs(category: KbCategory, items: [string, string][]): KbFaq[] {
  return items.map(([q, a], i) => ({
    id: `faq-${category}-${i}`,
    category,
    question: q,
    answer: a,
  }));
}

const faqs: KbFaq[] = [
  ...mkFaqs(C.TI, [
    ["Como redefinir minha senha?", "Acesse o portal de TI e clique em 'Esqueci minha senha'. Informe seu e-mail corporativo para receber o link."],
    ["Como solicitar um novo acesso a sistema?", "Abra um chamado em Tecnologia da Informação > Acessos > Novo acesso, informando o sistema desejado."],
    ["Não consigo conectar à VPN, o que fazer?", "Verifique sua conexão de internet. Se o problema persistir, abra um chamado em TI > Sistemas informando a mensagem de erro."],
    ["Como instalar uma impressora de rede?", "Siga o tutorial 'Instalação de impressora de rede' disponível na seção de Tutoriais."],
    ["Como ativar o MFA na minha conta?", "Acesse as configurações de segurança no portal corporativo e habilite a verificação em duas etapas."],
    ["Meu notebook está lento, o que pode ser?", "Consulte o artigo 'Dicas para melhorar o desempenho do Windows' e, se necessário, abra um chamado em TI."],
    ["Como recuperar um arquivo deletado?", "Verifique a Lixeira primeiro. Caso não esteja lá, abra um chamado em TI > Sistemas com data e nome do arquivo."],
    ["Posso instalar software pessoal no equipamento corporativo?", "Não. Somente softwares aprovados pela TI podem ser instalados em equipamentos corporativos."],
    ["Como identificar um e-mail de phishing?", "Verifique remetente, links suspeitos, anexos inesperados e erros de português. Em dúvida, reporte para TI."],
    ["Como solicitar troca de equipamento?", "Abra chamado em TI > Equipamentos informando modelo desejado e justificativa."],
    ["Esqueci meu PIN de acesso, como recuperar?", "Procure um técnico de TI presencial ou abra chamado em TI > Acessos > Reset de senha."],
  ]),
  ...mkFaqs(C.RH, [
    ["Como solicito férias?", "Acesse o portal de RH, selecione o período desejado e envie para aprovação do gestor."],
    ["Quantos dias de férias eu tenho?", "Consulte seu saldo de férias em RH > Meu perfil > Férias."],
    ["Como obter segunda via de holerite?", "Em RH > Holerite > Segunda via, selecione a competência."],
    ["Como atualizar meus dados cadastrais?", "Em RH > Meu perfil > Editar. Algumas alterações requerem aprovação."],
    ["Como enviar atestado médico?", "Em RH > Atestado > Envio, anexe a imagem ou PDF e informe o período."],
    ["Quais benefícios tenho direito?", "Acesse RH > Benefícios para ver a relação completa e como utilizar."],
    ["Como solicitar afastamento?", "Abra um chamado em RH > Afastamento informando motivo e período estimado."],
    ["Como funciona o vale-refeição?", "O valor é creditado no cartão até o 5º dia útil. Detalhes em RH > Benefícios."],
    ["Posso trocar minhas férias?", "Sim, com até 30 dias de antecedência e aprovação do gestor."],
    ["Como funciona o programa de home office?", "Consulte a política completa no artigo 'Política de home office'."],
    ["Como solicito licença paternidade/maternidade?", "Abra chamado em RH > Licenças com a documentação correspondente."],
  ]),
  ...mkFaqs(C.CMP, [
    ["Como abro uma solicitação de compra?", "Acesse Compras > Nova solicitação, preencha itens e envie para aprovação."],
    ["Como cadastrar um novo fornecedor?", "Acesse Compras > Fornecedores > Novo e preencha a documentação fiscal."],
    ["Quais documentos precisa o fornecedor?", "Cartão CNPJ, contrato social e certidões negativas."],
    ["Como acompanho minha solicitação?", "Em Meus Chamados > filtrar por categoria 'Compras'."],
    ["Qual o prazo de aprovação de compras?", "Depende do valor: até R$5k em 1 dia, acima de R$50k até 5 dias úteis."],
    ["Posso comprar com fornecedor não cadastrado?", "Não. Todo fornecedor precisa estar previamente homologado."],
    ["Como funciona a cotação?", "O sistema solicita ao menos 3 cotações para compras acima de R$2.000,00."],
    ["Quem aprova compras urgentes?", "Diretor da área e Compras conjuntamente, conforme alçada."],
    ["Posso cancelar uma solicitação?", "Sim, enquanto estiver em status 'Aberto'."],
    ["Como gerar relatório de compras?", "Em Relatórios > Por Categoria > Compras."],
  ]),
  ...mkFaqs(C.MKT, [
    ["Como solicito uma arte para campanha?", "Abra chamado em Marketing > Arte e envie briefing completo."],
    ["Posso usar a logo da empresa em material externo?", "Sim, desde que aprovado pelo Marketing."],
    ["Como solicito um vídeo institucional?", "Abra chamado em Marketing > Vídeo > Institucional."],
    ["Onde baixo os manuais de marca?", "Em Base de Conhecimento > Marketing > Identidade visual."],
    ["Como funciona o fluxo de aprovação de campanha?", "Briefing → Conceito → Produção → Aprovação final."],
    ["Quem aprova materiais externos?", "Gerente de Marketing e Diretoria, dependendo do alcance."],
    ["Posso usar fontes diferentes da padrão?", "Apenas as fontes da identidade visual oficial."],
    ["Como solicito o uso da loja oficial?", "Abra chamado em Marketing > Comunicação > Loja."],
  ]),
  ...mkFaqs(C.ADM, [
    ["Como reservo uma sala de reunião?", "Acesse a agenda corporativa e selecione a sala desejada."],
    ["Como solicito reembolso de despesa?", "Em Administrativo > Reembolso, anexe a NF e justificativa."],
    ["Como funciona o controle de ponto?", "O sistema registra entrada/saída automaticamente após login corporativo."],
    ["Como solicito viagem corporativa?", "Em Administrativo > Viagens, preencha destino, data e justificativa."],
    ["Quais documentos preciso para reembolso?", "Nota fiscal eletrônica e relatório justificando o gasto."],
    ["Posso adiantar valor para viagem?", "Sim, com aprovação prévia do gestor e do financeiro."],
    ["Como solicito material de escritório?", "Em Compras > Solicitação, categoria 'Material de Escritório'."],
    ["Como acesso o repositório de documentos?", "Solicite acesso ao Administrativo via chamado."],
    ["Como funciona a aprovação de despesas?", "Despesas acima do limite passam por gestor e financeiro."],
    ["Posso usar carro corporativo?", "Sim, mediante reserva prévia e responsável habilitado."],
    ["Como solicito crachá novo?", "Em Administrativo > Identificação > Solicitar."],
  ]),
];

interface KbStore {
  articles: KbArticle[];
  tutorials: KbTutorial[];
  faqs: KbFaq[];
  votes: Record<string, "up" | "down" | undefined>;
  suggestions: KbSuggestion[];
  vote: (articleId: string, v: "up" | "down") => void;
  incView: (articleId: string) => void;
  addSuggestion: (s: Omit<KbSuggestion, "createdAt">) => void;
}

export const useKb = create<KbStore>()(
  persist(
    (set, get) => ({
      articles,
      tutorials,
      faqs,
      votes: {},
      suggestions: [],
      vote: (id, v) => set((s) => ({ votes: { ...s.votes, [id]: v } })),
      incView: (id) =>
        set((s) => ({
          articles: s.articles.map((a) =>
            a.id === id ? { ...a, views: a.views + 1 } : a
          ),
        })),
      addSuggestion: (s) =>
        set((st) => ({
          suggestions: [{ ...s, createdAt: new Date().toISOString() }, ...st.suggestions],
        })),
    }),
    { name: "itu-kb-v1" }
  )
);

export const KB_CATEGORIES: { slug: string; name: KbCategory; description: string }[] = [
  { slug: "ti", name: C.TI, description: "Soluções e procedimentos de TI." },
  { slug: "rh", name: C.RH, description: "Políticas, processos e informações de RH." },
  { slug: "marketing", name: C.MKT, description: "Guias, padrões e materiais de marketing." },
  { slug: "compras", name: C.CMP, description: "Processos e orientações de compras." },
  { slug: "infraestrutura", name: C.INF, description: "Documentação e manuais de infraestrutura." },
  { slug: "administrativo", name: C.ADM, description: "Procedimentos e rotinas administrativas." },
];

export function categoryBySlug(slug: string) {
  return KB_CATEGORIES.find((c) => c.slug === slug);
}