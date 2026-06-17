Escopo grande. Vou entregar tudo em uma passada, mantendo layout/visual e números atuais quando o usuário pediu. Dados são demo (em memória / store local), sem backend.

## 1. Relatórios (`src/routes/relatorios.tsx`)
Layout e números base preservados. Acrescentar interatividade por cima.

- **Dataset base demo** (`src/lib/reports-data.ts`): gera ~400 chamados sintéticos com setor, categoria, responsável, status, data, SLA — calibrado para somar nos totais já exibidos quando sem filtros.
- **Filtros funcionais** (controlled state): Período (de/até), Setor, Categoria, Responsável, Status. Botão "Limpar filtros" reseta. "Gerar Relatório" reaplica + toast + loading spinner curto.
- **Chips** de filtros ativos abaixo do bloco com X para remover individualmente.
- **Cards "Tipos de Relatórios"** clicáveis — destacam o selecionado (ring brand) e exibem painel "Detalhes do relatório" abaixo (descrição + métricas-chave + breakdown apropriado ao tipo).
- **Indicadores, pie, linha, gauge SLA, tabela** recalculados a partir do dataset filtrado. Quando sem filtros, mostram os números originais.
- **Gráficos interativos**: Tooltip já vem do Recharts; adicionar `onClick` em Pie (filtra por status) e na Legenda; cursor `pointer`; destaque (stroke) na fatia selecionada.
- **Tabela "Detalhamento"**: linhas clicáveis abrem **Sheet/Dialog lateral** com lista dos chamados daquela categoria + métricas.
- **Exportação**: PDF (via window.print de um container oculto formatado) e Excel (CSV com extensão `.xls` aceito pelo Excel) gerados a partir dos dados filtrados, baixam blob.
- **Loading/feedback**: spinner ao gerar; toasts em todas ações; hover refinado.

## 2. Base de Conhecimento — refator completo
Vira módulo navegável com rotas dedicadas.

- **Store** (`src/store/kb.ts`): artigos (20+), tutoriais (10+), faqs (50+), categorias, ratings, sugestões.
- **Páginas novas**:
  - `base-conhecimento.tsx` (atual): mantém estética, adiciona busca funcional, tabs Artigos/Tutoriais/FAQ com conteúdo real, categorias clicáveis, modal "Enviar solicitação".
  - `base-conhecimento.artigo.$id.tsx`: página do artigo (título, categoria, autor, datas, views, conteúdo, imprimir/compartilhar, útil/não útil, relacionados).
  - `base-conhecimento.tutorial.$id.tsx`: thumbnail/player placeholder, descrição, passos, anexos.
  - `base-conhecimento.categoria.$slug.tsx`: descrição + artigos/tutoriais/FAQs da categoria.
  - `base-conhecimento.faq.tsx`: accordion por categoria com 50+ QAs.
- Botão "Imprimir" usa `window.print()`, "Compartilhar" copia URL.

## 3. Administração (`src/routes/administracao.tsx`)
Layout preservado. Tudo interativo.

- **Store admin** (`src/store/admin.ts`): usuários (extende lista atual), setores, categorias, slas, atividades, perfis/permissões — persistido.
- **Tabela usuários**: filtros (busca/setor/perfil/status) e paginação simples funcionando.
- Ações: Visualizar (sheet), Editar (modal), Ativar/Desativar (toggle), Redefinir senha (dialog), Alterar perfil/setor (no edit modal). Menu 3-pontos com essas ações.
- **Novo Usuário**: modal com Nome/E-mail/Login/Cargo/Setor/Perfil/Status → adiciona ao store.
- **Exportar**: CSV de usuários filtrados.
- **Módulos** Setores/Categorias/SLA/Configurações Gerais: clique troca o "painel ativo" abaixo da grade de módulos (mantém o card de Usuários como padrão). Cada painel:
  - **Setores**: CRUD + contagem usuários/chamados (computa do store de demands).
  - **Categorias**: árvore Setor → Categoria com CRUD e toggle ativo.
  - **SLA**: tabela com Baixa/Média/Alta/Crítica editáveis + indicadores demo.
  - **Configurações Gerais**: seções Dados da empresa / Identidade visual / Notificações / Fluxos / Segurança com inputs demo + "Salvar" (toast).
- **Permissões por Perfil**: cards clicáveis → modal com permissões/módulos/restrições e botão "Editar Permissões" (toast simulação).
- **Atividades Recentes**: itens clicáveis → sheet com detalhes. Botão "Ver histórico completo" → lista expandida.

## 4. Debug final
Após implementar, rodar pelo preview cada rota (`/`, `/solicitar`, `/chamados`, `/chamados/$id`, `/meus-chamados`, `/base-conhecimento`, sub-rotas KB, `/relatorios`, `/administracao`, `/notificacoes`) e ler console/network. Corrigir erros encontrados.

## Detalhes técnicos
- Sem backend / Lovable Cloud nesta entrega — tudo em Zustand + localStorage.
- Reuso de shadcn: Dialog, Sheet, Accordion, DropdownMenu, Select, Popover (Calendar p/ período), Sonner toasts.
- Sem dependências novas — Recharts, lucide, zustand, date-fns já presentes.
- Exportações: CSV via Blob; PDF via `window.print()` em container dedicado (sem libs).
- Tipos novos em `src/types/kb.ts` e `src/types/admin.ts`.

Pronto para executar?
