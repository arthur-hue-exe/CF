import { employees } from "@/data/employees";
import { getTickets, getCompanies } from "@/lib/database";
import { getBenefitAssignments } from "@/lib/benefits-db";

export interface CustomReportField {
  id: string;
  label: string;
  group: "Colaboradores" | "Chamados TI" | "Empresas" | "Benefícios" | "API Acessórias";
}

export interface CustomReportTemplate {
  id: string;
  title: string;
  description: string;
  selectedFields: string[];
  createdAt: string;
}

export const REPORT_FIELDS_CATALOGUE: CustomReportField[] = [
  { id: "emp_id", label: "ID Colaborador", group: "Colaboradores" },
  { id: "emp_nome", label: "Nome Colaborador", group: "Colaboradores" },
  { id: "emp_email", label: "E-mail Empresarial", group: "Colaboradores" },
  { id: "emp_tipo", label: "Cargo / Função", group: "Colaboradores" },
  { id: "tkt_id", label: "ID Chamado TI", group: "Chamados TI" },
  { id: "tkt_titulo", label: "Título do Chamado", group: "Chamados TI" },
  { id: "tkt_status", label: "Status Chamado", group: "Chamados TI" },
  { id: "tkt_prioridade", label: "Prioridade Chamado", group: "Chamados TI" },
  { id: "cmp_cnpj", label: "CNPJ Empresa", group: "Empresas" },
  { id: "cmp_razao", label: "Razão Social", group: "Empresas" },
  { id: "cmp_regime", label: "Regime Tributário", group: "Empresas" },
  { id: "ben_nome", label: "Benefício Atribuído", group: "Benefícios" },
  { id: "ben_valor", label: "Valor Mensal (R$)", group: "Benefícios" },
];

const INITIAL_TEMPLATES: CustomReportTemplate[] = [
  {
    id: "rep-1",
    title: "Relatório de Colaboradores & Benefícios Ativos",
    description: "Visão consolidada de cargos, e-mails e custos de benefícios.",
    selectedFields: ["emp_nome", "emp_email", "emp_tipo", "ben_nome", "ben_valor"],
    createdAt: "2026-07-24 09:00",
  },
  {
    id: "rep-2",
    title: "Balanço Mensal de Chamados & Empresas",
    description: "SLA, chamados TI em andamento e empresas importadas.",
    selectedFields: ["tkt_id", "tkt_titulo", "tkt_status", "cmp_cnpj", "cmp_razao"],
    createdAt: "2026-07-24 10:30",
  },
];

export function getCustomReportTemplates(): CustomReportTemplate[] {
  return INITIAL_TEMPLATES;
}

export function generateReportCSV(selectedFieldIds: string[]): string {
  const fields = REPORT_FIELDS_CATALOGUE.filter((f) => selectedFieldIds.includes(f.id));
  const headers = fields.map((f) => `"${f.label}"`);

  const sampleTickets = getTickets();
  const sampleCompanies = getCompanies();
  const sampleBenefits = getBenefitAssignments();

  const maxRows = Math.min(20, employees.length);
  const rows: string[][] = [];

  for (let i = 0; i < maxRows; i++) {
    const emp = employees[i];
    const tkt = sampleTickets[i % sampleTickets.length];
    const cmp = sampleCompanies[i % sampleCompanies.length];
    const ben = sampleBenefits[i % sampleBenefits.length];

    const row: string[] = [];
    fields.forEach((f) => {
      switch (f.id) {
        case "emp_id": row.push(`"${emp.id}"`); break;
        case "emp_nome": row.push(`"${emp.nome}"`); break;
        case "emp_email": row.push(`"${emp.email}"`); break;
        case "emp_tipo": row.push(`"${emp.tipo}"`); break;
        case "tkt_id": row.push(`"${tkt?.id || "N/A"}"`); break;
        case "tkt_titulo": row.push(`"${tkt?.title || "N/A"}"`); break;
        case "tkt_status": row.push(`"${tkt?.status || "N/A"}"`); break;
        case "tkt_prioridade": row.push(`"${tkt?.priority || "N/A"}"`); break;
        case "cmp_cnpj": row.push(`"${cmp?.cnpj || "N/A"}"`); break;
        case "cmp_razao": row.push(`"${cmp?.razaoSocial || "N/A"}"`); break;
        case "cmp_regime": row.push(`"${cmp?.regimeTributario || "N/A"}"`); break;
        case "ben_nome": row.push(`"${ben?.benefitName || "N/A"}"`); break;
        case "ben_valor": row.push(`"${ben ? ben.monthlyValue.toFixed(2) : "0.00"}"`); break;
        default: row.push('""');
      }
    });
    rows.push(row);
  }

  return [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");
}
