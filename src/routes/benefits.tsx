import { createFileRoute } from "@tanstack/react-router";
import { AppShell } from "@/components/app-shell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  HeartHandshake, Plus, Download, Upload, Search, Filter, CheckCircle2,
  Users, DollarSign, Shield, CreditCard, Activity, Building, FileSpreadsheet
} from "lucide-react";
import { useState, useEffect, useRef } from "react";
import {
  getBenefitAssignments, assignBenefitToEmployee, importBenefitAssignmentsCSV,
  exportBenefitAssignmentsCSV, INITIAL_BENEFITS_CATALOGUE, EmployeeBenefitAssignment
} from "@/lib/benefits-db";
import { employees } from "@/data/employees";

export const Route = createFileRoute("/benefits")({
  head: () => ({
    meta: [
      { title: "Gestão de Benefícios — Planning RH" },
      { name: "description", content: "Vínculo de benefícios aos colaboradores, importação e exportação de planilhas." },
    ],
  }),
  component: BenefitsPage,
});

function BenefitsPage() {
  const [assignments, setAssignments] = useState<EmployeeBenefitAssignment[]>([]);
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("Todas");
  const [isAssignModalOpen, setIsAssignModalOpen] = useState(false);
  const [selectedEmployeeEmail, setSelectedEmployeeEmail] = useState("");
  const [selectedBenefitId, setSelectedBenefitId] = useState(INITIAL_BENEFITS_CATALOGUE[0].id);
  const [customValue, setCustomValue] = useState("");
  const [feedbackMsg, setFeedbackMsg] = useState("");
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setAssignments(getBenefitAssignments());
  }, []);

  const handleAssign = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedEmployeeEmail) return;

    const val = customValue ? parseFloat(customValue) : undefined;
    const res = assignBenefitToEmployee(selectedEmployeeEmail, selectedBenefitId, val);
    if (res) {
      setAssignments(getBenefitAssignments());
      setFeedbackMsg(`Benefício "${res.benefitName}" vinculado a ${res.employeeName} com sucesso!`);
      setIsAssignModalOpen(false);
      setSelectedEmployeeEmail("");
      setCustomValue("");
    }
  };

  const handleExportCSV = () => {
    const csvContent = exportBenefitAssignmentsCSV();
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", `Relatorio_Beneficios_Planning_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleImportCSV = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (evt) => {
      const text = evt.target?.result as string;
      if (text) {
        const imported = importBenefitAssignmentsCSV(text);
        setAssignments(getBenefitAssignments());
        setFeedbackMsg(`Planilha processada! ${imported} vínculo(s) de benefícios importado(s) com sucesso.`);
      }
    };
    reader.readAsText(file);
  };

  const filteredAssignments = assignments.filter((a) => {
    const matchesSearch =
      a.employeeName.toLowerCase().includes(search.toLowerCase()) ||
      a.employeeEmail.toLowerCase().includes(search.toLowerCase()) ||
      a.benefitName.toLowerCase().includes(search.toLowerCase());
    const matchesCategory = categoryFilter === "Todas" || a.category === categoryFilter;
    return matchesSearch && matchesCategory;
  });

  const totalMonthlyInvestment = assignments.reduce((acc, curr) => acc + curr.monthlyValue, 0);

  return (
    <AppShell title="Gestão de Benefícios" breadcrumb={["Planning", "Gestão", "Benefícios"]}>
      <div className="space-y-6">
        {/* Banner Section */}
        <div className="glass rounded-2xl p-6 border border-border/60 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
          <div className="flex items-center gap-4">
            <div className="h-12 w-12 rounded-xl bg-primary/15 border border-primary/30 grid place-items-center shrink-0">
              <HeartHandshake className="h-6 w-6 text-primary" />
            </div>
            <div>
              <h2 className="text-xl font-semibold tracking-tight">Módulo Integrado de Benefícios aos Colaboradores</h2>
              <p className="text-sm text-muted-foreground mt-0.5">
                Vincule planos de saúde, vales e seguros aos {employees.length} colaboradores da base com suporte a planilhas Excel.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 w-full lg:w-auto">
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleImportCSV}
              accept=".csv, .xlsx, .xls"
              className="hidden"
            />
            <Button
              variant="outline"
              onClick={() => fileInputRef.current?.click()}
              className="border-border/60 flex items-center gap-1.5 text-xs"
            >
              <Upload className="h-4 w-4" /> Importar Planilha
            </Button>
            <Button
              variant="outline"
              onClick={handleExportCSV}
              className="border-border/60 flex items-center gap-1.5 text-xs"
            >
              <Download className="h-4 w-4" /> Exportar Relatório Excel
            </Button>
            <Button
              onClick={() => setIsAssignModalOpen(true)}
              className="bg-primary text-primary-foreground hover:opacity-90 glow-emerald flex items-center gap-1.5 text-xs"
            >
              <Plus className="h-4 w-4" /> Vincular Benefício
            </Button>
          </div>
        </div>

        {/* Feedback Banner */}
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

        {/* Catalogue Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-3">
          {INITIAL_BENEFITS_CATALOGUE.map((b) => (
            <div key={b.id} className="glass rounded-xl p-4 border border-border/60 hover:border-primary/40 transition-all flex flex-col justify-between space-y-2">
              <div>
                <span className="text-[10px] uppercase font-bold text-primary tracking-wider px-2 py-0.5 rounded bg-primary/10 border border-primary/20">
                  {b.category}
                </span>
                <h4 className="font-semibold text-xs text-foreground mt-2 leading-snug">{b.name}</h4>
                <p className="text-[11px] text-muted-foreground mt-1 line-clamp-2">{b.description}</p>
              </div>
              <div className="pt-2 border-t border-border/40 flex items-center justify-between text-xs">
                <span className="text-muted-foreground">{b.provider}</span>
                <span className="font-bold text-primary">R$ {b.monthlyCost}</span>
              </div>
            </div>
          ))}
        </div>

        {/* Filters */}
        <div className="flex flex-col md:flex-row gap-3 items-stretch md:items-center justify-between">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Buscar por colaborador, e-mail ou benefício..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-9 bg-card/60"
            />
          </div>
          <div className="flex items-center gap-2 overflow-x-auto pb-1 md:pb-0">
            <div className="flex items-center gap-1 text-xs text-muted-foreground mr-1 whitespace-nowrap">
              <Filter className="h-3.5 w-3.5" /> Categoria:
            </div>
            {["Todas", "Saúde", "Alimentação", "Transporte", "Seguro", "Qualidade de Vida"].map((c) => (
              <button
                key={c}
                onClick={() => setCategoryFilter(c)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap ${
                  categoryFilter === c
                    ? "bg-primary/20 text-primary border border-primary/30"
                    : "bg-card/40 text-muted-foreground hover:bg-card/70 border border-border/40"
                }`}
              >
                {c}
              </button>
            ))}
          </div>
        </div>

        {/* Table of Active Assignments */}
        <div className="glass rounded-xl border border-border/60 overflow-hidden">
          <div className="px-5 py-4 border-b border-border/60 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Users className="h-4 w-4 text-primary" />
              <h3 className="font-semibold text-sm">Benefícios Vinculados ({filteredAssignments.length})</h3>
            </div>
            <div className="text-xs text-muted-foreground">
              Investimento Mensal Total: <strong className="text-primary font-mono">R$ {totalMonthlyInvestment.toFixed(2)}</strong>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-card/70 text-muted-foreground border-b border-border/60 uppercase tracking-wider font-medium">
                <tr>
                  <th className="py-3 px-4">Colaborador</th>
                  <th className="py-3 px-4">Benefício Atribuído</th>
                  <th className="py-3 px-4">Categoria</th>
                  <th className="py-3 px-4 text-right">Valor Mensal (R$)</th>
                  <th className="py-3 px-4 text-center">Data Vínculo</th>
                  <th className="py-3 px-4 text-center">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/40">
                {filteredAssignments.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="py-8 text-center text-muted-foreground">
                      Nenhum benefício vinculado com os filtros selecionados.
                    </td>
                  </tr>
                ) : (
                  filteredAssignments.map((a) => (
                    <tr key={a.id} className="hover:bg-card/40 transition-colors">
                      <td className="py-3.5 px-4">
                        <div className="font-semibold text-foreground">{a.employeeName}</div>
                        <div className="text-[11px] text-muted-foreground">{a.employeeEmail}</div>
                      </td>
                      <td className="py-3.5 px-4 font-medium text-foreground">{a.benefitName}</td>
                      <td className="py-3.5 px-4">
                        <span className="px-2 py-0.5 rounded bg-card border border-border/60 text-[11px]">
                          {a.category}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-right font-mono font-bold text-primary">
                        R$ {a.monthlyValue.toFixed(2)}
                      </td>
                      <td className="py-3.5 px-4 text-center font-mono text-[11px] text-muted-foreground">
                        {a.assignedAt}
                      </td>
                      <td className="py-3.5 px-4 text-center">
                        <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
                          {a.status}
                        </span>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Modal Assign Benefit */}
        {isAssignModalOpen && (
          <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="glass rounded-2xl max-w-lg w-full p-6 border border-border/80 space-y-4 animate-in fade-in zoom-in-95">
              <div className="flex items-center justify-between border-b border-border/60 pb-3">
                <div className="flex items-center gap-2">
                  <HeartHandshake className="h-5 w-5 text-primary" />
                  <h3 className="text-lg font-semibold">Vincular Benefício ao Colaborador</h3>
                </div>
                <button onClick={() => setIsAssignModalOpen(false)} className="text-muted-foreground hover:text-foreground text-sm">
                  ✕
                </button>
              </div>

              <form onSubmit={handleAssign} className="space-y-4">
                <div className="space-y-1.5">
                  <Label htmlFor="emp">Selecione o Colaborador (da base de {employees.length})</Label>
                  <select
                    id="emp"
                    value={selectedEmployeeEmail}
                    onChange={(e) => setSelectedEmployeeEmail(e.target.value)}
                    required
                    className="w-full h-10 rounded-md border border-input bg-card/60 px-3 text-sm focus:outline-none focus:ring-1 focus:ring-ring"
                  >
                    <option value="">-- Escolha um colaborador --</option>
                    {employees.slice(0, 100).map((e) => (
                      <option key={e.id} value={e.email}>
                        {e.nome} ({e.email})
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="ben">Selecione o Benefício</Label>
                  <select
                    id="ben"
                    value={selectedBenefitId}
                    onChange={(e) => setSelectedBenefitId(e.target.value)}
                    className="w-full h-10 rounded-md border border-input bg-card/60 px-3 text-sm focus:outline-none focus:ring-1 focus:ring-ring"
                  >
                    {INITIAL_BENEFITS_CATALOGUE.map((b) => (
                      <option key={b.id} value={b.id}>
                        {b.name} — R$ {b.monthlyCost}/mês
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="val">Valor Customizado (opcional)</Label>
                  <Input
                    id="val"
                    type="number"
                    step="0.01"
                    placeholder="Deixe em branco para o valor padrão do benefício"
                    value={customValue}
                    onChange={(e) => setCustomValue(e.target.value)}
                    className="bg-card/60"
                  />
                </div>

                <div className="flex items-center justify-end gap-2 pt-3 border-t border-border/60">
                  <Button type="button" variant="outline" onClick={() => setIsAssignModalOpen(false)} className="border-border/60">
                    Cancelar
                  </Button>
                  <Button type="submit" className="bg-primary text-primary-foreground glow-emerald">
                    Salvar Vínculo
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
