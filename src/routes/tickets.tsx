import { createFileRoute } from "@tanstack/react-router";
import { AppShell } from "@/components/app-shell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  LifeBuoy, PlusCircle, Search, Filter, MessageSquare, Clock, CheckCircle2,
  AlertTriangle, Monitor, Key, Wifi, HelpCircle, User, ShieldAlert
} from "lucide-react";
import { useState, useEffect } from "react";
import { getTickets, saveTicket, updateTicketStatus, Ticket } from "@/lib/database";
import { getCurrentUser } from "@/lib/auth";

export const Route = createFileRoute("/tickets")({
  head: () => ({
    meta: [
      { title: "Chamados TI — Planning RH" },
      { name: "description", content: "Central de Suporte e Abertura de Chamados para o TI." },
    ],
  }),
  component: TicketsPage,
});

function TicketsPage() {
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [currentUser, setCurrentUser] = useState(getCurrentUser());
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("Todos");
  const [categoryFilter, setCategoryFilter] = useState<string>("Todas");

  // Modal New Ticket state
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [newTitle, setNewTitle] = useState("");
  const [newCategory, setNewCategory] = useState<Ticket["category"]>("Hardware");
  const [newPriority, setNewPriority] = useState<Ticket["priority"]>("Média");
  const [newDescription, setNewDescription] = useState("");

  // Selected Ticket detail state
  const [selectedTicket, setSelectedTicket] = useState<Ticket | null>(null);
  const [commentInput, setCommentInput] = useState("");

  useEffect(() => {
    setTickets(getTickets());
    setCurrentUser(getCurrentUser());
  }, []);

  const handleCreateTicket = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim() || !newDescription.trim()) return;

    const user = currentUser || { nome: "Usuário do Sistema", email: "usuario@planning.com.br" };

    const created = saveTicket({
      title: newTitle,
      category: newCategory,
      priority: newPriority,
      status: "Aberto",
      description: newDescription,
      requesterName: user.nome,
      requesterEmail: user.email,
    });

    setTickets(getTickets());
    setIsModalOpen(false);
    setNewTitle("");
    setNewDescription("");
    setSelectedTicket(created);
  };

  const handleStatusChange = (id: string, newStatus: Ticket["status"]) => {
    const updated = updateTicketStatus(id, newStatus, `Status alterado para ${newStatus}`);
    if (updated) {
      setTickets(getTickets());
      setSelectedTicket(updated);
    }
  };

  const handleAddComment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedTicket || !commentInput.trim()) return;
    const updated = updateTicketStatus(selectedTicket.id, selectedTicket.status, commentInput.trim());
    if (updated) {
      setTickets(getTickets());
      setSelectedTicket(updated);
      setCommentInput("");
    }
  };

  const filteredTickets = tickets.filter((t) => {
    const matchesSearch =
      t.title.toLowerCase().includes(search.toLowerCase()) ||
      t.id.toLowerCase().includes(search.toLowerCase()) ||
      t.requesterName.toLowerCase().includes(search.toLowerCase());
    const matchesStatus = statusFilter === "Todos" || t.status === statusFilter;
    const matchesCategory = categoryFilter === "Todas" || t.category === categoryFilter;
    return matchesSearch && matchesStatus && matchesCategory;
  });

  const getPriorityBadge = (p: Ticket["priority"]) => {
    switch (p) {
      case "Crítica":
        return <span className="px-2 py-0.5 rounded text-[11px] font-medium bg-red-500/20 text-red-400 border border-red-500/30 flex items-center gap-1"><ShieldAlert className="h-3 w-3" /> Crítica</span>;
      case "Alta":
        return <span className="px-2 py-0.5 rounded text-[11px] font-medium bg-amber-500/20 text-amber-400 border border-amber-500/30 flex items-center gap-1"><AlertTriangle className="h-3 w-3" /> Alta</span>;
      case "Média":
        return <span className="px-2 py-0.5 rounded text-[11px] font-medium bg-blue-500/20 text-blue-400 border border-blue-500/30">Média</span>;
      default:
        return <span className="px-2 py-0.5 rounded text-[11px] font-medium bg-zinc-500/20 text-zinc-400 border border-zinc-500/30">Baixa</span>;
    }
  };

  const getStatusBadge = (s: Ticket["status"]) => {
    switch (s) {
      case "Aberto":
        return <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-amber-500/15 text-amber-400 border border-amber-500/30 flex items-center gap-1"><Clock className="h-3 w-3" /> Aberto</span>;
      case "Em Atendimento":
        return <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-sky-500/15 text-sky-400 border border-sky-500/30 flex items-center gap-1"><LifeBuoy className="h-3 w-3" /> Em Atendimento</span>;
      case "Concluído":
        return <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 flex items-center gap-1"><CheckCircle2 className="h-3 w-3" /> Concluído</span>;
      default:
        return <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-zinc-500/15 text-zinc-400 border border-zinc-500/30">Cancelado</span>;
    }
  };

  const getCategoryIcon = (c: Ticket["category"]) => {
    switch (c) {
      case "Hardware": return <Monitor className="h-4 w-4 text-primary" />;
      case "Acessos": return <Key className="h-4 w-4 text-amber-400" />;
      case "Rede": return <Wifi className="h-4 w-4 text-sky-400" />;
      default: return <HelpCircle className="h-4 w-4 text-emerald-400" />;
    }
  };

  return (
    <AppShell title="Chamados TI" breadcrumb={["Planning", "Suporte", "Chamados TI"]}>
      <div className="space-y-6">
        {/* Header Banner */}
        <div className="glass rounded-2xl p-6 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 border border-border/60">
          <div className="flex items-center gap-4">
            <div className="h-12 w-12 rounded-xl bg-primary/15 border border-primary/30 grid place-items-center shrink-0">
              <LifeBuoy className="h-6 w-6 text-primary" />
            </div>
            <div>
              <h2 className="text-xl font-semibold tracking-tight">Central de Atendimento ao Colaborador — TI</h2>
              <p className="text-sm text-muted-foreground mt-0.5">
                Crie e acompanhe chamados técnicos para a equipe de tecnologia da informação.
              </p>
            </div>
          </div>
          <Button
            onClick={() => setIsModalOpen(true)}
            className="bg-primary text-primary-foreground hover:opacity-90 glow-emerald flex items-center gap-2"
          >
            <PlusCircle className="h-4 w-4" /> Novo Chamado
          </Button>
        </div>

        {/* Filters */}
        <div className="flex flex-col md:flex-row gap-3 items-stretch md:items-center justify-between">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Buscar por ID, título ou solicitante..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-9 bg-card/60"
            />
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <div className="flex items-center gap-1 text-xs text-muted-foreground mr-1">
              <Filter className="h-3.5 w-3.5" /> Status:
            </div>
            {["Todos", "Aberto", "Em Atendimento", "Concluído"].map((st) => (
              <button
                key={st}
                onClick={() => setStatusFilter(st)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                  statusFilter === st
                    ? "bg-primary/20 text-primary border border-primary/30"
                    : "bg-card/40 text-muted-foreground hover:bg-card/70 border border-border/40"
                }`}
              >
                {st}
              </button>
            ))}
          </div>
        </div>

        {/* Main Grid: List + Detail */}
        <div className="grid lg:grid-cols-[1fr_420px] gap-6">
          {/* Ticket List */}
          <div className="space-y-3">
            {filteredTickets.length === 0 ? (
              <div className="glass rounded-xl p-12 text-center text-muted-foreground">
                <LifeBuoy className="h-10 w-10 mx-auto mb-3 opacity-40 text-primary" />
                <p className="font-medium text-foreground">Nenhum chamado encontrado</p>
                <p className="text-xs mt-1">Tente ajustar os filtros ou crie um novo chamado.</p>
              </div>
            ) : (
              filteredTickets.map((t) => (
                <div
                  key={t.id}
                  onClick={() => setSelectedTicket(t)}
                  className={`glass rounded-xl p-4 transition-all cursor-pointer border ${
                    selectedTicket?.id === t.id
                      ? "border-primary/50 bg-primary/5 shadow-[0_0_20px_rgba(16,185,129,0.1)]"
                      : "border-border/60 hover:border-primary/30 bg-card/40"
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-start gap-3">
                      <div className="h-9 w-9 rounded-lg bg-card border border-border/60 grid place-items-center shrink-0 mt-0.5">
                        {getCategoryIcon(t.category)}
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-xs text-primary font-semibold">{t.id}</span>
                          <span className="text-xs text-muted-foreground">• {t.category}</span>
                          {getPriorityBadge(t.priority)}
                        </div>
                        <h3 className="text-sm font-semibold text-foreground mt-1 leading-snug">{t.title}</h3>
                        <div className="flex items-center gap-4 text-xs text-muted-foreground mt-2">
                          <span className="flex items-center gap-1"><User className="h-3 w-3" /> {t.requesterName}</span>
                          <span className="flex items-center gap-1"><Clock className="h-3 w-3" /> {t.createdAt}</span>
                          {t.comments && t.comments.length > 0 && (
                            <span className="flex items-center gap-1 text-primary"><MessageSquare className="h-3 w-3" /> {t.comments.length}</span>
                          )}
                        </div>
                      </div>
                    </div>
                    <div>{getStatusBadge(t.status)}</div>
                  </div>
                </div>
              ))
            )}
          </div>

          {/* Ticket Detail Panel */}
          {selectedTicket ? (
            <div className="glass rounded-xl p-5 border border-border/60 flex flex-col h-fit space-y-4">
              <div className="flex items-center justify-between border-b border-border/60 pb-3">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs text-primary font-bold">{selectedTicket.id}</span>
                    {getStatusBadge(selectedTicket.status)}
                  </div>
                  <h3 className="text-base font-semibold mt-1">{selectedTicket.title}</h3>
                </div>
              </div>

              <div className="space-y-2 text-xs">
                <div className="grid grid-cols-2 gap-2 p-3 rounded-lg bg-card/60 border border-border/40">
                  <div>
                    <span className="text-muted-foreground block">Solicitante:</span>
                    <span className="font-medium text-foreground">{selectedTicket.requesterName}</span>
                  </div>
                  <div>
                    <span className="text-muted-foreground block">E-mail:</span>
                    <span className="font-medium text-foreground">{selectedTicket.requesterEmail}</span>
                  </div>
                  <div>
                    <span className="text-muted-foreground block">Categoria:</span>
                    <span className="font-medium text-foreground">{selectedTicket.category}</span>
                  </div>
                  <div>
                    <span className="text-muted-foreground block">Prioridade:</span>
                    <span>{selectedTicket.priority}</span>
                  </div>
                </div>

                <div>
                  <span className="text-muted-foreground text-xs block mb-1">Descrição do Problema:</span>
                  <p className="p-3 rounded-lg bg-background/50 border border-border/40 text-foreground text-xs leading-relaxed whitespace-pre-wrap">
                    {selectedTicket.description}
                  </p>
                </div>
              </div>

              {/* Status Action Buttons for IT */}
              <div className="pt-2 border-t border-border/60">
                <span className="text-[11px] uppercase tracking-wider text-muted-foreground block mb-2 font-semibold">Atualizar Status (TI):</span>
                <div className="flex flex-wrap gap-1.5">
                  {(["Aberto", "Em Atendimento", "Concluído", "Cancelado"] as Ticket["status"][]).map((st) => (
                    <button
                      key={st}
                      onClick={() => handleStatusChange(selectedTicket.id, st)}
                      className={`px-2.5 py-1 rounded text-xs transition-colors ${
                        selectedTicket.status === st
                          ? "bg-primary text-primary-foreground font-semibold"
                          : "bg-card hover:bg-card/80 border border-border/60 text-muted-foreground"
                      }`}
                    >
                      {st}
                    </button>
                  ))}
                </div>
              </div>

              {/* Comments Thread */}
              <div className="pt-2 border-t border-border/60 space-y-3">
                <span className="text-xs font-semibold flex items-center gap-1.5">
                  <MessageSquare className="h-3.5 w-3.5 text-primary" /> Histórico de Respostas
                </span>

                <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
                  {(!selectedTicket.comments || selectedTicket.comments.length === 0) ? (
                    <p className="text-xs text-muted-foreground italic">Nenhuma resposta registrada ainda.</p>
                  ) : (
                    selectedTicket.comments.map((c) => (
                      <div key={c.id} className="p-2.5 rounded-lg bg-card/60 border border-border/40 text-xs space-y-1">
                        <div className="flex items-center justify-between text-[11px]">
                          <span className="font-semibold text-primary">{c.author}</span>
                          <span className="text-muted-foreground">{c.date}</span>
                        </div>
                        <p className="text-foreground">{c.text}</p>
                      </div>
                    ))
                  )}
                </div>

                <form onSubmit={handleAddComment} className="flex items-center gap-2 pt-2">
                  <Input
                    placeholder="Adicionar resposta ou atualização..."
                    value={commentInput}
                    onChange={(e) => setCommentInput(e.target.value)}
                    className="text-xs bg-card/60 h-9"
                  />
                  <Button type="submit" size="sm" className="bg-primary text-primary-foreground h-9 px-3">
                    Enviar
                  </Button>
                </form>
              </div>
            </div>
          ) : (
            <div className="glass rounded-xl p-8 text-center text-muted-foreground flex flex-col items-center justify-center h-full min-h-[300px]">
              <LifeBuoy className="h-10 w-10 text-primary/40 mb-2" />
              <p className="text-sm font-medium text-foreground">Selecione um chamado</p>
              <p className="text-xs mt-1">Clique em qualquer chamado da lista para ver detalhes e responder.</p>
            </div>
          )}
        </div>

        {/* Modal: New Ticket */}
        {isModalOpen && (
          <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="glass rounded-2xl max-w-lg w-full p-6 border border-border/80 space-y-4 animate-in fade-in zoom-in-95">
              <div className="flex items-center justify-between border-b border-border/60 pb-3">
                <div className="flex items-center gap-2">
                  <PlusCircle className="h-5 w-5 text-primary" />
                  <h3 className="text-lg font-semibold">Novo Chamado de TI</h3>
                </div>
                <button
                  onClick={() => setIsModalOpen(false)}
                  className="text-muted-foreground hover:text-foreground text-sm"
                >
                  ✕
                </button>
              </div>

              <form onSubmit={handleCreateTicket} className="space-y-4">
                <div className="space-y-1.5">
                  <Label htmlFor="title">Título da Solicitação</Label>
                  <Input
                    id="title"
                    placeholder="Ex: Erro de acesso ao e-Contínuo ou Troca de teclado"
                    value={newTitle}
                    onChange={(e) => setNewTitle(e.target.value)}
                    required
                    className="bg-card/60"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1.5">
                    <Label htmlFor="category">Categoria</Label>
                    <select
                      id="category"
                      value={newCategory}
                      onChange={(e) => setNewCategory(e.target.value as Ticket["category"])}
                      className="w-full h-10 rounded-md border border-input bg-card/60 px-3 text-sm focus:outline-none focus:ring-1 focus:ring-ring"
                    >
                      <option value="Hardware">Hardware (Equipamentos)</option>
                      <option value="Software">Software (Sistemas)</option>
                      <option value="Acessos">Acessos & Senhas</option>
                      <option value="Rede">Rede & Internet</option>
                      <option value="Outros">Outros</option>
                    </select>
                  </div>

                  <div className="space-y-1.5">
                    <Label htmlFor="priority">Prioridade</Label>
                    <select
                      id="priority"
                      value={newPriority}
                      onChange={(e) => setNewPriority(e.target.value as Ticket["priority"])}
                      className="w-full h-10 rounded-md border border-input bg-card/60 px-3 text-sm focus:outline-none focus:ring-1 focus:ring-ring"
                    >
                      <option value="Baixa">Baixa</option>
                      <option value="Média">Média</option>
                      <option value="Alta">Alta</option>
                      <option value="Crítica">Crítica (Impedimento)</option>
                    </select>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="desc">Descrição Detalhada</Label>
                  <Textarea
                    id="desc"
                    placeholder="Descreva o problema com o máximo de detalhes (mensagens de erro, quando ocorreu, etc.)."
                    value={newDescription}
                    onChange={(e) => setNewDescription(e.target.value)}
                    rows={4}
                    required
                    className="bg-card/60"
                  />
                </div>

                <div className="flex items-center justify-end gap-2 pt-3 border-t border-border/60">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setIsModalOpen(false)}
                    className="border-border/60"
                  >
                    Cancelar
                  </Button>
                  <Button type="submit" className="bg-primary text-primary-foreground glow-emerald">
                    Abrir Chamado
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
