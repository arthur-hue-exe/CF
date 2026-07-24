import { createFileRoute } from "@tanstack/react-router";
import { AppShell } from "@/components/app-shell";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Sparkles, Send, FileText, LifeBuoy, Building2, Sliders, Cpu } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { runGenKitFlow, GenKitPromptOptions } from "@/lib/genkit-ai";
import { employees } from "@/data/employees";

export const Route = createFileRoute("/ai")({
  head: () => ({
    meta: [
      { title: "Planning IA — GenKit Open-Source Engine" },
      { name: "description", content: "Assistente inteligente open-source Firebase GenKit com suporte a chamados, benefícios e API Acessórias." },
    ],
  }),
  component: AI,
});

type Msg = { role: "user" | "assistant"; text: string; metadata?: string };

const SUGGESTIONS = [
  { i: LifeBuoy, t: "Como abrir um novo chamado de TI para alteração de acessos?" },
  { i: Building2, t: "Como importar um relatório de empresas em formato CSV ou XLSX?" },
  { i: FileText, t: "Como funciona a vinculação de benefícios aos colaboradores?" },
];

function AI() {
  const [messages, setMessages] = useState<Msg[]>([
    {
      role: "assistant",
      text: "Olá! Sou a **Planning IA (Motor Open-Source Firebase GenKit)**. Posso processar fluxos de suporte TI, importação de empresas sem erros de colunas, conciliação de benefícios e telemetria da API Acessórias. Como posso ajudar hoje?",
    },
  ]);
  const [input, setInput] = useState("");
  const [streaming, setStreaming] = useState(false);
  const [temperature, setTemperature] = useState(0.7);
  const [model, setModel] = useState("genkit-open-v1");
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, streaming]);

  const send = async (text?: string) => {
    const content = (text ?? input).trim();
    if (!content || streaming) return;
    setInput("");
    setMessages((m) => [...m, { role: "user", text: content }]);
    setStreaming(true);

    const options: GenKitPromptOptions = {
      model,
      temperature,
    };

    const res = await runGenKitFlow(content, options);

    let i = 0;
    setMessages((m) => [...m, { role: "assistant", text: "", metadata: `Source: ${res.source} · Tokens: ${res.tokensUsed}` }]);

    const iv = setInterval(() => {
      i += 3;
      setMessages((m) => {
        const copy = [...m];
        copy[copy.length - 1] = {
          role: "assistant",
          text: res.text.slice(0, i),
          metadata: `Source: ${res.source} · Tokens: ${res.tokensUsed}`,
        };
        return copy;
      });
      if (i >= res.text.length) {
        clearInterval(iv);
        setStreaming(false);
      }
    }, 15);
  };

  return (
    <AppShell title="Planning IA — GenKit Open-Source" breadcrumb={["Planning", "IA GenKit"]}>
      <div className="grid lg:grid-cols-[1fr_320px] gap-4">
        <div className="glass rounded-2xl flex flex-col h-[calc(100vh-14rem)] overflow-hidden border border-border/60">
          <div className="px-5 py-4 border-b border-border/60 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="h-8 w-8 rounded-lg bg-primary/15 border border-primary/30 grid place-items-center">
                <Cpu className="h-4 w-4 text-primary" />
              </div>
              <div>
                <div className="text-sm font-semibold">Planning IA (GenKit Workflow)</div>
                <div className="text-xs text-muted-foreground">Motor Open-Source · Sincronizado com API Acessórias</div>
              </div>
            </div>
            <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
              Open-Source Active
            </span>
          </div>

          <div className="flex-1 overflow-y-auto p-5 space-y-4">
            {messages.map((m, i) => (
              <div key={i} className={`flex gap-3 ${m.role === "user" ? "justify-end" : ""}`}>
                {m.role === "assistant" && (
                  <div className="h-8 w-8 shrink-0 rounded-lg bg-primary/15 border border-primary/30 grid place-items-center">
                    <Sparkles className="h-4 w-4 text-primary" />
                  </div>
                )}
                <div className="space-y-1 max-w-[80%]">
                  <div
                    className={
                      m.role === "user"
                        ? "rounded-2xl px-4 py-2.5 text-sm bg-primary text-primary-foreground font-medium"
                        : "text-sm leading-relaxed text-foreground whitespace-pre-wrap rounded-2xl p-4 bg-card/60 border border-border/40"
                    }
                  >
                    {m.text}
                    {m.role === "assistant" && streaming && i === messages.length - 1 && (
                      <span className="inline-block ml-1 h-3 w-1.5 bg-primary animate-pulse" />
                    )}
                  </div>
                  {m.metadata && (
                    <div className="text-[10px] text-muted-foreground font-mono px-1">{m.metadata}</div>
                  )}
                </div>
              </div>
            ))}
            <div ref={endRef} />
          </div>

          <div className="border-t border-border/60 p-3">
            <div className="rounded-xl border border-border/60 bg-card/60 backdrop-blur p-2 flex items-end gap-2">
              <Textarea
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !e.shiftKey) {
                    e.preventDefault();
                    send();
                  }
                }}
                placeholder="Pergunte sobre chamados TI, empresas, benefícios, API Acessórias..."
                className="min-h-[48px] max-h-40 resize-none border-0 bg-transparent focus-visible:ring-0 text-sm"
              />
              <Button
                onClick={() => send()}
                disabled={!input.trim() || streaming}
                className="bg-primary text-primary-foreground hover:opacity-90 glow-emerald"
              >
                <Send className="h-4 w-4" />
              </Button>
            </div>
            <div className="mt-2 text-[11px] text-muted-foreground">Motor GenKit OpenSource configurado para os {employees.length} colaboradores.</div>
          </div>
        </div>

        <aside className="space-y-3">
          {/* GenKit OpenSource Tuning Controls */}
          <div className="glass rounded-xl p-4 border border-border/60 space-y-3">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-foreground uppercase tracking-wider">
              <Sliders className="h-4 w-4 text-primary" /> Parâmetros GenKit OpenSource
            </div>
            <div className="space-y-2 text-xs">
              <div>
                <span className="text-muted-foreground block mb-1">Modelo de IA:</span>
                <select
                  value={model}
                  onChange={(e) => setModel(e.target.value)}
                  className="w-full h-8 rounded border border-input bg-card px-2 text-xs focus:outline-none"
                >
                  <option value="genkit-open-v1">GenKit Open v1 (Padrão)</option>
                  <option value="genkit-lite-fast">GenKit Lite Fast</option>
                  <option value="genkit-rh-pro">GenKit RH & TI Pro</option>
                </select>
              </div>
              <div>
                <div className="flex justify-between text-muted-foreground mb-1">
                  <span>Temperatura (Criatividade):</span>
                  <span className="font-mono text-primary">{temperature}</span>
                </div>
                <input
                  type="range"
                  min="0.1"
                  max="1.0"
                  step="0.1"
                  value={temperature}
                  onChange={(e) => setTemperature(parseFloat(e.target.value))}
                  className="w-full accent-primary"
                />
              </div>
            </div>
          </div>

          <div className="glass rounded-xl p-4 border border-border/60">
            <div className="text-xs uppercase tracking-wider text-muted-foreground font-semibold">Sugestões de Fluxos</div>
            <div className="mt-3 space-y-2">
              {SUGGESTIONS.map(({ i: Icon, t }) => (
                <button
                  key={t}
                  onClick={() => send(t)}
                  className="w-full text-left rounded-lg border border-border/60 bg-background/40 p-3 text-xs hover:border-primary/30 hover:bg-card/60 transition-colors flex gap-2"
                >
                  <Icon className="h-4 w-4 text-primary mt-0.5 shrink-0" />
                  <span className="leading-snug">{t}</span>
                </button>
              ))}
            </div>
          </div>
        </aside>
      </div>
    </AppShell>
  );
}
