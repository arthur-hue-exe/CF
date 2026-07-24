import { createFileRoute } from "@tanstack/react-router";
import { AppShell } from "@/components/app-shell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  UserPlus, Play, Terminal, CheckCircle2, HardDrive, Server, RefreshCw, Clock, History
} from "lucide-react";
import { useState } from "react";
import { getCurrentUser } from "@/lib/auth";

export const Route = createFileRoute("/admission")({
  head: () => ({
    meta: [
      { title: "Admissão — Central de Scripts — Planning" },
      { name: "description", content: "Execução de scripts de automação de admissão via rede ou máquina local." },
    ],
  }),
  component: AdmissionPage,
});

export interface AdmissionScriptLog {
  id: string;
  employeeName: string;
  usernameAD: string;
  hostname: string;
  scriptPath: string;
  executedBy: string;
  timestamp: string;
  status: "Sucesso" | "Em Execução" | "Falha";
}

const INITIAL_LOGS: AdmissionScriptLog[] = [
  {
    id: "ADM-SCR-101",
    employeeName: "Lucas Fernando Ramos",
    usernameAD: "lucas.ramos",
    hostname: "GT-102938",
    scriptPath: "\\\\192.168.120.32\\Scripts\\Admissao_Setup.ps1",
    executedBy: "Arthur Alves",
    timestamp: "2026-07-24 09:15",
    status: "Sucesso",
  },
];

