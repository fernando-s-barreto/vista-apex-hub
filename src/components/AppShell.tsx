import { Link, useRouterState, useNavigate } from "@tanstack/react-router";
import { useEffect, useState, type ReactNode } from "react";
import {
  LayoutDashboard,
  PlusCircle,
  Inbox,
  BookOpen,
  BarChart3,
  Bell,
  Settings,
  ChevronsLeft,
  ChevronsRight,
  ChevronDown,
  LogOut,
  Menu,
  X,
} from "lucide-react";
import { useUnreadCount, useStore } from "@/store/demands";
import logo from "@/assets/logo-ituniverse.png.asset.json";
import { ThemeToggle } from "@/components/ThemeToggle";

type NavItem = {
  to: string;
  label: string;
  icon: typeof LayoutDashboard;
  withBadge?: boolean;
  matchPrefix?: string;
  sub?: { to: string; label: string }[];
};

const nav: NavItem[] = [
  { to: "/notificacoes", label: "Notificações", icon: Bell, withBadge: true },
  { to: "/solicitar", label: "Solicitar Demanda", icon: PlusCircle },
  {
    to: "/chamados",
    label: "Chamados",
    icon: Inbox,
    matchPrefix: "/chamados",
    sub: [
      { to: "/meus-chamados", label: "Meus Chamados" },
      { to: "/chamados", label: "Chamados Recebidos" },
    ],
  },
  { to: "/base-conhecimento", label: "Base de Conhecimento", icon: BookOpen },
  { to: "/", label: "Dashboard", icon: LayoutDashboard },
  { to: "/relatorios", label: "Relatórios", icon: BarChart3 },
  { to: "/administracao", label: "Administração", icon: Settings },
];

const adminSub: { key: string; label: string }[] = [
  { key: "usuarios", label: "Usuários" },
  { key: "setores", label: "Setores" },
  { key: "categorias", label: "Categorias" },
  { key: "sla", label: "SLA" },
  { key: "config", label: "Configurações Gerais" },
];

