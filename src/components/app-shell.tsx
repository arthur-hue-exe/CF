import { Link, useRouterState } from "@tanstack/react-router";
import type { ReactNode } from "react";
import {
  LayoutDashboard, UserPlus, UserMinus, FileText, Settings, Command,
  LogOut, ChevronLeft, ChevronRight, Lock, BookOpen, Terminal, HardDrive
} from "lucide-react";
import { Input } from "@/components/ui/input";
import type { ComponentType } from "react";
import { getCurrentUser, logoutUser } from "@/lib/auth";
import { useState, useEffect } from "react";
import { SpaceBackground } from "@/components/space-background";

type NavItem = {
  to: string;
  label: string;
  icon: ComponentType<{ className?: string }>;
  highlight?: boolean;
};
type NavSection = { group: string; items: NavItem[] };

const NAV: NavSection[] = [
  {
    group: "Visão Geral",
    items: [
      { to: "/dashboard", label: "Dashboard Central de Scripts", icon: LayoutDashboard },
    ],
  },
  {
    group: "Central de Automações & Scripts",
    items: [
      { to: "/admission", label: "Admissão — Executar Script", icon: UserPlus, highlight: true },
      { to: "/offboarding", label: "Desligamento — CyberBackup", icon: UserMinus, highlight: true },
      { to: "/vault", label: "Cofre de Senhas", icon: Lock },
      { to: "/kb", label: "Base de Conhecimento", icon: BookOpen },
    ],
  },
  {
    group: "Sistema & Segurança",
    items: [{ to: "/settings", label: "Configurações & Auditoria", icon: Settings }],
  },
];

