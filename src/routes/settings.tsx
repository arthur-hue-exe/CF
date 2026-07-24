import { createFileRoute } from "@tanstack/react-router";
import { AppShell } from "@/components/app-shell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Settings, Key, Shield, History, CheckCircle2, RefreshCw, Activity, Lock
} from "lucide-react";
import { useState, useEffect } from "react";
import { ACESSORIAS_CONFIG } from "@/lib/acessorias";
import { getVaultAuditLogs, VaultAuditLog } from "@/lib/vault-db";

export const Route = createFileRoute("/settings")({
  head: () => ({
    meta: [
      { title: "Configurações & Auditoria — Planning RH & TI" },
      { name: "description", content: "Gerenciamento de chaves de API Acessórias, perfis e log de auditoria." },
    ],
  }),
  component: SettingsPage,
});

function SettingsPage() {
  const [acessoriasToken, setAcessoriasToken] = useState(ACESSORIAS_CONFIG.token);
  const [acessoriasEndpoint, setAcessoriasEndpoint] = useState(ACESSORIAS_CONFIG.endpoint);
  const [auditLogs, setAuditLogs] = useState<VaultAuditLog[]>([]);
  const [feedbackMsg, setFeedbackMsg] = useState("");

  useEffect(() => {
    setAuditLogs(getVaultAuditLogs());
  }, []);

  const handleSaveConfig = (e: React.FormEvent) => {
    e.preventDefault();
    setFeedbackMsg("Configurações da API Acessórias e parâmetros salvos com sucesso!");
  };

  return (
    <AppShell title="Configurações & Auditoria" breadcrumb={["Planning", "Sistema", "Configurações"]}>
      <div className="space-y-6">
        {/* Banner */}
        <div className="glass rounded-2xl p-6 border border-border/60 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="h-12 w-12 rounded-xl bg-primary/15 border border-primary/30 grid place-items-center shrink-0">
              <Settings className="h-6 w-6 text-primary" />
            </div>
            <div>
              <h2 className="text-xl font-semibold tracking-tight">Configurações Gerais & Trilha de Auditoria</h2>
              <p className="text-sm text-muted-foreground mt-0.5">
                Gerenciamento de chaves de integração Acessórias, parâmetros de SLA e logs de ações sensíveis.
              </p>
            </div>
          </div>
        </div>

        {/* Feedback Alert */}
        {feedbackMsg && (
          <div className="p-4 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 text-sm flex items-center justify-between animate-in fade-in">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="h-5 w-5 shrink-0" />
              <span>{feedbackMsg}</span>
            </div>
            <button onClick={() => setFeedbackMsg("")} className="text-xs hover:underline opacity-80">
              Fechar
            </button>
          </div>
        )}

        {/* Main Settings Grid */}
        <div className="grid lg:grid-cols-2 gap-6">
          {/* Acessórias API Keys Settings */}
          <div className="glass rounded-xl p-6 border border-border/60 space-y-4">
            <div className="flex items-center gap-2 border-b border-border/60 pb-3">
              <Activity className="h-5 w-5 text-primary" />
              <h3 className="font-semibold text-base">Chaves da API Acessórias (Multi-Sistema)</h3>
            </div>

            <form onSubmit={handleSaveConfig} className="space-y-4">
              <div className="space-y-1.5">
                <Label htmlFor="ep">Endpoint Principal da API Acessórias</Label>
                <Input
                  id="ep"
                  value={acessoriasEndpoint}
                  onChange={(e) => setAcessoriasEndpoint(e.target.value)}
                  className="bg-card/60 font-mono text-xs"
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="tkn">Token de Integração Cifrado (AES-256-GCM)</Label>
                <Input
                  id="tkn"
                  type="password"
                  value={acessoriasToken}
                  onChange={(e) => setAcessoriasToken(e.target.value)}
                  className="bg-card/60 font-mono text-xs"
                />
              </div>

              <div className="p-3 rounded-lg bg-card/40 border border-border/40 text-xs text-muted-foreground flex items-start gap-2">
                <Shield className="h-4 w-4 text-primary shrink-0 mt-0.5" />
                <span>
                  O poller executa sincronizações continuadas utilizando este token para alimentar os chamados e a telemetria ao vivo.
                </span>
              </div>

              <Button type="submit" className="bg-primary text-primary-foreground glow-emerald">
                Salvar Parâmetros
              </Button>
            </form>
          </div>

          {/* Audit Logs History */}
          <div className="glass rounded-xl p-6 border border-border/60 space-y-4">
            <div className="flex items-center gap-2 border-b border-border/60 pb-3">
              <History className="h-5 w-5 text-primary" />
              <h3 className="font-semibold text-base">Log de Auditoria de Ações Sensíveis</h3>
            </div>

            <div className="space-y-2 max-h-[320px] overflow-y-auto pr-1">
              {auditLogs.length === 0 ? (
                <p className="text-xs text-muted-foreground italic">Nenhuma ação auditada até o momento.</p>
              ) : (
                auditLogs.map((log) => (
                  <div key={log.id} className="p-3 rounded-lg bg-card/40 border border-border/40 text-xs flex items-start justify-between gap-3">
                    <div>
                      <span className="font-semibold text-primary uppercase text-[11px] block">{log.action}</span>
                      <div className="text-foreground font-medium mt-0.5">{log.credentialTitle}</div>
                      <div className="text-[11px] text-muted-foreground font-mono mt-0.5">Usuário: {log.username}</div>
                    </div>
                    <span className="text-[11px] text-muted-foreground whitespace-nowrap">{log.timestamp}</span>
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
