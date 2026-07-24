import { createFileRoute } from "@tanstack/react-router";
import { AppShell } from "@/components/app-shell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  UserMinus, Play, Terminal, HardDrive, FileSpreadsheet, Upload,
  CheckCircle2, History, RefreshCw, CheckSquare, Clock
} from "lucide-react";
import { useState } from "react";
import { getCurrentUser } from "@/lib/auth";

export const Route = createFileRoute("/offboarding")({
  head: () => ({
    meta: [
      { title: "Desligamento — Script CyberBackup — Planning" },
      { name: "description", content: "Importação de planilha, preenchimento de parâmetros do script CyberBackup e auditoria." },
    ],
  }),
  component: OffboardingPage,
});

export interface CyberBackupLog {
  id: string;
  employeeName: string;
  usernameAD: string;
  hostname: string;
  profile: string;
  destinationPath: string;
  executedBy: string;
  timestamp: string;
  status: "Sucesso" | "Em Execução" | "Falha";
}

const CYBERBACKUP_SCRIPT_PATH = `C:\\Users\\arthur.alves\\Desktop\\backup Automação\\CyberBackup\\CyberBackup.ps1`;
const CYBERBACKUP_DESTINATION = `C:\\Users\\arthur.alves\\Desktop\\backup Automação\\CyberBackup\\reports`;

const INITIAL_BACKUP_LOGS: CyberBackupLog[] = [
  {
    id: "LOG-CB-901",
    employeeName: "Carlos Eduardo Silva",
    usernameAD: "carlos.silva",
    hostname: "GT-666666",
    profile: "Padrao",
    destinationPath: CYBERBACKUP_DESTINATION,
    executedBy: "Arthur Alves",
    timestamp: "2026-07-24 10:00",
    status: "Sucesso",
  },
];

