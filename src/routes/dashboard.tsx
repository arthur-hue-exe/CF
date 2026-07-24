import { createFileRoute, Link } from "@tanstack/react-router";
import { AppShell } from "@/components/app-shell";
import { Button } from "@/components/ui/button";
import {
  Terminal, Play, UserPlus, UserMinus, ShieldCheck, HardDrive,
  Lock, BookOpen, Settings, CheckCircle2, Activity, Users, ArrowRight
} from "lucide-react";
import { getCurrentUser } from "@/lib/auth";
import { employees } from "@/data/employees";

export const Route = createFileRoute("/dashboard")({
  head: () => ({
    meta: [
      { title: "Dashboard — Central de Scripts Planning" },
      { name: "description", content: "Painel da Central de Scripts de Automação de Admissão, Desligamento e CyberBackup." },
    ],
  }),
  component: DashboardPage,
});

function DashboardPage() {
  const currentUser = getCurrentUser();

  return (
    <AppShell title="Central de Scripts — Dashboard" breadcrumb={["Planning", "Visão Geral", "Dashboard"]}>
      <div className="space-y-6">
        {/* Banner */}
        <div className="glass rounded-2xl p-6 border border-border/60 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="h-12 w-12 rounded-xl bg-primary/15 border border-primary/30 grid place-items-center shrink-0">
              <Terminal className="h-6 w-6 text-primary" />
            </div>
            <div>
              <h2 className="text-xl font-semibold tracking-tight">Plataforma Central de Scripts & Automações</h2>
              <p className="text-sm text-muted-foreground mt-0.5">
                Execução centralizada de scripts de admissão, desligamento CyberBackup, cofre de senhas e auditoria.
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2 text-xs font-mono text-emerald-400 bg-emerald-500/10 px-3 py-2 rounded-lg border border-emerald-500/20">
            <ShieldCheck className="h-4 w-4 text-primary" />
            <span>Perfil: {currentUser?.nome || "Arthur Alves"} (Admin)</span>
          </div>
        </div>

        {/* Metrics Grid */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="glass rounded-xl p-5 border border-border/60">
            <div className="flex items-center justify-between">
              <span className="text-xs text-muted-foreground font-medium">Administradores TI</span>
              <Users className="h-4 w-4 text-primary" />
            </div>
            <div className="mt-3 flex items-baseline justify-between">
              <span className="text-3xl font-bold text-foreground">{employees.length}</span>
              <span className="text-xs text-emerald-400 font-semibold bg-emerald-500/10 px-2 py-0.5 rounded">Autorizados</span>
            </div>
            <p className="text-xs text-muted-foreground mt-2">Senha: cavalossovieticos</p>
          </div>

          <div className="glass rounded-xl p-5 border border-border/60">
            <div className="flex items-center justify-between">
              <span className="text-xs text-muted-foreground font-medium">Script CyberBackup</span>
              <HardDrive className="h-4 w-4 text-sky-400" />
            </div>
            <div className="mt-3 flex items-baseline justify-between">
              <span className="text-3xl font-bold text-foreground">CyberBackup.ps1</span>
            </div>
            <p className="text-xs text-sky-400 mt-2 truncate">C:\Users\arthur.alves\Desktop\backup Automação\CyberBackup</p>
          </div>

          <div className="glass rounded-xl p-5 border border-border/60">
            <div className="flex items-center justify-between">
              <span className="text-xs text-muted-foreground font-medium">Automações de Admissão</span>
              <UserPlus className="h-4 w-4 text-indigo-400" />
            </div>
            <div className="mt-3 flex items-baseline justify-between">
              <span className="text-3xl font-bold text-foreground">Rede / Local</span>
              <span className="text-xs text-indigo-400 font-semibold bg-indigo-500/10 px-2 py-0.5 rounded">UNC</span>
            </div>
            <p className="text-xs text-muted-foreground mt-2">Suporte a scripts da máquina e servidor</p>
          </div>

          <div className="glass rounded-xl p-5 border border-border/60">
            <div className="flex items-center justify-between">
              <span className="text-xs text-muted-foreground font-medium">Cofre CSPRNG</span>
              <Lock className="h-4 w-4 text-pink-400" />
            </div>
            <div className="mt-3 flex items-baseline justify-between">
              <span className="text-3xl font-bold text-foreground">AES-256</span>
              <span className="text-xs text-pink-400 font-semibold bg-pink-500/10 px-2 py-0.5 rounded">30s Auto-Clean</span>
            </div>
            <p className="text-xs text-muted-foreground mt-2">Segredos cifrados & auditoria</p>
          </div>
        </div>

        {/* Action Modules Shortcut Cards */}
        <div className="grid md:grid-cols-2 gap-6">
          <Link
            to="/admission"
            className="glass rounded-xl p-6 border border-border/60 hover:border-primary/40 transition-all space-y-3 group"
          >
            <div className="flex items-center justify-between">
              <div className="h-10 w-10 rounded-lg bg-primary/15 border border-primary/30 grid place-items-center">
                <UserPlus className="h-5 w-5 text-primary" />
              </div>
              <ArrowRight className="h-5 w-5 text-muted-foreground group-hover:text-primary transition-colors" />
            </div>
            <h3 className="text-lg font-semibold text-foreground">Central de Scripts — Admissão</h3>
            <p className="text-xs text-muted-foreground">
              Forneça caminhos de script da máquina ou do servidor de arquivos (UNC) com dados do colaborador para execução direta.
            </p>
          </Link>

          <Link
            to="/offboarding"
            className="glass rounded-xl p-6 border border-border/60 hover:border-primary/40 transition-all space-y-3 group"
          >
            <div className="flex items-center justify-between">
              <div className="h-10 w-10 rounded-lg bg-sky-500/15 border border-sky-500/30 grid place-items-center">
                <UserMinus className="h-5 w-5 text-sky-400" />
              </div>
              <ArrowRight className="h-5 w-5 text-muted-foreground group-hover:text-sky-400 transition-colors" />
            </div>
            <h3 className="text-lg font-semibold text-foreground">Central de Scripts — Desligamento & CyberBackup</h3>
            <p className="text-xs text-muted-foreground">
              Importe a planilha com Modelo do Notebook (Hostname ex: GT-666666), Usuário AD e Nome para rodar o backup com log de quem executou em qual máquina.
            </p>
          </Link>
        </div>
      </div>
    </AppShell>
  );
}
