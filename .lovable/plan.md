## Plano de melhorias

### 1. Tema claro/escuro 🌙
- Adicionar variáveis `oklch` para tema escuro em `src/styles.css` (já existem tokens claros; criar `.dark` com fundo escuro, surfaces, contrastes corretos para cards, sidebar, gráficos).
- Hook `useTheme` em `src/hooks/use-theme.tsx` com persistência em `localStorage` (`itu_theme`) e classe `dark` no `<html>`.
- Botão de toggle (Sol/Lua) no `PageHeader` ao lado do sino de notificações.
- Ajustar Recharts: trocar cores fixas (`white`, `#1f2937`, `oklch(0.92 ...)`) por `var(--muted)` / `var(--foreground)` para o gauge/pies adaptarem.

### 2. Atalhos rápidos no Dashboard ⚡
- Nova faixa logo abaixo do `PageHeader` com 4 cards-ação clicáveis:
  - **Nova Solicitação** → `/solicitar`
  - **Meus Pendentes** → `/meus-chamados?status=Aberto`
  - **Chamados em Atraso** → `/chamados?status=...` com badge contagem
  - **Notificações** → `/notificacoes` com badge unread
- Visual: gradiente leve, ícone grande, número-chave da loja.

### 3. Painel SLA em tempo real ⏱️
- Novo card no Dashboard "SLA - Atenção Imediata" listando até 5 chamados com SLA vencendo nas próximas horas.
- Contagem regressiva atualizada via `setInterval` de 60s usando `slaInfo()` de `demand-utils`.
- Cor da linha conforme risco (warning/brand). Clique navega para `/chamados/$id`.
- Mini-indicador no header da página (pill com "X em risco") visível em todas as telas autenticadas (opcional, dentro do `PageHeader`).

### 4. Leaderboard de Analistas 🏆
- Nova rota `/relatorios/leaderboard` (e card de entrada na página Relatórios).
- Calcula a partir de `useStore.demands`: para cada `assignee`:
  - chamados resolvidos, tempo médio de resolução, % dentro do SLA, nota média de satisfação.
- Pódio top-3 (ouro/prata/bronze com medalhas) + tabela ranqueada.
- Badges automáticos: "Mais rápido", "Mais avaliações 5★", "Maior volume".
- Filtros: período (mês/trimestre/ano) e setor.

### 5. Responsividade mobile 📱
Problemas atuais: sidebar fixa de 260px ocupa metade da tela; `PageHeader` e barras de filtros quebram; tabelas estouram.

- **Sidebar mobile**: abaixo de `md` a sidebar vira drawer (off-canvas) controlado por botão "hambúrguer" no topo. Reaproveitar a estrutura atual; adicionar overlay e estado `mobileOpen`. Botão de recolher ganha posição mais óbvia (topo do menu, ícone maior) também no desktop.
- **PageHeader**: aplicar padrão `grid grid-cols-[minmax(0,1fr)_auto]` com `min-w-0`/`truncate`; reduzir tipografia para `text-xl sm:text-3xl`; ocultar bloco "nome/role" do usuário no mobile (mantém só avatar).
- **Filtros e abas**: trocar `flex flex-wrap` por `grid grid-cols-2 sm:flex` em Chamados, Meus Chamados, Relatórios; barras de filtros ganham `overflow-x-auto`.
- **Tabelas**: wrapper com `overflow-x-auto`; em Chamados/Meus Chamados, em telas `<sm` exibir versão em cards (uma lista simples) em vez da tabela.
- **Dashboard**: `px-8` → `px-4 sm:px-8`; KPIs em 1 col mobile.
- **Login**: padding e largura já OK, só validar.

### 6. Ajustes na tela de login 🔐
- Placeholders: `Usuário` (apenas o texto literal "Usuário") e `Senha` (texto literal "Senha"). 
- Remover o bloco "Acesso demo" que exibe usuário/senha em texto.

### Arquivos
- Novos: `src/hooks/use-theme.tsx`, `src/components/ThemeToggle.tsx`, `src/routes/relatorios.leaderboard.tsx`.
- Editar: `src/styles.css`, `src/components/AppShell.tsx`, `src/routes/index.tsx`, `src/routes/login.tsx`, `src/routes/chamados.index.tsx`, `src/routes/meus-chamados.tsx`, `src/routes/relatorios.tsx`, `src/routes/solicitar.tsx`, `src/routes/administracao.tsx`, `src/routes/base-conhecimento.tsx`.

Sem novas dependências. Tudo segue rodando em Zustand + localStorage.