export function AppShell({ children, title, breadcrumb }: { children: ReactNode; title: string; breadcrumb?: string[] }) {
  const path = useRouterState({ select: (s) => s.location.pathname });
  const [currentUser, setCurrentUser] = useState(getCurrentUser());
  const [isCollapsed, setIsCollapsed] = useState(false);

  useEffect(() => {
    setCurrentUser(getCurrentUser());
  }, []);

  const getInitials = (name: string) => {
    if (!name) return "PL";
    const parts = name.trim().split(" ");
    if (parts.length >= 2) return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
    return name.slice(0, 2).toUpperCase();
  };

  return (
    <div className="min-h-screen flex bg-background relative overflow-hidden">
      {/* Interactive Space Stars Background */}
      <SpaceBackground />

      {/* Sidebar */}
      <aside
        className={`hidden lg:flex flex-col shrink-0 border-r border-sidebar-border bg-sidebar/85 backdrop-blur-xl z-40 transition-all duration-300 ease-in-out relative ${
          isCollapsed ? "w-20" : "w-64"
        }`}
      >
        {/* Toggle Collapse Button */}
        <button
          onClick={() => setIsCollapsed(!isCollapsed)}
          title={isCollapsed ? "Expandir barra lateral" : "Recolher barra lateral"}
          className="absolute -right-3.5 top-20 h-7 w-7 rounded-full bg-card border border-border/80 text-foreground shadow-md grid place-items-center hover:bg-primary hover:text-primary-foreground transition-all z-50"
        >
          {isCollapsed ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
        </button>

        {/* Brand Header */}
        <div className="h-16 flex items-center gap-3 px-5 border-b border-sidebar-border overflow-hidden">
          <div className="relative h-8 w-8 rounded-lg bg-primary/15 border border-primary/30 grid place-items-center shrink-0">
            <Terminal className="h-4 w-4 text-primary" />
          </div>
          {!isCollapsed && (
            <div className="leading-tight truncate">
              <div className="text-sm font-bold tracking-tight">Central de Scripts</div>
              <div className="text-[10px] uppercase tracking-wider text-muted-foreground font-semibold">Planning Automações</div>
            </div>
          )}
        </div>

        {/* Navigation */}
        <nav className="flex-1 overflow-y-auto p-3 space-y-6">
          {NAV.map((section) => (
            <div key={section.group}>
              {!isCollapsed && (
                <div className="px-2 mb-2 text-[10px] uppercase tracking-wider text-muted-foreground font-bold">
                  {section.group}
                </div>
              )}
              <div className="space-y-0.5">
                {section.items.map(({ to, label, icon: Icon, highlight }) => {
                  const active = path === to;
                  return (
                    <Link
                      key={to}
                      to={to}
                      title={isCollapsed ? label : undefined}
                      className={[
                        "group flex items-center gap-3 rounded-lg px-2.5 py-2 text-sm transition-all duration-200",
                        active
                          ? "bg-primary/20 text-foreground border border-primary/30 font-semibold shadow-[0_0_12px_rgba(16,185,129,0.15)]"
                          : "text-muted-foreground hover:text-foreground hover:bg-sidebar-accent/70",
                      ].join(" ")}
                    >
                      <Icon className={`h-4 w-4 shrink-0 ${active || highlight ? "text-primary" : ""}`} />
                      {!isCollapsed && (
                        <>
                          <span className="truncate">{label}</span>
                          {highlight && !active && (
                            <span className="ml-auto text-[10px] px-1.5 py-0.5 rounded bg-primary/15 text-primary border border-primary/30 font-semibold">
                              Script
                            </span>
                          )}
                        </>
                      )}
                    </Link>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>

        {/* User Footer */}
        <div className="p-3 border-t border-sidebar-border text-xs text-muted-foreground space-y-2">
          {currentUser && (
            <div className="flex items-center justify-between p-2 rounded-lg bg-sidebar-accent/50 border border-sidebar-border overflow-hidden">
              <div className="flex items-center gap-2 overflow-hidden">
                <div className="h-7 w-7 rounded-full bg-primary/20 border border-primary/40 grid place-items-center text-xs font-bold text-primary shrink-0">
                  {getInitials(currentUser.nome)}
                </div>
                {!isCollapsed && (
                  <div className="truncate text-left leading-tight">
                    <div className="font-semibold text-foreground text-xs truncate">{currentUser.nome}</div>
                    <div className="text-[10px] text-muted-foreground truncate">Administrador TI</div>
                  </div>
                )}
              </div>
              {!isCollapsed && (
                <Link to="/login" onClick={logoutUser} title="Sair do sistema" className="text-muted-foreground hover:text-destructive p-1">
                  <LogOut className="h-3.5 w-3.5" />
                </Link>
              )}
            </div>
          )}
          {!isCollapsed && (
            <div className="flex items-center justify-between text-[11px] pt-1 px-1">
              <span>© Planning Scripts</span>
              <span className="opacity-70">Arthur Alves</span>
            </div>
          )}
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0 z-10 relative">
        <header className="h-16 border-b border-border/60 backdrop-blur-xl bg-background/70 sticky top-0 z-30">
          <div className="h-full px-4 md:px-8 flex items-center gap-4">
            <div className="flex-1 max-w-xl relative">
              <Terminal className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input placeholder="Pesquisar scripts de admissão, desligamento CyberBackup, cofres..." className="pl-9 bg-card/50 border-border/60" />
              <div className="hidden md:flex items-center gap-1 absolute right-2 top-1/2 -translate-y-1/2 text-[10px] text-muted-foreground border border-border/60 rounded px-1.5 py-0.5">
                <Command className="h-3 w-3" /> K
              </div>
            </div>

            <div className="ml-auto flex items-center gap-3">
              <div className="flex items-center gap-2.5 pl-2 border-l border-border/60">
                <div className="h-9 w-9 rounded-full bg-gradient-to-br from-primary to-[oklch(0.72_0.14_200)] grid place-items-center text-xs font-semibold text-primary-foreground">
                  {currentUser ? getInitials(currentUser.nome) : "AA"}
                </div>
                <div className="hidden md:block text-left">
                  <div className="text-xs font-semibold leading-none">{currentUser?.nome || "Arthur Alves"}</div>
                  <div className="text-[10px] text-muted-foreground mt-0.5 leading-none">{currentUser?.email || "arthur.alves@planning.com.br"}</div>
                </div>
              </div>
            </div>
          </div>
        </header>

        <main className="flex-1 px-4 md:px-8 py-6 animate-in fade-in duration-300">
          <div className="mb-6">
            <div className="text-xs text-muted-foreground">{(breadcrumb ?? ["Planning", title]).join(" / ")}</div>
            <h1 className="mt-1 text-2xl md:text-3xl font-semibold tracking-tight">{title}</h1>
          </div>
          {children}
        </main>

        <footer className="px-4 md:px-8 py-4 text-[11px] text-muted-foreground border-t border-border/60 flex items-center justify-between">
          <span>Central de Scripts Planning RH & TI Plataforma Standalone EXE</span>
          <span className="opacity-70">Desenvolvido por Arthur Alves</span>
        </footer>
      </div>
    </div>
  );
}
