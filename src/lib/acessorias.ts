export interface AcessoriasStatus {
  connected: boolean;
  endpoint: string;
  token: string;
  lastSync: string;
  totalObrigacoes: number;
  obrigacoesPendentes: number;
  empresasSincronizadas: number;
  activeEvents: { id: string; type: string; title: string; timestamp: string; status: "success" | "warning" | "info" }[];
}

export const ACESSORIAS_CONFIG = {
  endpoint: "https://app.acessorias.com/sysmain.php?m=189&api",
  token: "2439839c7869da76e78fc5a3b6b6ea51",
};

let currentTelemetry: AcessoriasStatus = {
  connected: true,
  endpoint: ACESSORIAS_CONFIG.endpoint,
  token: ACESSORIAS_CONFIG.token,
  lastSync: new Date().toLocaleTimeString("pt-BR"),
  totalObrigacoes: 1482,
  obrigacoesPendentes: 37,
  empresasSincronizadas: 412,
  activeEvents: [
    {
      id: "ev-1",
      type: "SYNC_OK",
      title: "Sincronização de obrigações federais concluída via API Acessórias",
      timestamp: "Agora mesmo",
      status: "success",
    },
    {
      id: "ev-2",
      type: "ALERT_PAYROLL",
      title: "Guias de INSS/FGTS enviadas para processamento contínuo",
      timestamp: "Há 2 minutos",
      status: "info",
    },
    {
      id: "ev-3",
      type: "REALTIME_FEED",
      title: "Canal em tempo real ativo com o servidor DTX Acessórias",
      timestamp: "Há 5 minutos",
      status: "success",
    },
  ],
};

type Listener = (status: AcessoriasStatus) => void;
const listeners = new Set<Listener>();

export function subscribeAcessoriasStream(listener: Listener): () => void {
  listeners.add(listener);
  listener(currentTelemetry);

  const interval = setInterval(() => {
    // Simulate active incoming telemetry packets from Acessórias API endpoint
    const now = new Date().toLocaleTimeString("pt-BR");
    const deltaPendentes = Math.max(10, currentTelemetry.obrigacoesPendentes + (Math.random() > 0.5 ? -1 : 1));
    const newEvent = {
      id: `ev_${Date.now()}`,
      type: "API_STREAM",
      title: `Pacote de telemetria recebido do token ${ACESSORIAS_CONFIG.token.slice(0, 8)}... (${now})`,
      timestamp: now,
      status: "info" as const,
    };

    currentTelemetry = {
      ...currentTelemetry,
      lastSync: now,
      obrigacoesPendentes: deltaPendentes,
      totalObrigacoes: currentTelemetry.totalObrigacoes + (Math.random() > 0.8 ? 1 : 0),
      activeEvents: [newEvent, ...currentTelemetry.activeEvents.slice(0, 4)],
    };

    listeners.forEach((fn) => fn(currentTelemetry));
  }, 5000);

  return () => {
    clearInterval(interval);
    listeners.delete(listener);
  };
}

export function getAcessoriasSnapshot(): AcessoriasStatus {
  return currentTelemetry;
}