function AdmissionPage() {
  const [scriptPath, setScriptPath] = useState("\\\\192.168.120.32\\Scripts\\Admissao_Setup.ps1");
  const [employeeName, setEmployeeName] = useState("");
  const [usernameAD, setUsernameAD] = useState("");
  const [hostname, setHostname] = useState("GT-666666");

  const [logs, setLogs] = useState<AdmissionScriptLog[]>(INITIAL_LOGS);
  const [consoleOutput, setConsoleOutput] = useState<string[]>([]);
  const [isRunning, setIsRunning] = useState(false);
  const currentUser = getCurrentUser();

  const handleRunAdmissionScript = (e: React.FormEvent) => {
    e.preventDefault();
    if (!employeeName || !usernameAD || !scriptPath) return;

    setIsRunning(true);
    const timeNow = new Date().toLocaleTimeString();

    setConsoleOutput([
      `[${timeNow}] INICIANDO AUTOMAÇÃO DE ADMISSÃO...`,
      `[${timeNow}] Conectando ao caminho do script: ${scriptPath}`,
      `[${timeNow}] Parâmetros passados:`,
      `  - Nome Completo: ${employeeName}`,
      `  - Usuário AD: ${usernameAD}`,
      `  - Hostname (Notebook): ${hostname}`,
      `[${timeNow}] Criando conta no Active Directory e aplicando GPOs...`,
      `[${timeNow}] Mapeando unidades de rede e perfis de e-mail...`,
    ]);

    setTimeout(() => {
      setConsoleOutput((prev) => [
        ...prev,
        `[${new Date().toLocaleTimeString()}] Configuração de ambiente concluída com 0 erros.`,
        `[${new Date().toLocaleTimeString()}] SUCESSO: Script de Admissão executado perfeitamente!`,
      ]);

      const newLog: AdmissionScriptLog = {
        id: `ADM-SCR-${Date.now()}`,
        employeeName,
        usernameAD,
        hostname,
        scriptPath,
        executedBy: currentUser?.nome || "Arthur Alves",
        timestamp: new Date().toISOString().replace("T", " ").slice(0, 16),
        status: "Sucesso",
      };

      setLogs((prev) => [newLog, ...prev]);
      setIsRunning(false);
    }, 2500);
  };

  return (
    <AppShell title="Central de Scripts — Admissão" breadcrumb={["Planning", "Automações", "Admissão"]}>
      <div className="space-y-6">
        {/* Banner */}
        <div className="glass rounded-2xl p-6 border border-border/60 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="h-12 w-12 rounded-xl bg-primary/15 border border-primary/30 grid place-items-center shrink-0">
              <UserPlus className="h-6 w-6 text-primary" />
            </div>
            <div>
              <h2 className="text-xl font-semibold tracking-tight">Execução de Scripts de Admissão</h2>
              <p className="text-sm text-muted-foreground mt-0.5">
                Forneça o caminho do script local ou da rede (UNC) para provisionamento automático do colaborador.
              </p>
            </div>
          </div>
        </div>

        {/* Main Grid: Script Form & Terminal Output */}
        <div className="grid lg:grid-cols-2 gap-6">
          {/* Script Execution Form */}
          <div className="glass rounded-xl p-6 border border-border/60 space-y-4">
            <div className="flex items-center gap-2 border-b border-border/60 pb-3">
              <Terminal className="h-5 w-5 text-primary" />
              <h3 className="font-semibold text-base">Parâmetros do Script de Admissão</h3>
            </div>

            <form onSubmit={handleRunAdmissionScript} className="space-y-4">
              <div className="space-y-1.5">
                <Label htmlFor="scPath">Caminho do Script (Local ou Servidor de Arquivos)</Label>
                <Input
                  id="scPath"
                  value={scriptPath}
                  onChange={(e) => setScriptPath(e.target.value)}
                  placeholder="Ex: C:\Scripts\admissao.ps1 ou \\192.168.120.32\Scripts\setup.ps1"
                  required
                  className="bg-card/60 font-mono text-xs"
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="empName">Nome Completo do Colaborador</Label>
                <Input
                  id="empName"
                  value={employeeName}
                  onChange={(e) => setEmployeeName(e.target.value)}
                  placeholder="Ex: Gabriel Henrique de Souza"
                  required
                  className="bg-card/60"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <Label htmlFor="usrAD">Usuário Windows (AD)</Label>
                  <Input
                    id="usrAD"
                    value={usernameAD}
                    onChange={(e) => setUsernameAD(e.target.value)}
                    placeholder="Ex: gabriel.souza"
                    required
                    className="bg-card/60 font-mono"
                  />
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="host">Modelo Notebook / Hostname</Label>
                  <Input
                    id="host"
                    value={hostname}
                    onChange={(e) => setHostname(e.target.value)}
                    placeholder="Ex: GT-666666"
                    required
                    className="bg-card/60 font-mono"
                  />
                </div>
              </div>

              <Button
                type="submit"
                disabled={isRunning}
                className="w-full bg-primary text-primary-foreground font-semibold glow-emerald flex items-center justify-center gap-2"
              >
                {isRunning ? (
                  <>
                    <RefreshCw className="h-4 w-4 animate-spin" /> Executando Script...
                  </>
                ) : (
                  <>
                    <Play className="h-4 w-4 fill-current" /> Executar Script de Admissão
                  </>
                )}
              </Button>
            </form>
          </div>

          {/* Terminal Console Output & Execution Log */}
          <div className="glass rounded-xl p-6 border border-border/60 space-y-4">
            <div className="flex items-center justify-between border-b border-border/60 pb-3">
              <div className="flex items-center gap-2">
                <Terminal className="h-5 w-5 text-primary" />
                <h3 className="font-semibold text-base">Console PowerShell de Saída</h3>
              </div>
              {isRunning && <RefreshCw className="h-4 w-4 text-primary animate-spin" />}
            </div>

            <div className="bg-black/90 rounded-lg p-4 font-mono text-xs text-emerald-400 min-h-[260px] max-h-[320px] overflow-y-auto space-y-1.5 border border-border/80 shadow-inner">
              {consoleOutput.length === 0 ? (
                <div className="text-muted-foreground italic text-center pt-24">
                  Aguardando envio dos parâmetros para iniciar execução...
                </div>
              ) : (
                consoleOutput.map((line, idx) => <div key={idx}>{line}</div>)
              )}
            </div>
          </div>
        </div>

        {/* Audit Log Table */}
        <div className="glass rounded-xl p-6 border border-border/60 space-y-4">
          <div className="flex items-center justify-between border-b border-border/60 pb-3">
            <div className="flex items-center gap-2">
              <History className="h-5 w-5 text-primary" />
              <h3 className="font-semibold text-base">Histórico & Apontamento de Execuções de Admissão</h3>
            </div>
            <span className="text-xs text-muted-foreground">{logs.length} execuções registradas</span>
          </div>

          <div className="space-y-2">
            {logs.map((log) => (
              <div
                key={log.id}
                className="p-3 rounded-lg bg-card/60 border border-border/40 text-xs flex flex-col md:flex-row md:items-center justify-between gap-3"
              >
                <div>
                  <div className="flex items-center gap-2 font-semibold text-foreground">
                    <span>{log.employeeName}</span>
                    <span className="font-mono text-primary">({log.usernameAD})</span>
                    <span className="font-mono bg-card px-2 py-0.5 rounded border border-border/40">
                      {log.hostname}
                    </span>
                  </div>
                  <div className="text-[11px] text-muted-foreground font-mono mt-1 break-all">
                    Script: {log.scriptPath}
                  </div>
                </div>

                <div className="text-right text-[11px] space-y-0.5">
                  <div className="font-semibold text-emerald-400">{log.status}</div>
                  <div className="text-muted-foreground">Por: {log.executedBy}</div>
                  <div className="text-muted-foreground">{log.timestamp}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </AppShell>
  );
}
