import { createFileRoute } from "@tanstack/react-router";
import { AppShell } from "@/components/app-shell";
import { Button } from "@/components/ui/button";
import {
  Clock, AlertTriangle, CheckCircle2, ShieldAlert, Calendar, ArrowRight,
  CheckSquare, Activity, User, Building, TrendingUp, BarChart2, Layers
} from "lucide-react";
import { useState, useEffect } from "react";
import {
  getExportaImportaChecklists, advanceChecklistStep, getSLABreachRecords,
  ExportaImportaChecklist, SLABreachRecord
} from "@/lib/sla-db";

export const Route = createFileRoute("/sla")({
  head: () => ({
    meta: [
      { title: "Painel de Prazos & SLA — Planning RH & TI" },
      { name: "description", content: "Painel de prazos ao vivo, SLA de atendimento/resolução e régua dos 20 dias Exporta-Importa." },
    ],
  }),
  component: SLAPage,
});

const TECHNICIANS_SLA = [
  { name: "Victor Menezes", resolved: 48, slaPct: 98.2, role: "TI Admin / Gestor" },
  { name: "Arthur Alves", resolved: 42, slaPct: 97.5, role: "TI Admin / Sócio" },
  { name: "Gustavo Santos", resolved: 39, slaPct: 96.8, role: "TI Admin" },
  { name: "Jean Henrique", resolved: 35, slaPct: 95.0, role: "TI Admin" },
  { name: "Brunno Pedroso", resolved: 31, slaPct: 94.2, role: "TI Admin" },
  { name: "Matheus Nere", resolved: 28, slaPct: 93.5, role: "TI Admin" },
];