export function AppShell({ children }: { children: ReactNode }) {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const search = useRouterState({ select: (s) => s.location.search as Record<string, unknown> });
  const navigate = useNavigate();
  const unread = useUnreadCount();
  const user = useStore((s) => s.currentUser);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const authed = localStorage.getItem("itu_auth") === "1";
    if (!authed) navigate({ to: "/login" });
  }, [navigate]);

  // Close mobile drawer on route change
  useEffect(() => { setMobileOpen(false); }, [pathname]);

  function signOut() {
    try { localStorage.removeItem("itu_auth"); } catch {}
    navigate({ to: "/login" });
  }

  return (
    <div className="flex min-h-screen bg-background">
      {/* Mobile hamburger */}
      <button
        onClick={() => setMobileOpen(true)}
        className="fixed left-3 top-3 z-30 grid h-10 w-10 place-items-center rounded-lg bg-sidebar text-sidebar-foreground shadow-lg lg:hidden"
        aria-label="Abrir menu"
      >
        <Menu className="h-5 w-5" />
      </button>

      {/* Mobile overlay */}
      {mobileOpen && (
        <button
          aria-label="Fechar menu"
          onClick={() => setMobileOpen(false)}
          className="fixed inset-0 z-40 bg-black/50 lg:hidden"
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-50 flex flex-col bg-sidebar text-sidebar-foreground transition-all duration-200 lg:static
          ${collapsed ? "lg:w-[78px]" : "lg:w-[260px]"}
          w-[270px] ${mobileOpen ? "translate-x-0" : "-translate-x-full"} lg:translate-x-0 shrink-0`}
      >
        {/* Mobile close + collapse desktop button */}
        <div className="flex items-center justify-between px-3 pt-3 lg:hidden">
          <span className="text-xs font-semibold tracking-wider text-sidebar-muted">MENU</span>
          <button
            onClick={() => setMobileOpen(false)}
            className="grid h-8 w-8 place-items-center rounded-md text-sidebar-muted hover:bg-white/10 hover:text-sidebar-foreground"
            aria-label="Fechar menu"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Desktop collapse button — moved to top, more visible */}
        <button
          onClick={() => setCollapsed((c) => !c)}
          className="mx-3 mt-3 hidden items-center justify-center gap-2 rounded-lg bg-white/5 px-3 py-2 text-xs font-medium text-sidebar-muted hover:bg-white/10 hover:text-sidebar-foreground lg:flex"
          title={collapsed ? "Expandir menu" : "Recolher menu"}
        >
          {collapsed ? <ChevronsRight className="h-4 w-4" /> : <ChevronsLeft className="h-4 w-4" />}
          {!collapsed && <span>Recolher</span>}
        </button>

        <div className="flex flex-col items-center gap-2 px-4 pt-6 pb-5">
          <img
            src={logo.url}
            alt="IT Universe"
            className="h-12 w-12 object-contain drop-shadow-[0_4px_12px_rgba(239,57,53,0.45)]"
          />
          {!collapsed && (
            <div className="text-center leading-tight">
              <div className="text-[15px] font-bold tracking-wide">IT UNIVERSE</div>
              <div className="text-[10px] font-semibold tracking-[0.18em] text-brand">
                DEMAND MANAGER
              </div>
            </div>
          )}
        </div>

        <nav className="mt-2 flex-1 space-y-1 overflow-y-auto px-3">
          {nav.map((item) => {
            const inGroup = item.sub
              ? item.sub.some((s) => pathname === s.to || pathname.startsWith(s.to + "/"))
              : false;
            const active =
              item.to === "/"
                ? pathname === "/"
                : pathname === item.to || pathname.startsWith(item.to + "/") || inGroup;
            const Icon = item.icon;
            const badge = item.withBadge ? unread : 0;
            return (
              <div key={item.to}>
                <Link
                  to={item.sub ? item.sub[0].to : item.to}
                  className={`group flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
                    active
                      ? "bg-brand text-brand-foreground shadow-md"
                      : "text-sidebar-foreground/80 hover:bg-white/5 hover:text-sidebar-foreground"
                  }`}
                >
                  <Icon className="h-5 w-5 shrink-0" />
                  {!collapsed && <span className="flex-1 truncate">{item.label}</span>}
                  {!collapsed && badge > 0 ? (
                    <span className="grid h-5 min-w-5 place-items-center rounded-full bg-brand px-1.5 text-[11px] font-semibold text-brand-foreground">
                      {badge}
                    </span>
                  ) : null}
                </Link>
                {item.sub && active && !collapsed && (
                  <div className="ml-4 mt-1 space-y-0.5 border-l border-white/10 pl-3">
                    {item.sub.map((s) => {
                      const subActive = pathname === s.to || pathname.startsWith(s.to + "/");
                      return (
                        <Link
                          key={s.to + s.label}
                          to={s.to}
                          className={`block rounded-md px-2.5 py-1.5 text-[13px] ${
                            subActive
                              ? "text-sidebar-foreground font-semibold"
                              : "text-sidebar-muted hover:text-sidebar-foreground"
                          }`}
                        >
                          <span
                            className={`mr-2 inline-block h-1.5 w-1.5 rounded-full ${
                              subActive ? "bg-brand" : "bg-current opacity-60"
                            }`}
                          />
                          {s.label}
                        </Link>
                      );
                    })}
                  </div>
                )}
                {item.to === "/administracao" && active && !collapsed && (
                  <div className="ml-4 mt-1 space-y-0.5 border-l border-white/10 pl-3">
                    {adminSub.map((s) => {
                      const subActive = pathname === "/administracao" && (search?.m === s.key || (!search?.m && s.key === "usuarios"));
                      return (
                        <Link
                          key={s.key}
                          to="/administracao"
                          search={{ m: s.key }}
                          className={`block rounded-md px-2.5 py-1.5 text-[13px] ${
                            subActive
                              ? "text-sidebar-foreground font-semibold"
                              : "text-sidebar-muted hover:text-sidebar-foreground"
                          }`}
                        >
                          <span className={`mr-2 inline-block h-1.5 w-1.5 rounded-full ${subActive ? "bg-brand" : "bg-current opacity-60"}`} />
                          {s.label}
                        </Link>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}
        </nav>

        <div className="border-t border-white/5 p-3">
          <div className="flex items-center gap-3 rounded-lg px-2 py-2">
            <div className="grid h-9 w-9 place-items-center rounded-full bg-brand text-xs font-semibold text-brand-foreground">
              {user.initials}
            </div>
            {!collapsed && (
              <div className="flex-1 min-w-0">
                <div className="truncate text-sm font-medium">{user.name}</div>
                <div className="flex items-center gap-1.5 text-[11px] text-sidebar-muted">
                  <span className="h-1.5 w-1.5 rounded-full bg-success" /> Online
                </div>
              </div>
            )}
            {!collapsed && (
              <button
                onClick={signOut}
                title="Sair"
                className="grid h-7 w-7 place-items-center rounded-md text-sidebar-muted hover:bg-white/10 hover:text-sidebar-foreground"
              >
                <LogOut className="h-4 w-4" />
              </button>
            )}
          </div>
        </div>
      </aside>

      <main className="min-w-0 flex-1">{children}</main>
    </div>
  );
}

export function PageHeader({
  title,
  subtitle,
  right,
}: {
  title: ReactNode;
  subtitle?: string;
  right?: ReactNode;
}) {
  const unread = useUnreadCount();
  const user = useStore((s) => s.currentUser);
  return (
    <div className="flex flex-wrap items-start justify-between gap-4 px-4 pl-16 pt-5 pb-4 sm:px-6 lg:px-8 lg:pl-8 lg:pt-7">
      <div className="min-w-0 flex-1">
        <h1 className="truncate text-xl font-bold tracking-tight text-foreground sm:text-2xl lg:text-3xl">{title}</h1>
        {subtitle && <p className="mt-1 text-xs text-muted-foreground sm:text-sm">{subtitle}</p>}
      </div>
      <div className="flex items-center gap-2 sm:gap-3 lg:gap-4">
        {right}
        <ThemeToggle />
        <Link to="/notificacoes" className="relative">
          <span className="grid h-10 w-10 place-items-center rounded-full text-muted-foreground hover:bg-muted">
            <Bell className="h-5 w-5" />
          </span>
          {unread > 0 && (
            <span className="absolute -right-0.5 -top-0.5 grid h-5 w-5 place-items-center rounded-full bg-brand text-[10px] font-bold text-brand-foreground ring-2 ring-background">
              {unread}
            </span>
          )}
        </Link>
        <div className="hidden items-center gap-3 rounded-full pl-2 pr-3 py-1.5 hover:bg-muted sm:flex">
          <div className="grid h-9 w-9 place-items-center rounded-full bg-brand text-xs font-semibold text-brand-foreground">
            {user.initials}
          </div>
          <div className="hidden leading-tight lg:block">
            <div className="text-sm font-semibold">{user.name}</div>
            <div className="text-[11px] text-muted-foreground">{user.role}</div>
          </div>
          <ChevronDown className="hidden h-4 w-4 text-muted-foreground lg:block" />
        </div>
      </div>
    </div>
  );
}
