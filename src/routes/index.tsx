import { createFileRoute, Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import {
  Sparkles, Brain, FileText, ShieldCheck, Zap, BarChart3,
  Users, Bell, ArrowRight, CheckCircle2,
} from "lucide-react";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Planning RH Intelligence — SaaS de RH com IA" },
      { name: "description", content: "Reduza mais de 80% do tempo em tarefas operacionais do RH com automação, IA e OCR. Feito para times de Recursos Humanos e Departamento Pessoal." },
    ],
  }),
  component: Landing,
});

function Landing() {
  return (
    <div className="min-h-screen">
      {/* NAV */}
      <header className="sticky top-0 z-40 border-b border-border/60 backdrop-blur-xl bg-background/60">
        <div className="mx-auto max-w-7xl px-6 h-16 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2 font-semibold tracking-tight">
            <LogoMark />
            <span className="text-lg">Planning</span>
            <span className="text-xs text-muted-foreground hidden sm:inline">RH Intelligence</span>
          </Link>
          <nav className="hidden md:flex items-center gap-8 text-sm text-muted-foreground">
            <a href="#features" className="hover:text-foreground transition-colors">Recursos</a>
            <a href="#modules" className="hover:text-foreground transition-colors">Módulos</a>
            <a href="#ai" className="hover:text-foreground transition-colors">Planning IA</a>
          </nav>
          <div className="flex items-center gap-3">
            <Link to="/login" className="text-sm text-muted-foreground hover:text-foreground">Entrar</Link>
            <Button asChild size="sm" className="bg-primary text-primary-foreground hover:opacity-90 glow-emerald">
              <Link to="/dashboard">Acessar plataforma <ArrowRight className="ml-1 h-4 w-4" /></Link>
            </Button>
          </div>
        </div>
      </header>

      {/* HERO */}
      <section
        className="relative overflow-hidden"
        style={{ background: "var(--gradient-hero)" }}
      >
        <div className="mx-auto max-w-7xl px-6 py-24 md:py-32 text-center">
          <div className="inline-flex items-center gap-2 rounded-full border border-border/60 bg-card/60 backdrop-blur px-3 py-1 text-xs text-muted-foreground">
            <Sparkles className="h-3.5 w-3.5 text-primary" />
            Planning IA · agora com análise de folha e OCR em tempo real
          </div>
          <h1 className="mt-6 text-5xl md:text-7xl font-semibold tracking-tight leading-[1.05]">
            O sistema de RH que <span className="text-gradient-emerald">pensa por você</span>
          </h1>
          <p className="mt-6 max-w-2xl mx-auto text-lg text-muted-foreground">
            Centralize admissão, folha, benefícios, documentos e treinamentos.
            Automatize mais de 80% do trabalho operacional com Inteligência Artificial e OCR.
          </p>
          <div className="mt-8 flex items-center justify-center gap-3">
            <Button asChild size="lg" className="bg-primary text-primary-foreground hover:opacity-90 glow-emerald">
              <Link to="/dashboard">Abrir dashboard</Link>
            </Button>
            <Button asChild size="lg" variant="outline" className="border-border/60 bg-card/40 backdrop-blur">
              <Link to="/ai">Falar com a Planning IA</Link>
            </Button>
          </div>

          {/* preview card */}
          <div className="mt-16 mx-auto max-w-5xl">
            <div className="glass rounded-2xl p-2 shadow-[var(--shadow-elevated)]">
              <div className="rounded-xl border border-border/60 bg-card p-6 text-left">
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  {[
                    { label: "Colaboradores", value: "1.284", d: "+12 este mês" },
                    { label: "Admissões", value: "37", d: "novembro" },
                    { label: "Exames vencendo", value: "9", d: "próximos 30 dias" },
                    { label: "Docs pendentes", value: "14", d: "para revisar" },
                  ].map((k) => (
                    <div key={k.label} className="rounded-lg border border-border/60 p-4 bg-background/40">
                      <div className="text-xs text-muted-foreground">{k.label}</div>
                      <div className="mt-1 text-2xl font-semibold">{k.value}</div>
                      <div className="mt-1 text-xs text-primary">{k.d}</div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* FEATURES */}
      <section id="features" className="mx-auto max-w-7xl px-6 py-24">
        <div className="max-w-2xl">
          <h2 className="text-3xl md:text-4xl font-semibold tracking-tight">Feito para times enterprise</h2>
          <p className="mt-3 text-muted-foreground">Arquitetura modular, segurança LGPD e integrações com eSocial, FGTS e INSS.</p>
        </div>
        <div className="mt-12 grid md:grid-cols-3 gap-4">
          {[
            { i: Brain, t: "Planning IA", d: "Especialista virtual em RH que lê PDFs, compara folhas e responde em streaming." },
            { i: FileText, t: "OCR inteligente", d: "Extraia CPF, RG, CNH, holerites e comprovantes automaticamente." },
            { i: Zap, t: "Automação", d: "Checklists, alertas e renomeação inteligente de arquivos." },
            { i: BarChart3, t: "Relatórios", d: "Dashboards, KPIs e exportação em PDF, Excel e CSV." },
            { i: ShieldCheck, t: "Segurança", d: "JWT, MFA, criptografia, auditoria e backups automáticos." },
            { i: Bell, t: "Alertas", d: "Exames, CNH, experiência, férias e treinamentos sem esforço." },
          ].map(({ i: Icon, t, d }) => (
            <div key={t} className="glass rounded-xl p-6 transition-all hover:-translate-y-0.5 hover:border-primary/30">
              <div className="inline-flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
                <Icon className="h-5 w-5" />
              </div>
              <div className="mt-4 font-medium">{t}</div>
              <div className="mt-1 text-sm text-muted-foreground">{d}</div>
            </div>
          ))}
        </div>
      </section>

      {/* MODULES */}
      <section id="modules" className="mx-auto max-w-7xl px-6 pb-24">
        <div className="glass rounded-2xl p-8 md:p-12">
          <div className="grid md:grid-cols-2 gap-10 items-center">
            <div>
              <div className="inline-flex items-center gap-2 text-xs text-primary"><Users className="h-3.5 w-3.5" /> Módulos</div>
              <h3 className="mt-3 text-3xl font-semibold tracking-tight">Tudo o que o RH precisa em um só lugar</h3>
              <p className="mt-3 text-muted-foreground">Admissão, desligamento, documentos, planilhas, folha, benefícios, treinamentos, alertas, relatórios e mais.</p>
              <ul className="mt-6 space-y-2 text-sm">
                {["Assinatura digital e checklist automático","Comparação inteligente de folha","Importação de qualquer planilha Excel","Organização automática de documentos"].map(x => (
                  <li key={x} className="flex items-start gap-2"><CheckCircle2 className="h-4 w-4 text-primary mt-0.5" /> {x}</li>
                ))}
              </ul>
            </div>
            <div className="grid grid-cols-2 gap-3">
              {["Admissão","Desligamento","Documentos","Planilhas","Folha","Benefícios","Treinamentos","Alertas"].map(m => (
                <div key={m} className="rounded-xl border border-border/60 bg-background/40 p-4 text-sm">
                  <div className="text-primary text-xs">Módulo</div>
                  <div className="mt-1 font-medium">{m}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <footer className="border-t border-border/60">
        <div className="mx-auto max-w-7xl px-6 py-8 flex flex-col md:flex-row items-center justify-between gap-3 text-xs text-muted-foreground">
          <div className="flex items-center gap-2"><LogoMark /> Planning · RH Intelligence</div>
          <div>© {new Date().getFullYear()} Planning · Feito por <span className="text-foreground/80">Arthur Alves</span></div>
        </div>
      </footer>
    </div>
  );
}

function LogoMark() {
  return (
    <div className="relative h-7 w-7 rounded-lg bg-primary/15 border border-primary/30 grid place-items-center">
      <div className="h-3 w-3 rounded-sm bg-gradient-to-br from-primary to-[oklch(0.72_0.14_200)] shadow-[0_0_16px_var(--emerald)]" />
    </div>
  );
}
