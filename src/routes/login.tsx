import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { ShieldCheck, KeyRound, AlertCircle, CheckCircle2 } from "lucide-react";
import { useState } from "react";
import { loginUser, DEFAULT_PASSWORD } from "@/lib/auth";

export const Route = createFileRoute("/login")({
  head: () => ({
    meta: [
      { title: "Entrar — Planning RH Intelligence" },
      { name: "description", content: "Acesse o sistema unificado Planning RH & TI." },
    ],
  }),
  component: Login,
});

function Login() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setErrorMsg("");
    setSuccessMsg("");

    setTimeout(() => {
      const res = loginUser(email, password);
      if (res.success && res.user) {
        setSuccessMsg(`Autenticado com sucesso como ${res.user.nome} (${res.user.tipo}). Redirecionando...`);
        setTimeout(() => {
          navigate({ to: "/dashboard" });
        }, 800);
      } else {
        setErrorMsg(res.message || "Falha na autenticação.");
        setLoading(false);
      }
    }, 400);
  };

  return (
    <div className="min-h-screen grid lg:grid-cols-2 bg-background">
      {/* Left visual */}
      <div className="relative hidden lg:flex flex-col justify-between p-10 overflow-hidden" style={{ background: "var(--gradient-hero)" }}>
        <Link to="/" className="flex items-center gap-2">
          <div className="h-8 w-8 rounded-lg bg-primary/15 border border-primary/30 grid place-items-center">
            <div className="h-3.5 w-3.5 rounded-sm bg-gradient-to-br from-primary to-[oklch(0.72_0.14_200)] shadow-[0_0_16px_var(--emerald)]" />
          </div>
          <span className="font-semibold text-lg">Planning RH Intelligence</span>
        </Link>
        <div className="max-w-md">
          <h2 className="text-3xl font-semibold tracking-tight">Plataforma Integrada de RH & Suporte de TI.</h2>
          <p className="mt-3 text-muted-foreground text-sm leading-relaxed">
            Acesso unificado aos 922 colaboradores da base. Integração em tempo real com a API Acessórias e abertura rápida de chamados.
          </p>
        </div>
        <div className="text-xs text-muted-foreground">© Planning · Arthur Alves</div>
      </div>

      {/* Form */}
      <div className="flex items-center justify-center p-6">
        <div className="w-full max-w-sm">
          <div className="mb-8">
            <h1 className="text-2xl font-semibold tracking-tight">Acesso ao Sistema</h1>
            <p className="mt-1 text-sm text-muted-foreground">
              Utilize seu e-mail empresarial e a senha padrão para acessar.
            </p>
          </div>

          {errorMsg && (
            <div className="mb-4 p-3 rounded-lg bg-destructive/15 border border-destructive/30 text-destructive text-xs flex items-start gap-2">
              <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
              <span>{errorMsg}</span>
            </div>
          )}

          {successMsg && (
            <div className="mb-4 p-3 rounded-lg bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 text-xs flex items-start gap-2">
              <CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5" />
              <span>{successMsg}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="email">E-mail Empresarial</Label>
              <Input
                id="email"
                type="email"
                placeholder="seu.nome@planning.com.br"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="bg-card/60"
              />
            </div>
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <Label htmlFor="password">Senha</Label>
                <span className="text-xs text-muted-foreground">Padrão: <code className="text-primary font-mono">{DEFAULT_PASSWORD}</code></span>
              </div>
              <Input
                id="password"
                type="password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                className="bg-card/60"
              />
            </div>
            <Button type="submit" disabled={loading} className="w-full bg-primary text-primary-foreground hover:opacity-90 glow-emerald">
              {loading ? "Autenticando..." : "Entrar no Sistema"}
            </Button>
            <div className="flex items-center gap-2 text-xs text-muted-foreground pt-1">
              <ShieldCheck className="h-3.5 w-3.5 text-primary" /> Acesso seguro aos 922 colaboradores importados
            </div>
          </form>

          <div className="mt-6 p-3 rounded-lg border border-border/60 bg-card/40 text-xs text-muted-foreground flex items-start gap-2">
            <KeyRound className="h-4 w-4 mt-0.5 text-primary shrink-0" />
            <div>
              <span className="font-semibold text-foreground">Dica de Acesso:</span> Digite qualquer e-mail dos colaboradores (ex: <code className="text-primary">lusanna.melo@planning.com.br</code>) e a senha <code className="text-primary">{DEFAULT_PASSWORD}</code>.
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
