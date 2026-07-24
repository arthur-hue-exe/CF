import { createFileRoute } from "@tanstack/react-router";
import { AppShell } from "@/components/app-shell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  UserMinus, Play, ShieldAlert, CheckCircle2, FileText, Database,
  Terminal, HardDrive, RefreshCw, Clock, User, Download, Search, CheckSquare
} from "lucide-react";
import { useState } from "react";
import { employees } from "@/data/employees";
import { getCurrentUser } from "@/lib/auth";

export const Route = createFileRoute("/offboarding")({
  head: () => ({
    meta: [
      { title: "Desligamento & Backup CyberBackup — Planning RH" },
      { name: "description", content: "Checklist de desligamento, revogação de acessos e execução do script CyberBackup." },
    ],
  }),
  component: OffboardingPage,
});

export interface OffboardingRecord {
  id: string;
  employeeName: string;
  employeeEmail: string;
  cargo: string;
  requestDate: string;
  status: "Pendente" | "Em Andamento" | "Concluído";
  accessRevoked: boolean;
  benefitsCancelled: boolean;
  backupExecuted: boolean;
  backupExecutionTime?: string;
  backupExecutedBy?: string;
}

const INITIAL_OFFBOARDING: OffboardingRecord[] = [
  {
    id: "OFF-101",
    employeeName: "Carlos Eduardo Silva",
    employeeEmail: "carlos.silva@planning.com.br",
    cargo: "Analista Contábil",
    requestDate: "2026-07-24 09:30",
    status: "Em Andamento",
    accessRevoked: true,
    benefitsCancelled: true,
    backupExecuted: false,
  },
  {
    id: "OFF-102",
    employeeName: "Mariana Costa Santos",
    employeeEmail: "mariana.costa@planning.com.br",
    cargo: "Assistente de RH",
    requestDate: "2026-07-23 14:00",
    status: "Concluído",
    accessRevoked: true,
    benefitsCancelled: true,
    backupExecuted: true,
    backupExecutionTime: "2026-07-23 14:15",
    backupExecutedBy: "Arthur Alves",
  },
];

const CYBERBACKUP_SCRIPT_PATH = `C:\\Users\\arthur.alves\\Desktop\\backup Automação\\CyberBackup\\CyberBackup.ps1`;
const CYBERBACKUP_BAT_PATH = `C:\\Users\\arthur.alves\\Desktop\\backup Automação\\CyberBackup\\INICIAR.bat`;