function SLAPage() {
  const [checklists, setChecklists] = useState<ExportaImportaChecklist[]>([]);
  const [breaches, setBreaches] = useState<SLABreachRecord[]>([]);
  const [liveSeconds, setLiveSeconds] = useState(0);

  useEffect(() => {
    setChecklists(getExportaImportaChecklists());
    setBreaches(getSLABreachRecords());

    // Single 1s interval updating live countdown timers
    const timer = setInterval(() => {
      setLiveSeconds((prev) => prev + 1);
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  const handleConfirmStep = (id: string, step: 1 | 2 | 3) => {
    advanceChecklistStep(id, step, "Arthur Alves");
    setChecklists(getExportaImportaChecklists());
  };

  return (
    <AppShell title="Painel de Prazos & SLA" breadcrumb={["Planning", "Suporte", "Painel SLA"]}>
      <div className="space-y-6">
        {/* Banner */}
        <div className="glass rounded-2xl p-6 border border-border/60 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="h-12 w-12 rounded-xl bg-primary/15 border border-primary/30 grid place-items-center shrink-0">
              <Clock className="h-6 w-6 text-primary" />
            </div>
            <div>
              <h2 className="text-xl font-semibold tracking-tight">Painel de Prazos & SLA Ao Vivo</h2>
              <p className="text-sm text-muted-foreground mt-0.5">
                Monitoramento contínuo das réguas de atendimento (horas úteis), resolução e régua dos 20 dias corridos para Exporta-Importa.
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2 text-xs font-mono text-emerald-400 bg-emerald-500/10 px-3 py-1.5 rounded-lg border border-emerald-500/20">
            <Activity className="h-4 w-4 animate-pulse text-primary" />
            <span>Reclassificação ao vivo: +{liveSeconds}s</span>
          </div>
        </div>

        {/* SLA Hero KPI Tiles */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-3">
          <div className="glass rounded-xl p-4 border border-border/60">
            <div className="flex items-center justify-between text-xs text-muted-foreground">
              <span>Atendimento em Risco</span>
              <AlertTriangle className="h-4 w-4 text-amber-400" />
            </div>
            <div className="mt-2 text-2xl font-bold text-foreground">1</div>
            <p className="text-[11px] text-amber-400 mt-1">Próximo do limite de 24h</p>
          </div>

          <div className="glass rounded-xl p-4 border border-border/60">
            <div className="flex items-center justify-between text-xs text-muted-foreground">
              <span>Resolução em Risco</span>
              <Clock className="h-4 w-4 text-sky-400" />
            </div>
            <div className="mt-2 text-2xl font-bold text-foreground">2</div>
            <p className="text-[11px] text-sky-400 mt-1">Horas úteis (Seg-Sex 8-18h)</p>
          </div>

          <div className="glass rounded-xl p-4 border border-border/60">
            <div className="flex items-center justify-between text-xs text-muted-foreground">
              <span>Fora do Prazo</span>
              <ShieldAlert className="h-4 w-4 text-red-400" />
            </div>
            <div className="mt-2 text-2xl font-bold text-foreground">{breaches.length}</div>
            <p className="text-[11px] text-red-400 mt-1">Violação registrada</p>
          </div>

          <div className="glass rounded-xl p-4 border border-border/60">
            <div className="flex items-center justify-between text-xs text-muted-foreground">
              <span>SLA Mensal</span>
              <TrendingUp className="h-4 w-4 text-emerald-400" />
            </div>
            <div className="mt-2 text-2xl font-bold text-foreground">96.8%</div>
            <p className="text-[11px] text-emerald-400 mt-1">Meta global atingida</p>
          </div>

          <div className="glass rounded-xl p-4 border border-border/60">
            <div className="flex items-center justify-between text-xs text-muted-foreground">
              <span>Régua Exporta-Importa</span>
              <Calendar className="h-4 w-4 text-indigo-400" />
            </div>
            <div className="mt-2 text-2xl font-bold text-foreground">{checklists.length}</div>
            <p className="text-[11px] text-indigo-400 mt-1">Âncora na Etapa 3 (20d)</p>
          </div>
        </div>

        {/* Layout Grid: Technician Performance + 20-Day Rule Checklist */}
        <div className="grid lg:grid-cols-[1fr_400px] gap-6">
          {/* Checklist Exporta-Importa (20 Days Rule) */}
          <div className="glass rounded-xl p-6 border border-border/60 space-y-4">
            <div className="flex items-center justify-between border-b border-border/60 pb-3">
              <div className="flex items-center gap-2">
                <CheckSquare className="h-5 w-5 text-primary" />
                <h3 className="font-semibold text-base">Checklist Régua 20 Dias Corridos — Exporta-Importa</h3>
              </div>
              <span className="text-xs text-muted-foreground">Etapa 3 fixa a âncora legal</span>
            </div>

            <div className="space-y-4">
              {checklists.map((chk) => (
                <div key={chk.id} className="p-4 rounded-xl bg-card/60 border border-border/40 space-y-3">
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-2 border-b border-border/40 pb-2 text-xs">
                    <div>
                      <span className="font-mono text-primary font-bold mr-2">{chk.solId}</span>
                      <span className="font-semibold text-foreground">{chk.companyName}</span>
                      <span className="text-muted-foreground ml-2">({chk.systemName})</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-muted-foreground">Prazo Final (20d):</span>
                      <span className="font-mono text-amber-400 font-bold">{chk.deadline20Days}</span>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                    {/* Step 1 */}
                    <div className={`p-3 rounded-lg border text-xs space-y-1 ${
                      chk.step1ConfirmedAt ? "bg-emerald-500/10 border-emerald-500/30" : "bg-card border-border/40"
                    }`}>
                      <div className="font-semibold text-foreground flex items-center justify-between">
                        <span>1. Validação Inicial</span>
                        {chk.step1ConfirmedAt && <CheckCircle2 className="h-4 w-4 text-emerald-400" />}
                      </div>
                      {chk.step1ConfirmedAt ? (
                        <div className="text-[11px] text-emerald-400">
                          Confirmado por {chk.step1ConfirmedBy} em {chk.step1ConfirmedAt}
                        </div>
                      ) : (
                        <Button
                          size="sm"
                          onClick={() => handleConfirmStep(chk.id, 1)}
                          className="w-full mt-2 h-7 text-[11px] bg-primary text-primary-foreground"
                        >
                          Confirmar Etapa 1
                        </Button>
                      )}
                    </div>

                    {/* Step 2 */}
                    <div className={`p-3 rounded-lg border text-xs space-y-1 ${
                      chk.step2ConfirmedAt ? "bg-emerald-500/10 border-emerald-500/30" : "bg-card border-border/40"
                    }`}>
                      <div className="font-semibold text-foreground flex items-center justify-between">
                        <span>2. Carga de Dados</span>
                        {chk.step2ConfirmedAt && <CheckCircle2 className="h-4 w-4 text-emerald-400" />}
                      </div>
                      {chk.step2ConfirmedAt ? (
                        <div className="text-[11px] text-emerald-400">
                          Confirmado por {chk.step2ConfirmedBy} em {chk.step2ConfirmedAt}
                        </div>
                      ) : (
                        <Button
                          size="sm"
                          disabled={!chk.step1ConfirmedAt}
                          onClick={() => handleConfirmStep(chk.id, 2)}
                          className="w-full mt-2 h-7 text-[11px] bg-primary text-primary-foreground"
                        >
                          Confirmar Etapa 2
                        </Button>
                      )}
                    </div>

                    {/* Step 3 */}
                    <div className={`p-3 rounded-lg border text-xs space-y-1 ${
                      chk.step3ConfirmedAt ? "bg-emerald-500/10 border-emerald-500/30" : "bg-card border-border/40"
                    }`}>
                      <div className="font-semibold text-foreground flex items-center justify-between">
                        <span>3. Validação Final (Âncora 20d)</span>
                        {chk.step3ConfirmedAt && <CheckCircle2 className="h-4 w-4 text-emerald-400" />}
                      </div>
                      {chk.step3ConfirmedAt ? (
                        <div className="text-[11px] text-emerald-400">
                          Confirmado por {chk.step3ConfirmedBy} em {chk.step3ConfirmedAt}
                        </div>
                      ) : (
                        <Button
                          size="sm"
                          disabled={!chk.step2ConfirmedAt}
                          onClick={() => handleConfirmStep(chk.id, 3)}
                          className="w-full mt-2 h-7 text-[11px] bg-primary text-primary-foreground"
                        >
                          Confirmar Etapa 3 & Iniciar 20d
                        </Button>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Technician SLA Performance Breakdown */}
          <div className="glass rounded-xl p-5 border border-border/60 space-y-4">
            <div className="flex items-center gap-2 border-b border-border/60 pb-3">
              <BarChart2 className="h-5 w-5 text-primary" />
              <h3 className="font-semibold text-sm">Desempenho por Técnico (SLA Mensal)</h3>
            </div>

            <div className="space-y-3">
              {TECHNICIANS_SLA.map((tech) => (
                <div key={tech.name} className="p-3 rounded-lg bg-card/60 border border-border/40 space-y-1 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-foreground">{tech.name}</span>
                    <span className="font-mono text-primary font-bold">{tech.slaPct}% SLA</span>
                  </div>
                  <div className="text-[11px] text-muted-foreground flex justify-between">
                    <span>{tech.role}</span>
                    <span>{tech.resolved} chamados resolvidos</span>
                  </div>
                  <div className="h-1.5 w-full bg-card rounded-full overflow-hidden mt-1">
                    <div
                      className="h-full bg-gradient-to-r from-primary to-[oklch(0.72_0.14_200)] rounded-full"
                      style={{ width: `${tech.slaPct}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </AppShell>
  );
}
