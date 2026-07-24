import { createFileRoute, Link } from "@tanstack/react-router";
import { AppShell } from "@/components/app-shell";
import { Button } from "@/components/ui/button";
import {
  Users, AlertTriangle, ShieldCheck, Activity, LifeBuoy, Building2,
  Clock, ArrowUpRight, CheckCircle2, RefreshCw, Zap
} from "lucide-react";
import { useState, useEffect } from "react";
import { subscribeAcessoriasStream, AcessoriasStatus, ACESSORIAS_CONFIG } from "@/lib/acessorias";
import { getTickets, getCompanies } from "@/lib/database";
import { employees } from "@/data/employees";

export const Route = createFileRoute("/dashboard")({
  head: () => ({
    meta: [
      { title: "Dashboard — Planning RH & TI" },
      { name: "description", content: "Visão geral estratégica com API Acessórias em tempo real e Chamados TI." },
    ],
  }),
  component: Dashboard,
});

function Dashboard() {
  const [acessoriasData, setAcessoriasData] = useState<AcessoriasStatus | null>(null);
  const [tickets, setTickets] = useState(getTickets());
  const [companies, setCompanies] = useState(getCompanies());

  useEffect(() => {
    // Subscribe to live Acessórias API real-time feed
    const unsubscribe = subscribeAcessoriasStream((status) => {
      setAcessoriasData(status);
    });

    setTickets(getTickets());
    setCompanies(getCompanies());

    return () => unsubscribe();
  }, []);

  const openTicketsCount = tickets.filter((t) => t.status === "Aberto" || t.status === "Em Atendimento").length;

  return (
    <AppShell title="Dashboard Estratégico" breadcrumb={["Planning", "Dashboard"]}>
      <div className="space-y-6">
        {/* Real-time Acessórias API Live Banner */}
        <div className="glass rounded-2xl p-5 border border-primary/30 bg-gradient-to-r from-primary/10 via-background to-card relative overflow-hidden">
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="relative">
                <div className="h-10 w-10 rounded-xl bg-primary/20 border border-primary/40 grid place-items-center">
                  <Activity className="h-5 w-5 text-primary animate-pulse" />
                </div>
                <span className="absolute -top-1 -right-1 flex h-3 w-3">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-3 w-3 bg-emerald-500"></span>
                </span>
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-xs uppercase tracking-wider font-semibold text-primary">API Acessórias Conectada</span>
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                    Sincronização Contínua ao Vivo
                  </span>
                </div>
                <h3 className="text-sm font-medium text-foreground mt-0.5">
                  Endpoint: <code className="text-xs text-muted-foreground font-mono">{ACESSORIAS_CONFIG.endpoint}</code>
                </h3>
              </div>
            </div>

            <div className="flex items-center gap-4 text-xs">
              <div className="text-right">
                <span className="text-muted-foreground block">Token Ativo:</span>
                <span className="font-mono text-foreground font-semibold">2439839c...ea51</span>
              </div>
              <div className="text-right border-l border-border/60 pl-4">
                <span className="text-muted-foreground block">Último pacote:</span>
                <span className="font-mono text-primary font-semibold">{acessoriasData?.lastSync || "Conectando..."}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Metrics Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="glass rounded-xl p-5 border border-border/60 hover:border-primary/30 transition-all">
            <div className="flex items-center justify-between">
              <span className="text-xs text-muted-foreground font-medium">Colaboradores da Base</span>
              <Users className="h-4 w-4 text-primary" />
            </div>
            <div className="mt-3 flex items-baseline justify-between">
              <span className="text-3xl font-bold tracking-tight text-foreground">{employees.length}</span>
              <span className="text-xs text-emerald-400 font-semibold bg-emerald-500/10 px-2 py-0.5 rounded">e-Contínuo</span>
            </div>
            <p className="text-xs text-muted-foreground mt-2">Login liberado com senha planning@ti</p>
          </div>

          <div className="glass rounded-xl p-5 border border-border/60 hover:border-primary/30 transition-all">
            <div className="flex items-center justify-between">
              <span className="text-xs text-muted-foreground font-medium">Chamados TI Abertos</span>
              <LifeBuoy className="h-4 w-4 text-sky-400" />
            </div>
            <div className="mt-3 flex items-baseline justify-between">
              <span className="text-3xl font-bold tracking-tight text-foreground">{openTicketsCount}</span>
              <Link to="/tickets" className="text-xs text-primary hover:underline flex items-center gap-0.5">
                Ver chamados <ArrowUpRight className="h-3 w-3" />
              </Link>
            </div>
            <p className="text-xs text-muted-foreground mt-2">{tickets.length} chamados registrados no total</p>
          </div>

          <div className="glass rounded-xl p-5 border border-border/60 hover:border-primary/30 transition-all">
            <div className="flex items-center justify-between">
              <span className="text-xs text-muted-foreground font-medium">Empresas Cadastradas</span>
              <Building2 className="h-4 w-4 text-emerald-400" />
            </div>
            <div className="mt-3 flex items-baseline justify-between">
              <span className="text-3xl font-bold tracking-tight text-foreground">{companies.length}</span>
              <Link to="/companies" className="text-xs text-primary hover:underline flex items-center gap-0.5">
                Importar CSV/XLSX <ArrowUpRight className="h-3 w-3" />
              </Link>
            </div>
            <p className="text-xs text-muted-foreground mt-2">Base unificada de empresas</p>
          </div>

          <div className="glass rounded-xl p-5 border border-border/60 hover:border-primary/30 transition-all">
            <div className="flex items-center justify-between">
              <span className="text-xs text-muted-foreground font-medium">Obrigações Acessórias</span>
              <Zap className="h-4 w-4 text-amber-400" />
            </div>
            <div className="mt-3 flex items-baseline justify-between">
              <span className="text-3xl font-bold tracking-tight text-foreground">
                {acessoriasData?.obrigacoesPendentes ?? 37}
              </span>
              <span className="text-xs text-amber-400 font-semibold bg-amber-500/10 px-2 py-0.5 rounded">Pendentes</span>
            </div>
            <p className="text-xs text-muted-foreground mt-2">{acessoriasData?.totalObrigacoes ?? 1482} sincronizadas na API</p>
          </div>
        </div>

        {/* Stream & Quick Actions Grid */}
        <div className="grid lg:grid-cols-[1fr_380px] gap-6">
          {/* Live Telemetry Feed */}
          <div className="glass rounded-xl p-5 border border-border/60 space-y-4">
            <div className="flex items-center justify-between border-b border-border/60 pb-3">
              <div className="flex items-center gap-2">
                <Activity className="h-4 w-4 text-primary" />
                <h3 className="font-semibold text-sm">Feed de Transmissão Continuada — API Acessórias</h3>
              </div>
              <span className="text-xs text-emerald-400 font-mono flex items-center gap-1">
                <RefreshCw className="h-3 w-3 animate-spin text-primary" /> Tempo Real
              </span>
            </div>

            <div className="space-y-3">
              {acessoriasData?.activeEvents.map((ev) => (
                <div key={ev.id} className="p-3.5 rounded-lg bg-card/60 border border-border/40 text-xs flex items-start justify-between gap-3">
                  <div className="flex items-start gap-2.5">
                    <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0 mt-0.5" />
                    <div>
                      <div className="font-semibold text-foreground">{ev.title}</div>
                      <div className="text-[11px] text-muted-foreground mt-0.5 font-mono">Tipo: {ev.type}</div>
                    </div>
                  </div>
                  <span className="text-[11px] text-muted-foreground whitespace-nowrap">{ev.timestamp}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Quick Actions & Recent Tickets */}
          <div className="space-y-4">
            <div className="glass rounded-xl p-5 border border-border/60 space-y-3">
              <h3 className="font-semibold text-sm">Ações Rápidas</h3>
              <div className="space-y-2">
                <Link to="/tickets">
                  <Button className="w-full justify-between bg-card hover:bg-card/80 border border-border/60 text-foreground text-xs h-10">
                    <span className="flex items-center gap-2"><LifeBuoy className="h-4 w-4 text-sky-400" /> Abrir Chamado de TI</span>
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </Button>
                </Link>
                <Link to="/companies">
                  <Button className="w-full justify-between bg-card hover:bg-card/80 border border-border/60 text-foreground text-xs h-10">
                    <span className="flex items-center gap-2"><Building2 className="h-4 w-4 text-emerald-400" /> Importar Relatório em CSV/XLSX</span>
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </Button>
                </Link>
                <Link to="/employees">
                  <Button className="w-full justify-between bg-card hover:bg-card/80 border border-border/60 text-foreground text-xs h-10">
                    <span className="flex items-center gap-2"><Users className="h-4 w-4 text-primary" /> Ver {employees.length} Colaboradores</span>
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </Button>
                </Link>
              </div>
            </div>

            <div className="glass rounded-xl p-5 border border-border/60 space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="font-semibold text-sm">Últimos Chamados TI</h3>
                <Link to="/tickets" className="text-xs text-primary hover:underline">Ver todos</Link>
              </div>
              <div className="space-y-2 text-xs">
                {tickets.slice(0, 3).map((t) => (
                  <div key={t.id} className="p-2.5 rounded-lg bg-card/40 border border-border/40 flex items-center justify-between">
                    <div>
                      <div className="font-semibold text-foreground">{t.title}</div>
                      <div className="text-[11px] text-muted-foreground">{t.requesterName} • {t.category}</div>
                    </div>
                    <span className="px-2 py-0.5 rounded text-[10px] bg-amber-500/15 text-amber-400 font-semibold">{t.status}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </AppShell>
  );
}