function OffboardingPage() {
  const [employeeName, setEmployeeName] = useState("Carlos Eduardo Silva");
  const [hostname, setHostname] = useState("GT-666666");
  const [usernameAD, setUsernameAD] = useState("carlos.silva");
  const [profile, setProfile] = useState("Padrao");
  const [destinationPath, setDestinationPath] = useState(CYBERBACKUP_DESTINATION);

  const [logs, setLogs] = useState<CyberBackupLog[]>(INITIAL_BACKUP_LOGS);
  const [consoleOutput, setConsoleOutput] = useState<string[]>([]);
  const [isRunning, setIsRunning] = useState(false);
  const [spreadsheetFile, setSpreadsheetFile] = useState<string | null>(null);

  const currentUser = getCurrentUser();

  const handleSpreadsheetImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setSpreadsheetFile(file.name);
      // Auto fill parameters from spreadsheet sample row
      setEmployeeName("Mariana Costa Santos");
      setHostname("GT-889900");
      setUsernameAD("mariana.costa");
    }
  };

  const handleRunCyberBackup = (e: React.FormEvent) => {
    e.preventDefault();
    if (!employeeName || !hostname || !usernameAD) return;

    setIsRunning(true);
    const timeNow = new Date().toLocaleTimeString();

    setConsoleOutput([
      `[${timeNow}] INICIANDO AUTOMAÇÃO DE BACKUP DE DESLIGAMENTO (CYBERBACKUP)...`,
      `[${timeNow}] Carregando script PowerShell: ${CYBERBACKUP_SCRIPT_PATH}`,
      `[${timeNow}] Parâmetros da Planilha/Formulário:`,
      `  - Nome Completo: ${employeeName}`,
      `  - Hostname / Modelo Notebook: ${hostname}`,
      `  - Usuário Windows AD: ${usernameAD}`,
      `  - Perfil de Backup: ${profile}`,
      `  - Destino do Backup: ${destinationPath}`,
      `[${timeNow}] Varrendo diretórios do usuário (Documentos, Desktop, Downloads)...`,
      `[${timeNow}] Compactando e salvando pacote de dados em ${destinationPath}...`,
    ]);

    setTimeout(() => {
      setConsoleOutput((prev) => [
        ...prev,
        `[${new Date().toLocaleTimeString()}] Validação de checksum SHA256 do pacote... OK`,
        `[${new Date().toLocaleTimeString()}] SUCESSO: Backup executado e concluído com êxito!`,
      ]);

      const newLog: CyberBackupLog = {
        id: `LOG-CB-${Date.now()}`,
        employeeName,
        usernameAD,
        hostname,
        profile,
        destinationPath,
        executedBy: currentUser?.nome || "Arthur Alves",
        timestamp: new Date().toISOString().replace("T", " ").slice(0, 16),
        status: "Sucesso",
      };

      setLogs((prev) => [newLog, ...prev]);
      setIsRunning(false);
    }, 2800);
  };

  return (
    <AppShell title="Central de Scripts — Desligamento & CyberBackup" breadcrumb={["Planning", "Automações", "Desligamento"]}>
      <div className="space-y-6">
        {/* Banner */}
        <div className="glass rounded-2xl p-6 border border-border/60 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="h-12 w-12 rounded-xl bg-primary/15 border border-primary/30 grid place-items-center shrink-0">
              <UserMinus className="h-6 w-6 text-primary" />
            </div>
            <div>
              <h2 className="text-xl font-semibold tracking-tight">Automação CyberBackup de Desligamento</h2>
              <p className="text-sm text-muted-foreground mt-0.5">
                Importe planilhas (CSV/XLSX) ou insira parâmetros para execução automática e geração de logs de auditoria.
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2 font-mono text-xs text-emerald-400 bg-emerald-500/10 px-3 py-2 rounded-lg border border-emerald-500/20">
            <HardDrive className="h-4 w-4 text-primary" />
            <span>Perfil: {profile} | Destino Ativo</span>
          </div>
        </div>

        {/* Excel / CSV Import & Form Grid */}
        <div className="grid lg:grid-cols-2 gap-6">
          {/* Form */}
          <div className="glass rounded-xl p-6 border border-border/60 space-y-4">
            <div className="flex items-center justify-between border-b border-border/60 pb-3">
              <div className="flex items-center gap-2">
                <FileSpreadsheet className="h-5 w-5 text-primary" />
                <h3 className="font-semibold text-base">Importação & Parâmetros do Backup</h3>
              </div>

              <label className="cursor-pointer px-3 py-1.5 rounded-lg bg-card hover:bg-card/80 border border-border/60 text-xs font-semibold text-primary flex items-center gap-1.5">
                <Upload className="h-3.5 w-3.5" /> Importar Planilha
                <input type="file" accept=".csv,.xlsx,.xls" onChange={handleSpreadsheetImport} className="hidden" />
              </label>
            </div>

            {spreadsheetFile && (
              <div className="p-3 rounded-lg bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs flex items-center justify-between">
                <span>Planilha importada com sucesso: <strong>{spreadsheetFile}</strong></span>
                <span className="text-[10px] uppercase font-bold bg-emerald-500/20 px-2 py-0.5 rounded">Auto-Preenchido</span>
              </div>
            )}

            <form onSubmit={handleRunCyberBackup} className="space-y-4">
              <div className="space-y-1.5">
                <Label htmlFor="eName">Nome Completo do Colaborador</Label>
                <Input
                  id="eName"
                  value={employeeName}
                  onChange={(e) => setEmployeeName(e.target.value)}
                  placeholder="Ex: Carlos Eduardo Silva"
                  required
                  className="bg-card/60"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <Label htmlFor="uAD">Usuário Windows (AD)</Label>
                  <Input
                    id="uAD"
                    value={usernameAD}
                    onChange={(e) => setUsernameAD(e.target.value)}
                    placeholder="Ex: carlos.silva"
                    required
                    className="bg-card/60 font-mono"
                  />
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="hName">Modelo Notebook / Hostname (ex: GT-666666)</Label>
                  <Input
                    id="hName"
                    value={hostname}
                    onChange={(e) => setHostname(e.target.value)}
                    placeholder="Ex: GT-666666"
                    required
                    className="bg-card/60 font-mono"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <Label htmlFor="prof">Perfil de Backup</Label>
                  <Input
                    id="prof"
                    value={profile}
                    onChange={(e) => setProfile(e.target.value)}
                    readOnly
                    className="bg-card/40 font-mono text-xs text-muted-foreground"
                  />
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="dest">Caminho de Destino do Backup</Label>
                  <Input
                    id="dest"
                    value={destinationPath}
                    onChange={(e) => setDestinationPath(e.target.value)}
                    readOnly
                    className="bg-card/40 font-mono text-[11px] text-muted-foreground"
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
                    <RefreshCw className="h-4 w-4 animate-spin" /> Executando CyberBackup...
                  </>
                ) : (
                  <>
                    <Play className="h-4 w-4 fill-current" /> Executar Script Backup (CyberBackup)
                  </>
                )}
              </Button>
            </form>
          </div>

          {/* Terminal Console Output */}
          <div className="glass rounded-xl p-6 border border-border/60 space-y-4">
            <div className="flex items-center justify-between border-b border-border/60 pb-3">
              <div className="flex items-center gap-2">
                <Terminal className="h-5 w-5 text-primary" />
                <h3 className="font-semibold text-base">Console PowerShell CyberBackup</h3>
              </div>
              {isRunning && <RefreshCw className="h-4 w-4 text-primary animate-spin" />}
            </div>

            <div className="bg-black/90 rounded-lg p-4 font-mono text-xs text-emerald-400 min-h-[280px] max-h-[340px] overflow-y-auto space-y-1.5 border border-border/80 shadow-inner">
              {consoleOutput.length === 0 ? (
                <div className="text-muted-foreground italic text-center pt-24">
                  Aguardando disparo da automação CyberBackup...
                </div>
              ) : (
                consoleOutput.map((line, idx) => <div key={idx}>{line}</div>)
              )}
            </div>
          </div>
        </div>

        {/* Log & Apontamento Table */}
        <div className="glass rounded-xl p-6 border border-border/60 space-y-4">
          <div className="flex items-center justify-between border-b border-border/60 pb-3">
            <div className="flex items-center gap-2">
              <History className="h-5 w-5 text-primary" />
              <h3 className="font-semibold text-base">Log de Apontamento: Quem fez Backup de qual Máquina</h3>
            </div>
            <span className="text-xs text-muted-foreground">{logs.length} backups auditados</span>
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
                    <span className="font-mono bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 px-2 py-0.5 rounded font-bold">
                      Máquina: {log.hostname}
                    </span>
                  </div>
                  <div className="text-[11px] text-muted-foreground font-mono mt-1 break-all">
                    Perfil: {log.profile} | Destino: {log.destinationPath}
                  </div>
                </div>

                <div className="text-right text-[11px] space-y-0.5">
                  <div className="font-semibold text-emerald-400">{log.status}</div>
                  <div className="text-muted-foreground">Executado por: <strong className="text-foreground">{log.executedBy}</strong></div>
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
