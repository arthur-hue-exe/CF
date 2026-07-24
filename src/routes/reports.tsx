import { createFileRoute } from "@tanstack/react-router";
import { AppShell } from "@/components/app-shell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  BarChart3, Download, FileSpreadsheet, CheckCircle2, Sliders, Filter, FileText
} from "lucide-react";
import { useState } from "react";
import {
  REPORT_FIELDS_CATALOGUE, getCustomReportTemplates, generateReportCSV,
  CustomReportField
} from "@/lib/reports-db";

export const Route = createFileRoute("/reports")({
  head: () => ({
    meta: [
      { title: "Relatórios Customizados — Planning RH & TI" },
      { name: "description", content: "Construtor visual de relatórios com exportação para Excel e CSV." },
    ],
  }),
  component: ReportsPage,
});

function ReportsPage() {
  const templates = getCustomReportTemplates();
  const [selectedFields, setSelectedFields] = useState<string[]>([
    "emp_nome", "emp_email", "emp_tipo", "tkt_id", "tkt_titulo", "ben_nome"
  ]);
  const [reportTitle, setReportTitle] = useState("Relatório Personalizado RH & TI");
  const [feedbackMsg, setFeedbackMsg] = useState("");

  const toggleField = (fieldId: string) => {
    if (selectedFields.includes(fieldId)) {
      setSelectedFields(selectedFields.filter((id) => id !== fieldId));
    } else {
      setSelectedFields([...selectedFields, fieldId]);
    }
  };

  const handleExport = () => {
    if (selectedFields.length === 0) return;

    const csvData = generateReportCSV(selectedFields);
    const blob = new Blob([csvData], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", `${reportTitle.replace(/[^a-z0-9]/gi, "_")}_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    setFeedbackMsg(`Relatório "${reportTitle}" gerado com sucesso com ${selectedFields.length} colunas selecionadas!`);
  };

  const groupedFields = REPORT_FIELDS_CATALOGUE.reduce((acc, field) => {
    if (!acc[field.group]) acc[field.group] = [];
    acc[field.group].push(field);
    return acc;
  }, {} as Record<string, CustomReportField[]>);

  return (
    <AppShell title="Relatórios Customizados" breadcrumb={["Planning", "Gestão", "Relatórios"]}>
      <div className="space-y-6">
        {/* Banner */}
        <div className="glass rounded-2xl p-6 border border-border/60 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="h-12 w-12 rounded-xl bg-primary/15 border border-primary/30 grid place-items-center shrink-0">
              <BarChart3 className="h-6 w-6 text-primary" />
            </div>
            <div>
              <h2 className="text-xl font-semibold tracking-tight">Construtor de Relatórios Customizados</h2>
              <p className="text-sm text-muted-foreground mt-0.5">
                Selecione campos da base de colaboradores, chamados TI, empresas e benefícios para exportação imediata.
              </p>
            </div>
          </div>
          <Button
            onClick={handleExport}
            disabled={selectedFields.length === 0}
            className="bg-primary text-primary-foreground hover:opacity-90 glow-emerald flex items-center gap-2"
          >
            <Download className="h-4 w-4" /> Exportar Planilha Excel / CSV
          </Button>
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

        {/* Saved Templates Grid */}
        <div className="grid md:grid-cols-2 gap-4">
          {templates.map((tpl) => (
            <div
              key={tpl.id}
              onClick={() => setSelectedFields(tpl.selectedFields)}
              className="glass rounded-xl p-5 border border-border/60 hover:border-primary/40 transition-all cursor-pointer space-y-2"
            >
              <div className="flex items-center justify-between">
                <span className="text-[10px] uppercase font-bold text-primary tracking-wider px-2 py-0.5 rounded bg-primary/10 border border-primary/20">
                  Modelo Salvo
                </span>
                <span className="text-xs text-muted-foreground">{tpl.createdAt}</span>
              </div>
              <h4 className="font-semibold text-sm text-foreground">{tpl.title}</h4>
              <p className="text-xs text-muted-foreground">{tpl.description}</p>
            </div>
          ))}
        </div>

        {/* Field Selection Builder */}
        <div className="glass rounded-xl p-6 border border-border/60 space-y-6">
          <div className="space-y-1.5 max-w-md">
            <Label htmlFor="repTitle">Título do Relatório</Label>
            <Input
              id="repTitle"
              value={reportTitle}
              onChange={(e) => setReportTitle(e.target.value)}
              className="bg-card/60"
            />
          </div>

          <div className="space-y-4 border-t border-border/60 pt-4">
            <h3 className="font-semibold text-sm text-foreground flex items-center gap-2">
              <Sliders className="h-4 w-4 text-primary" /> Selecione os Campos para Incluir ({selectedFields.length} selecionados)
            </h3>

            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {Object.entries(groupedFields).map(([groupName, fields]) => (
                <div key={groupName} className="p-4 rounded-xl bg-card/40 border border-border/40 space-y-3">
                  <span className="text-xs font-bold text-primary uppercase tracking-wider block">
                    {groupName}
                  </span>
                  <div className="space-y-2">
                    {fields.map((f) => {
                      const isSelected = selectedFields.includes(f.id);
                      return (
                        <label
                          key={f.id}
                          onClick={() => toggleField(f.id)}
                          className={`flex items-center justify-between p-2.5 rounded-lg border text-xs cursor-pointer transition-all ${
                            isSelected
                              ? "bg-primary/20 text-foreground border-primary/40 font-semibold"
                              : "bg-background/40 text-muted-foreground hover:bg-card/60 border-border/40"
                          }`}
                        >
                          <span>{f.label}</span>
                          <input
                            type="checkbox"
                            checked={isSelected}
                            onChange={() => {}}
                            className="accent-primary h-4 w-4"
                          />
                        </label>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </AppShell>
  );
}