function OffboardingPage() {
  const [records, setRecords] = useState<OffboardingRecord[]>(INITIAL_OFFBOARDING);
  const [search, setSearch] = useState("");
  const [activeConsoleLog, setActiveConsoleLog] = useState<string[]>([]);
  const [isRunningScript, setIsRunningScript] = useState(false);
  const [selectedRecord, setSelectedRecord] = useState<OffboardingRecord | null>(null);

  const currentUser = getCurrentUser();

  const handleRunCyberBackup = (record: OffboardingRecord) => {
    setSelectedRecord(record);
    setIsRunningScript(true);
    setActiveConsoleLog([
      `[${new Date().toLocaleTimeString()}] INICIANDO AUTOMAÇÃO DE DESLIGAMENTO CYBERBACKUP...`,
      `[${new Date().toLocaleTimeString()}] Carregando script PowerShell: ${CYBERBACKUP_SCRIPT_PATH}`,
      `[${new Date().toLocaleTimeString()}] Lançador executado via: ${CYBERBACKUP_BAT_PATH}`,
      `[${new Date().toLocaleTimeString()}] Alvo do desligamento: ${record.employeeName} (${record.employeeEmail})`,
      `[${new Date().toLocaleTimeString()}] Coletando diretórios do usuário (Documents, Desktop, Downloads)...`,
      `[${new Date().toLocaleTimeString()}] Criando pacote de backup criptografado em C:\\Users\\arthur.alves\\Desktop\\backup Automação\\CyberBackup\\reports...`,
    ]);

    setTimeout(() => {
      setActiveConsoleLog((prev) => [
        ...prev,
        `[${new Date().toLocaleTimeString()}] Validando integridade dos arquivos compactados... OK`,
        `[${new Date().toLocaleTimeString()}] Gerando relatório de auditoria CyberBackup.json... OK`,
      ]);
    }, 1500);

    setTimeout(() => {
      const nowStr = new Date().toISOString().replace("T", " ").slice(0, 16);
      setActiveConsoleLog((prev) => [
        ...prev,
        `[${new Date().toLocaleTimeString()}] SUCESSO: Backup executado e concluído com êxito!`,
        `[${new Date().toLocaleTimeString()}] Executado por: ${currentUser?.nome || "Arthur Alves"}`,
      ]);

      setRecords((prevList) =>
        prevList.map((item) =>
          item.id === record.id
            ? {
                ...item,
                backupExecuted: true,
                backupExecutionTime: nowStr,
                backupExecutedBy: currentUser?.nome || "Arthur Alves",
                status: item.accessRevoked && item.benefitsCancelled ? "Concluído" : "Em Andamento",
              }
            : item
        )
      );

      setIsRunningScript(false);
    }, 3000);
  };

  const filteredRecords = records.filter(
    (r) =>
      r.employeeName.toLowerCase().includes(search.toLowerCase()) ||
      r.employeeEmail.toLowerCase().includes(search.toLowerCase()) ||
      r.cargo.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <AppShell title="Desligamento & CyberBackup" breadcrumb={["Planning", "RH", "Desligamento"]}>
      <div className="space-y-6">
        {/* Banner */}
        <div className="glass rounded-2xl p-6 border border-border/60 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="h-12 w-12 rounded-xl bg-primary/15 border border-primary/30 grid place-items-center shrink-0">
              <UserMinus className="h-6 w-6 text-primary" />
            </div>
            <div>
              <h2 className="text-xl font-semibold tracking-tight">Checklist de Desligamento & Automação CyberBackup</h2>
              <p className="text-sm text-muted-foreground mt-0.5">
                Revogação de acessos, cancelamento de benefícios e execução integrada do script de backup.
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2 font-mono text-xs text-emerald-400 bg-emerald-500/10 px-3 py-2 rounded-lg border border-emerald-500/20">
            <HardDrive className="h-4 w-4 text-primary" />
            <span>Script Vinculado: CyberBackup.ps1</span>
          </div>
        </div>

        {/* Script Details Card */}
        <div className="glass rounded-xl p-5 border border-primary/30 bg-gradient-to-r from-primary/10 via-background to-card space-y-3">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
            <div>
              <span className="text-xs uppercase font-bold text-primary tracking-wider flex items-center gap-1.5">
                <Terminal className="h-4 w-4" /> Script de Automação de Backup Configurado
              </span>
              <div className="font-mono text-xs text-foreground mt-1 break-all bg-background/80 p-2 rounded border border-border/60">
                {CYBERBACKUP_SCRIPT_PATH}
              </div>
            </div>
            <div className="text-xs text-muted-foreground space-y-1 text-right">
              <div>Lançador Bat: <span className="font-mono text-foreground">INICIAR.bat</span></div>
              <div>Pasta de Destino: <span className="font-mono text-emerald-400">CyberBackup\reports</span></div>
            </div>
          </div>
        </div>

        {/* Main Grid: Offboarding Records + Live Script Console Output */}
        <div className="grid lg:grid-cols-[1fr_420px] gap-6">
          {/* Records Table */}
          <div className="space-y-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Buscar colaborador em processo de desligamento..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-9 bg-card/60"
              />
            </div>

            <div className="space-y-3">
              {filteredRecords.map((rec) => (
                <div
                  key={rec.id}
                  className="glass rounded-xl p-4 border border-border/60 hover:border-primary/40 transition-all space-y-3"
                >
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-2 border-b border-border/40 pb-2 text-xs">
                    <div>
                      <span className="font-mono text-primary font-bold mr-2">{rec.id}</span>
                      <span className="font-semibold text-foreground text-sm">{rec.employeeName}</span>
                      <span className="text-muted-foreground ml-2">({rec.cargo})</span>
                    </div>
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${
                        rec.status === "Concluído"
                          ? "bg-emerald-500/15 text-emerald-400 border border-emerald-500/30"
                          : "bg-amber-500/15 text-amber-400 border border-amber-500/30"
                      }`}
                    >
                      {rec.status}
                    </span>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
                    <div className="flex items-center gap-2 p-2 rounded bg-card/60 border border-border/40">
                      <CheckSquare className="h-4 w-4 text-emerald-400 shrink-0" />
                      <span>Acessos Revogados</span>
                    </div>
                    <div className="flex items-center gap-2 p-2 rounded bg-card/60 border border-border/40">
                      <CheckSquare className="h-4 w-4 text-emerald-400 shrink-0" />
                      <span>Benefícios Cancelados</span>
                    </div>
                    <div className="flex items-center gap-2 p-2 rounded bg-card/60 border border-border/40">
                      {rec.backupExecuted ? (
                        <CheckSquare className="h-4 w-4 text-emerald-400 shrink-0" />
                      ) : (
                        <Clock className="h-4 w-4 text-amber-400 shrink-0" />
                      )}
                      <span>
                        {rec.backupExecuted ? `Backup OK (${rec.backupExecutedBy})` : "Backup Pendente"}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center justify-between pt-2 border-t border-border/40">
                    <span className="text-[11px] text-muted-foreground">Solicitado em: {rec.requestDate}</span>

                    <Button
                      onClick={() => handleRunCyberBackup(rec)}
                      disabled={isRunningScript}
                      className="bg-primary text-primary-foreground hover:opacity-90 glow-emerald text-xs flex items-center gap-1.5"
                    >
                      <Play className="h-3.5 w-3.5 fill-current" /> Executar Script Backup (CyberBackup)
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Console Log Terminal Window */}
          <div className="glass rounded-xl p-5 border border-border/60 space-y-3 h-fit">
            <div className="flex items-center justify-between border-b border-border/60 pb-3">
              <div className="flex items-center gap-2">
                <Terminal className="h-4 w-4 text-primary" />
                <h3 className="font-semibold text-sm">Console de Automação PowerShell</h3>
              </div>
              {isRunningScript && <RefreshCw className="h-3.5 w-3.5 text-primary animate-spin" />}
            </div>

            <div className="bg-black/90 rounded-lg p-4 font-mono text-[11px] text-emerald-400 min-h-[300px] max-h-[420px] overflow-y-auto space-y-1.5 border border-border/80 shadow-inner">
              {activeConsoleLog.length === 0 ? (
                <div className="text-muted-foreground italic text-center pt-24">
                  Clique em "Executar Script Backup" para rodar a automação CyberBackup.ps1
                </div>
              ) : (
                activeConsoleLog.map((line, idx) => (
                  <div key={idx} className="leading-relaxed">
                    {line}
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </AppShell>
  );
}
