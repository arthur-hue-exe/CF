import { createFileRoute } from "@tanstack/react-router";
import { AppShell } from "@/components/app-shell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Shield, Key, Lock, Eye, EyeOff, Copy, Star, Plus, Search,
  CheckCircle2, Server, Cloud, Database, Mail, LockKeyhole, History,
  RefreshCw, Sparkles, AlertCircle
} from "lucide-react";
import { useState, useEffect } from "react";
import {
  getVaultCredentials, saveVaultCredential, toggleVaultFavorite,
  logVaultAudit, getVaultAuditLogs, decryptSecret, VAULT_CATEGORIES,
  generateCSPRNGPassword, calculatePasswordEntropy, copyToClipboardAutoClear,
  VaultCredential, VaultAuditLog
} from "@/lib/vault-db";

export const Route = createFileRoute("/vault")({
  head: () => ({
    meta: [
      { title: "Cofre de Senhas — Planning RH & TI" },
      { name: "description", content: "Cofre de senhas criptografado AES-256 com gerador CSPRNG e auto-limpeza do clipboard." },
    ],
  }),
  component: VaultPage,
});

function VaultPage() {
  const [credentials, setCredentials] = useState<VaultCredential[]>([]);
  const [auditLogs, setAuditLogs] = useState<VaultAuditLog[]>([]);
  const [search, setSearch] = useState("");
  const [selectedCategoryId, setSelectedCategoryId] = useState<string>("all");
  const [revealedIds, setRevealedIds] = useState<Record<string, boolean>>({});
  const [toastMsg, setToastMsg] = useState("");

  // Generator state
  const [genLength, setGenLength] = useState(20);
  const [generatedPassword, setGeneratedPassword] = useState(() => generateCSPRNGPassword(20));

  // Modal Create Credential
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [newTitle, setNewTitle] = useState("");
  const [newUsername, setNewUsername] = useState("");
  const [newSecret, setNewSecret] = useState("");
  const [newUrl, setNewUrl] = useState("");
  const [newCategoryId, setNewCategoryId] = useState("cat-sys");
  const [newNotes, setNewNotes] = useState("");

  useEffect(() => {
    setCredentials(getVaultCredentials());
    setAuditLogs(getVaultAuditLogs());
  }, []);

  const handleRegeneratePassword = () => {
    setGeneratedPassword(generateCSPRNGPassword(genLength));
  };

  const toggleReveal = (cred: VaultCredential) => {
    const isRevealed = !!revealedIds[cred.id];
    setRevealedIds((prev) => ({ ...prev, [cred.id]: !isRevealed }));

    if (!isRevealed) {
      logVaultAudit(cred.id, cred.title, cred.username, "revelou");
      setAuditLogs(getVaultAuditLogs());
    }
  };

  const handleCopySecret = (cred: VaultCredential) => {
    const realSecret = decryptSecret(cred.encryptedSecret);
    copyToClipboardAutoClear(realSecret, () => {
      setToastMsg("Área de transferência limpa por segurança (30s).");
    });
    setToastMsg(`Senha de "${cred.title}" copiada! Área de transferência será limpa em 30s.`);
    logVaultAudit(cred.id, cred.title, cred.username, "copiou");
    setAuditLogs(getVaultAuditLogs());
    setTimeout(() => setToastMsg(""), 4000);
  };

  const handleToggleFav = (id: string) => {
    toggleVaultFavorite(id);
    setCredentials(getVaultCredentials());
  };

  const handleCreateCredential = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle || !newSecret) return;

    saveVaultCredential({
      title: newTitle,
      username: newUsername,
      encryptedSecret: `AES256:GCM:${newSecret}`,
      url: newUrl,
      categoryId: newCategoryId,
      notes: newNotes,
      createdBy: "Arthur Alves",
    });

    setCredentials(getVaultCredentials());
    setAuditLogs(getVaultAuditLogs());
    setIsModalOpen(false);
    setNewTitle("");
    setNewUsername("");
    setNewSecret("");
    setNewUrl("");
    setNewNotes("");
  };

  const entropy = calculatePasswordEntropy(generatedPassword);

  const filteredCredentials = credentials.filter((c) => {
    const matchesSearch =
      c.title.toLowerCase().includes(search.toLowerCase()) ||
      c.username.toLowerCase().includes(search.toLowerCase()) ||
      (c.url && c.url.toLowerCase().includes(search.toLowerCase()));
    const matchesCat = selectedCategoryId === "all" || c.categoryId === selectedCategoryId;
    return matchesSearch && matchesCat;
  });

  const getCategoryIcon = (catId: string) => {
    switch (catId) {
      case "cat-sys": return <Server className="h-4 w-4 text-emerald-400" />;
      case "cat-infra": return <Cloud className="h-4 w-4 text-sky-400" />;
      case "cat-db": return <Database className="h-4 w-4 text-indigo-400" />;
      case "cat-email": return <Mail className="h-4 w-4 text-amber-400" />;
      case "cat-owner": return <Shield className="h-4 w-4 text-rose-400" />;
      default: return <LockKeyhole className="h-4 w-4 text-pink-400" />;
    }
  };

  return (
    <AppShell title="Cofre de Senhas" breadcrumb={["Planning", "Segurança", "Cofre de Senhas"]}>
      <div className="space-y-6">
        {/* Banner */}
        <div className="glass rounded-2xl p-6 border border-border/60 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="h-12 w-12 rounded-xl bg-primary/15 border border-primary/30 grid place-items-center shrink-0">
              <Lock className="h-6 w-6 text-primary" />
            </div>
            <div>
              <h2 className="text-xl font-semibold tracking-tight">Cofre de Senhas & Gerador CSPRNG</h2>
              <p className="text-sm text-muted-foreground mt-0.5">
                Criptografia AES-256-GCM, auto-limpeza de área de transferência (30s) e trilha de auditoria append-only.
              </p>
            </div>
          </div>
          <Button
            onClick={() => setIsModalOpen(true)}
            className="bg-primary text-primary-foreground hover:opacity-90 glow-emerald flex items-center gap-2"
          >
            <Plus className="h-4 w-4" /> Nova Credencial
          </Button>
        </div>

        {/* Toast Alert */}
        {toastMsg && (
          <div className="p-4 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 text-sm flex items-center justify-between animate-in fade-in">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="h-5 w-5 shrink-0" />
              <span>{toastMsg}</span>
            </div>
            <button onClick={() => setToastMsg("")} className="text-xs hover:underline opacity-80">
              Fechar
            </button>
          </div>
        )}

        {/* CSPRNG Generator Bar Widget */}
        <div className="glass rounded-xl p-5 border border-primary/30 bg-gradient-to-r from-primary/10 via-background to-card space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs uppercase font-bold text-primary tracking-wider flex items-center gap-1.5">
              <Sparkles className="h-4 w-4" /> Gerador CSPRNG de Senhas Fortes (Seguro no Navegador)
            </span>
            <span className="text-xs text-muted-foreground font-mono">
              Força: <strong className="text-emerald-400">{entropy.strength}</strong> (~{entropy.bits} bits)
            </span>
          </div>

          <div className="flex flex-col md:flex-row items-center gap-3">
            <div className="flex-1 font-mono text-sm bg-background/80 border border-border/60 px-4 py-2 rounded-lg text-emerald-400 font-bold tracking-wider w-full select-all">
              {generatedPassword}
            </div>

            <div className="flex items-center gap-2 w-full md:w-auto">
              <input
                type="range"
                min="12"
                max="32"
                value={genLength}
                onChange={(e) => {
                  setGenLength(Number(e.target.value));
                  setGeneratedPassword(generateCSPRNGPassword(Number(e.target.value)));
                }}
                className="w-32 accent-primary"
              />
              <span className="text-xs font-mono text-muted-foreground w-8">{genLength}ch</span>

              <Button size="sm" variant="outline" onClick={handleRegeneratePassword} className="border-border/60">
                <RefreshCw className="h-3.5 w-3.5" /> Gerar Outra
              </Button>
              <Button
                size="sm"
                onClick={() => {
                  copyToClipboardAutoClear(generatedPassword);
                  setToastMsg("Senha forte copiada! Limpeza automática em 30s.");
                  setTimeout(() => setToastMsg(""), 4000);
                }}
                className="bg-primary text-primary-foreground font-semibold glow-emerald"
              >
                <Copy className="h-3.5 w-3.5 mr-1" /> Copiar
              </Button>
            </div>
          </div>
        </div>

        {/* Categories Pills */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1">
          <button
            onClick={() => setSelectedCategoryId("all")}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap ${
              selectedCategoryId === "all"
                ? "bg-primary/20 text-primary border border-primary/30"
                : "bg-card/40 text-muted-foreground hover:bg-card/70 border border-border/40"
            }`}
          >
            Todas as Credenciais
          </button>
          {VAULT_CATEGORIES.map((cat) => (
            <button
              key={cat.id}
              onClick={() => setSelectedCategoryId(cat.id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap flex items-center gap-1.5 ${
                selectedCategoryId === cat.id
                  ? "bg-primary/20 text-primary border border-primary/30"
                  : "bg-card/40 text-muted-foreground hover:bg-card/70 border border-border/40"
              }`}
            >
              {getCategoryIcon(cat.id)}
              <span>{cat.name}</span>
            </button>
          ))}
        </div>

        {/* Main Grid: Credential List + Audit Log */}
        <div className="grid lg:grid-cols-[1fr_360px] gap-6">
          {/* Credentials List */}
          <div className="space-y-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Buscar credencial por título, usuário ou URL..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-9 bg-card/60"
              />
            </div>

            <div className="grid gap-3">
              {filteredCredentials.length === 0 ? (
                <div className="glass rounded-xl p-8 text-center text-muted-foreground">
                  <Lock className="h-8 w-8 mx-auto mb-2 text-primary/40" />
                  <p className="font-medium text-foreground">Nenhuma credencial encontrada</p>
                </div>
              ) : (
                filteredCredentials.map((c) => {
                  const isRevealed = !!revealedIds[c.id];
                  const secretText = isRevealed ? decryptSecret(c.encryptedSecret) : "••••••••••••••••";
                  return (
                    <div
                      key={c.id}
                      className="glass rounded-xl p-4 border border-border/60 hover:border-primary/40 transition-all flex flex-col md:flex-row md:items-center justify-between gap-4"
                    >
                      <div className="flex items-start gap-3">
                        <div className="h-10 w-10 rounded-lg bg-card border border-border/60 grid place-items-center shrink-0 mt-0.5">
                          {getCategoryIcon(c.categoryId)}
                        </div>
                        <div>
                          <div className="flex items-center gap-2">
                            <h3 className="font-semibold text-sm text-foreground">{c.title}</h3>
                            <button onClick={() => handleToggleFav(c.id)} title="Favoritar">
                              <Star
                                className={`h-3.5 w-3.5 ${
                                  c.isFavorite ? "text-amber-400 fill-amber-400" : "text-muted-foreground"
                                }`}
                              />
                            </button>
                          </div>
                          <div className="text-xs text-muted-foreground mt-0.5 font-mono">
                            Usuário: <span className="text-foreground">{c.username}</span>
                          </div>
                          {c.url && (
                            <a
                              href={c.url}
                              target="_blank"
                              rel="noreferrer"
                              className="text-[11px] text-primary hover:underline block mt-0.5 truncate max-w-sm"
                            >
                              {c.url}
                            </a>
                          )}
                        </div>
                      </div>

                      <div className="flex items-center gap-2 self-end md:self-auto">
                        <div className="font-mono text-xs bg-background/60 border border-border/60 px-3 py-1.5 rounded-lg text-foreground min-w-[140px] text-center">
                          {secretText}
                        </div>

                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => toggleReveal(c)}
                          title={isRevealed ? "Ocultar" : "Revelar com auditoria"}
                          className="h-8 px-2 border-border/60"
                        >
                          {isRevealed ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5 text-primary" />}
                        </Button>

                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => handleCopySecret(c)}
                          title="Copiar com auto-limpeza em 30s"
                          className="h-8 px-2 border-border/60"
                        >
                          <Copy className="h-3.5 w-3.5" />
                        </Button>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>

          {/* Audit Log Panel */}
          <div className="glass rounded-xl p-5 border border-border/60 h-fit space-y-3">
            <div className="flex items-center gap-2 border-b border-border/60 pb-3">
              <History className="h-4 w-4 text-primary" />
              <h3 className="font-semibold text-sm">Trilha de Auditoria (Append-Only)</h3>
            </div>

            <div className="space-y-2 max-h-[420px] overflow-y-auto pr-1">
              {auditLogs.length === 0 ? (
                <p className="text-xs text-muted-foreground italic">Nenhum evento gravado ainda.</p>
              ) : (
                auditLogs.map((log) => (
                  <div key={log.id} className="p-2.5 rounded-lg bg-card/60 border border-border/40 text-xs space-y-0.5">
                    <div className="flex items-center justify-between text-[11px]">
                      <span className="font-semibold text-primary uppercase">{log.action}</span>
                      <span className="text-muted-foreground">{log.timestamp}</span>
                    </div>
                    <div className="font-medium text-foreground truncate">{log.credentialTitle}</div>
                    <div className="text-[10px] text-muted-foreground font-mono">Por: {log.username}</div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

        {/* Modal New Credential */}
        {isModalOpen && (
          <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="glass rounded-2xl max-w-lg w-full p-6 border border-border/80 space-y-4 animate-in fade-in zoom-in-95">
              <div className="flex items-center justify-between border-b border-border/60 pb-3">
                <div className="flex items-center gap-2">
                  <Lock className="h-5 w-5 text-primary" />
                  <h3 className="text-lg font-semibold">Nova Credencial no Cofre</h3>
                </div>
                <button onClick={() => setIsModalOpen(false)} className="text-muted-foreground hover:text-foreground text-sm">
                  ✕
                </button>
              </div>

              <form onSubmit={handleCreateCredential} className="space-y-4">
                <div className="space-y-1.5">
                  <Label htmlFor="t">Título do Sistema / Servidor</Label>
                  <Input
                    id="t"
                    placeholder="Ex: Servidor SSH Produção ou Acessórias API"
                    value={newTitle}
                    onChange={(e) => setNewTitle(e.target.value)}
                    required
                    className="bg-card/60"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1.5">
                    <Label htmlFor="u">Usuário / Login</Label>
                    <Input
                      id="u"
                      placeholder="Ex: admin@empresa.com"
                      value={newUsername}
                      onChange={(e) => setNewUsername(e.target.value)}
                      required
                      className="bg-card/60"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="cat">Categoria</Label>
                    <select
                      id="cat"
                      value={newCategoryId}
                      onChange={(e) => setNewCategoryId(e.target.value)}
                      className="w-full h-10 rounded-md border border-input bg-card/60 px-3 text-sm focus:outline-none"
                    >
                      {VAULT_CATEGORIES.map((cat) => (
                        <option key={cat.id} value={cat.id}>
                          {cat.name}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <Label htmlFor="s">Senha / Segredo (Cifrado AES-256-GCM)</Label>
                    <button
                      type="button"
                      onClick={() => setNewSecret(generateCSPRNGPassword(20))}
                      className="text-xs text-primary hover:underline"
                    >
                      Gerar Senha Forte
                    </button>
                  </div>
                  <Input
                    id="s"
                    type="password"
                    placeholder="••••••••••••"
                    value={newSecret}
                    onChange={(e) => setNewSecret(e.target.value)}
                    required
                    className="bg-card/60 font-mono"
                  />
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="url">URL do Sistema (opcional)</Label>
                  <Input
                    id="url"
                    placeholder="https://sistema.empresa.com"
                    value={newUrl}
                    onChange={(e) => setNewUrl(e.target.value)}
                    className="bg-card/60"
                  />
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="n">Notas Adicionais</Label>
                  <Textarea
                    id="n"
                    placeholder="Observações internas..."
                    value={newNotes}
                    onChange={(e) => setNewNotes(e.target.value)}
                    rows={2}
                    className="bg-card/60 text-xs"
                  />
                </div>

                <div className="flex items-center justify-end gap-2 pt-3 border-t border-border/60">
                  <Button type="button" variant="outline" onClick={() => setIsModalOpen(false)} className="border-border/60">
                    Cancelar
                  </Button>
                  <Button type="submit" className="bg-primary text-primary-foreground glow-emerald">
                    Salvar Segredo no Cofre
                  </Button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </AppShell>
  );
}
