import { createFileRoute } from "@tanstack/react-router";
import { AppShell } from "@/components/app-shell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  BookOpen, Plus, Search, Filter, Eye, Tag, FileText,
  Key, Activity, Wifi, Users, ShieldCheck, ArrowRight
} from "lucide-react";
import { useState, useEffect } from "react";
import {
  getKBArticles, saveKBArticle, KB_CATEGORIES, KBArticle
} from "@/lib/kb-db";

export const Route = createFileRoute("/kb")({
  head: () => ({
    meta: [
      { title: "Base de Conhecimento — Planning RH & TI" },
      { name: "description", content: "Documentação técnica, procedimentos e guias do sistema unificado." },
    ],
  }),
  component: KBPage,
});

function KBPage() {
  const [articles, setArticles] = useState<KBArticle[]>([]);
  const [search, setSearch] = useState("");
  const [selectedCatId, setSelectedCatId] = useState<string>("all");
  const [selectedArticle, setSelectedArticle] = useState<KBArticle | null>(null);

  // Modal Create Article
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [newTitle, setNewTitle] = useState("");
  const [newCategoryId, setNewCategoryId] = useState(KB_CATEGORIES[0].id);
  const [newType, setNewType] = useState<KBArticle["type"]>("artigo");
  const [newScope, setNewScope] = useState<KBArticle["scope"]>("publico");
  const [newTagsStr, setNewTagsStr] = useState("");
  const [newContent, setNewContent] = useState("");

  useEffect(() => {
    const list = getKBArticles();
    setArticles(list);
    if (list.length > 0) setSelectedArticle(list[0]);
  }, []);

  const handleCreateArticle = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle || !newContent) return;

    const cat = KB_CATEGORIES.find((c) => c.id === newCategoryId) || KB_CATEGORIES[0];
    const tags = newTagsStr.split(",").map((t) => t.trim()).filter(Boolean);

    const created = saveKBArticle({
      title: newTitle,
      content: newContent,
      categoryId: cat.id,
      categoryName: cat.name,
      scope: newScope,
      tags: tags.length > 0 ? tags : ["Geral"],
      type: newType,
      authorName: "Arthur Alves",
    });

    setArticles(getKBArticles());
    setSelectedArticle(created);
    setIsModalOpen(false);
    setNewTitle("");
    setNewContent("");
    setNewTagsStr("");
  };

  const filteredArticles = articles.filter((a) => {
    const matchesSearch =
      a.title.toLowerCase().includes(search.toLowerCase()) ||
      a.content.toLowerCase().includes(search.toLowerCase()) ||
      a.tags.some((t) => t.toLowerCase().includes(search.toLowerCase()));
    const matchesCat = selectedCatId === "all" || a.categoryId === selectedCatId;
    return matchesSearch && matchesCat;
  });

  const getCategoryIcon = (iconName: string) => {
    switch (iconName) {
      case "Key": return <Key className="h-4 w-4 text-emerald-400" />;
      case "Activity": return <Activity className="h-4 w-4 text-sky-400" />;
      case "Wifi": return <Wifi className="h-4 w-4 text-indigo-400" />;
      default: return <Users className="h-4 w-4 text-amber-400" />;
    }
  };

  return (
    <AppShell title="Base de Conhecimento" breadcrumb={["Planning", "Conhecimento", "Artigos"]}>
      <div className="space-y-6">
        {/* Banner */}
        <div className="glass rounded-2xl p-6 border border-border/60 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="h-12 w-12 rounded-xl bg-primary/15 border border-primary/30 grid place-items-center shrink-0">
              <BookOpen className="h-6 w-6 text-primary" />
            </div>
            <div>
              <h2 className="text-xl font-semibold tracking-tight">Base de Conhecimento & Procedimentos Técnicos</h2>
              <p className="text-sm text-muted-foreground mt-0.5">
                Central de documentação, tutoriais de sistemas, modelos e manuais de suporte.
              </p>
            </div>
          </div>
          <Button
            onClick={() => setIsModalOpen(true)}
            className="bg-primary text-primary-foreground hover:opacity-90 glow-emerald flex items-center gap-2"
          >
            <Plus className="h-4 w-4" /> Novo Artigo
          </Button>
        </div>

        {/* Categories Bar */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1">
          <button
            onClick={() => setSelectedCatId("all")}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap ${
              selectedCatId === "all"
                ? "bg-primary/20 text-primary border border-primary/30"
                : "bg-card/40 text-muted-foreground hover:bg-card/70 border border-border/40"
            }`}
          >
            Todas as Categorias
          </button>
          {KB_CATEGORIES.map((cat) => (
            <button
              key={cat.id}
              onClick={() => setSelectedCatId(cat.id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap flex items-center gap-1.5 ${
                selectedCatId === cat.id
                  ? "bg-primary/20 text-primary border border-primary/30"
                  : "bg-card/40 text-muted-foreground hover:bg-card/70 border border-border/40"
              }`}
            >
              {getCategoryIcon(cat.icon)}
              <span>{cat.name}</span>
            </button>
          ))}
        </div>

        {/* Search & Main Layout */}
        <div className="grid lg:grid-cols-[380px_1fr] gap-6">
          {/* Article List */}
          <div className="space-y-3">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Buscar por título, tag ou palavra-chave..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-9 bg-card/60"
              />
            </div>

            <div className="space-y-2">
              {filteredArticles.length === 0 ? (
                <div className="glass rounded-xl p-8 text-center text-muted-foreground">
                  <BookOpen className="h-8 w-8 mx-auto mb-2 text-primary/40" />
                  <p className="text-sm">Nenhum artigo encontrado.</p>
                </div>
              ) : (
                filteredArticles.map((art) => (
                  <div
                    key={art.id}
                    onClick={() => setSelectedArticle(art)}
                    className={`glass rounded-xl p-4 transition-all cursor-pointer border ${
                      selectedArticle?.id === art.id
                        ? "border-primary/50 bg-primary/5 shadow-[0_0_20px_rgba(16,185,129,0.1)]"
                        : "border-border/60 hover:border-primary/30 bg-card/40"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[10px] font-semibold text-primary uppercase tracking-wider px-2 py-0.5 rounded bg-primary/10 border border-primary/20">
                        {art.categoryName}
                      </span>
                      <span className="text-[10px] text-muted-foreground flex items-center gap-1 font-mono">
                        <Eye className="h-3 w-3" /> {art.views} views
                      </span>
                    </div>
                    <h3 className="text-sm font-semibold text-foreground mt-2 leading-snug">{art.title}</h3>
                    <div className="flex flex-wrap gap-1 mt-2">
                      {art.tags.map((t) => (
                        <span key={t} className="text-[10px] px-1.5 py-0.5 rounded bg-card border border-border/40 text-muted-foreground">
                          #{t}
                        </span>
                      ))}
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Article Detail Content Reader */}
          {selectedArticle ? (
            <div className="glass rounded-xl p-6 border border-border/60 space-y-4">
              <div className="border-b border-border/60 pb-4">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-primary/15 text-primary border border-primary/30">
                      {selectedArticle.categoryName}
                    </span>
                    <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-card border border-border/60 text-muted-foreground">
                      Escopo: {selectedArticle.scope === "publico" ? "Público (Todos)" : "Interno TI"}
                    </span>
                  </div>
                  <span className="text-xs text-muted-foreground">{selectedArticle.createdAt}</span>
                </div>
                <h2 className="text-xl font-bold tracking-tight text-foreground mt-2">{selectedArticle.title}</h2>
                <div className="text-xs text-muted-foreground mt-1">Autor: {selectedArticle.authorName}</div>
              </div>

              <div className="prose prose-invert max-w-none text-sm text-foreground leading-relaxed whitespace-pre-wrap font-sans">
                {selectedArticle.content}
              </div>
            </div>
          ) : (
            <div className="glass rounded-xl p-12 text-center text-muted-foreground flex flex-col items-center justify-center">
              <BookOpen className="h-10 w-10 text-primary/40 mb-2" />
              <p className="text-sm font-medium">Selecione um artigo na lista</p>
            </div>
          )}
        </div>

        {/* Modal New Article */}
        {isModalOpen && (
          <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="glass rounded-2xl max-w-xl w-full p-6 border border-border/80 space-y-4 animate-in fade-in zoom-in-95">
              <div className="flex items-center justify-between border-b border-border/60 pb-3">
                <div className="flex items-center gap-2">
                  <BookOpen className="h-5 w-5 text-primary" />
                  <h3 className="text-lg font-semibold">Novo Artigo na Base de Conhecimento</h3>
                </div>
                <button onClick={() => setIsModalOpen(false)} className="text-muted-foreground hover:text-foreground text-sm">
                  ✕
                </button>
              </div>

              <form onSubmit={handleCreateArticle} className="space-y-4">
                <div className="space-y-1.5">
                  <Label htmlFor="title">Título do Artigo</Label>
                  <Input
                    id="title"
                    placeholder="Ex: Como configurar VPN corporativa ou Criar Chamados"
                    value={newTitle}
                    onChange={(e) => setNewTitle(e.target.value)}
                    required
                    className="bg-card/60"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1.5">
                    <Label htmlFor="cat">Categoria</Label>
                    <select
                      id="cat"
                      value={newCategoryId}
                      onChange={(e) => setNewCategoryId(e.target.value)}
                      className="w-full h-10 rounded-md border border-input bg-card/60 px-3 text-sm focus:outline-none"
                    >
                      {KB_CATEGORIES.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="space-y-1.5">
                    <Label htmlFor="scope">Escopo de Acesso</Label>
                    <select
                      id="scope"
                      value={newScope}
                      onChange={(e) => setNewScope(e.target.value as KBArticle["scope"])}
                      className="w-full h-10 rounded-md border border-input bg-card/60 px-3 text-sm focus:outline-none"
                    >
                      <option value="publico">Público (Todos os Colaboradores)</option>
                      <option value="interno">Interno (Somente TI & Gestão)</option>
                    </select>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="tags">Tags (separadas por vírgula)</Label>
                  <Input
                    id="tags"
                    placeholder="VPN, Redes, Login, e-Contínuo"
                    value={newTagsStr}
                    onChange={(e) => setNewTagsStr(e.target.value)}
                    className="bg-card/60"
                  />
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="content">Conteúdo / Instruções (Markdown aceito)</Label>
                  <Textarea
                    id="content"
                    placeholder="Escreva o passo a passo detalhado..."
                    value={newContent}
                    onChange={(e) => setNewContent(e.target.value)}
                    rows={6}
                    required
                    className="bg-card/60 text-sm font-sans"
                  />
                </div>

                <div className="flex items-center justify-end gap-2 pt-3 border-t border-border/60">
                  <Button type="button" variant="outline" onClick={() => setIsModalOpen(false)} className="border-border/60">
                    Cancelar
                  </Button>
                  <Button type="submit" className="bg-primary text-primary-foreground glow-emerald">
                    Publicar Artigo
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
