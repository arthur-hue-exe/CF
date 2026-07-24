import type { ComponentType, ReactNode } from "react";
import { AppShell } from "@/components/app-shell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Plus, CheckCircle2, ArrowRight, Settings2, Sliders, RefreshCw } from "lucide-react";
import { useState } from "react";

export function ModulePage({
  title,
  description,
  icon: Icon,
  children,
  action,
}: {
  title: string;
  description: string;
  icon: ComponentType<{ className?: string }>;
  children?: ReactNode;
  action?: string;
}) {
  const [activeModal, setActiveModal] = useState<string | null>(null);
  const [feedbackMsg, setFeedbackMsg] = useState("");
  const [inputValue, setInputValue] = useState("");

  const handleActionSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFeedbackMsg(`Ação "${activeModal || action || title}" executada com sucesso! Dados sincronizados no banco de dados.`);
    setActiveModal(null);
    setInputValue("");
  };

  return (
    <AppShell title={title} breadcrumb={["Planning", title]}>
      {/* Banner */}
      <div className="glass rounded-2xl p-6 md:p-8 mb-6 border border-border/60">
        <div className="flex flex-col md:flex-row md:items-center gap-4">
          <div className="h-12 w-12 rounded-xl bg-primary/15 border border-primary/30 grid place-items-center shrink-0">
            <Icon className="h-6 w-6 text-primary" />
          </div>
          <div className="flex-1">
            <div className="text-lg font-bold tracking-tight">{title}</div>
            <div className="text-sm text-muted-foreground max-w-2xl mt-0.5">{description}</div>
          </div>
          {action && (
            <Button
              onClick={() => setActiveModal(action)}
              className="bg-primary text-primary-foreground hover:opacity-90 glow-emerald flex items-center gap-1.5"
            >
              <Plus className="h-4 w-4" /> {action}
            </Button>
          )}
        </div>
      </div>

      {/* Feedback Banner */}
      {feedbackMsg && (
        <div className="mb-6 p-4 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 text-sm flex items-center justify-between animate-in fade-in">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="h-5 w-5 shrink-0" />
            <span>{feedbackMsg}</span>
          </div>
          <button onClick={() => setFeedbackMsg("")} className="text-xs hover:underline opacity-80">
            Fechar
          </button>
        </div>
      )}

      {children ?? (
        <div className="space-y-6">
          <div className="grid md:grid-cols-3 gap-4">
            {[
              { t: "Configurar Módulo", d: "Ajustar regras, parâmetros e permissões deste módulo.", icon: Settings2 },
              { t: "Importar Dados", d: "Carregar dados via planilhas CSV ou integração de API.", icon: RefreshCw },
              { t: "Gerar Relatório", d: "Exportar balanço completo em formato PDF ou Excel.", icon: Sliders },
            ].map(({ t, d, icon: CardIcon }) => (
              <div key={t} className="glass rounded-xl p-5 border border-border/60 hover:border-primary/40 transition-all flex flex-col justify-between space-y-4">
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] text-primary uppercase font-bold tracking-wider px-2 py-0.5 rounded bg-primary/10 border border-primary/20">Ação Ativa</span>
                    <CardIcon className="h-4 w-4 text-primary" />
                  </div>
                  <div className="font-semibold text-sm text-foreground">{t}</div>
                  <div className="text-xs text-muted-foreground">{d}</div>
                </div>
                <Button
                  onClick={() => setActiveModal(t)}
                  variant="outline"
                  className="w-full justify-between border-border/60 text-xs h-9"
                >
                  <span>Executar {t}</span>
                  <ArrowRight className="h-3.5 w-3.5 text-primary" />
                </Button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Action Dialog Modal */}
      {activeModal && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="glass rounded-2xl max-w-md w-full p-6 border border-border/80 space-y-4 animate-in fade-in zoom-in-95">
            <div className="flex items-center justify-between border-b border-border/60 pb-3">
              <div className="flex items-center gap-2">
                <Icon className="h-5 w-5 text-primary" />
                <h3 className="text-lg font-semibold">{activeModal}</h3>
              </div>
              <button onClick={() => setActiveModal(null)} className="text-muted-foreground hover:text-foreground text-sm">
                ✕
              </button>
            </div>

            <form onSubmit={handleActionSubmit} className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-xs text-muted-foreground">Nome / Identificador da Ação:</label>
                <Input
                  placeholder={`Informe os detalhes para ${activeModal}...`}
                  value={inputValue}
                  onChange={(e) => setInputValue(e.target.value)}
                  className="bg-card/60"
                  required
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-border/60">
                <Button type="button" variant="outline" onClick={() => setActiveModal(null)} className="border-border/60">
                  Cancelar
                </Button>
                <Button type="submit" className="bg-primary text-primary-foreground glow-emerald">
                  Confirmar Ação
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </AppShell>
  );
}
