import { employees } from "@/data/employees";

export interface BenefitItem {
  id: string;
  name: string;
  category: "Saúde" | "Alimentação" | "Transporte" | "Seguro" | "Qualidade de Vida";
  provider: string;
  monthlyCost: number;
  description: string;
}

export interface EmployeeBenefitAssignment {
  id: string;
  employeeId: number;
  employeeName: string;
  employeeEmail: string;
  benefitId: string;
  benefitName: string;
  category: string;
  monthlyValue: number;
  assignedAt: string;
  status: "Ativo" | "Suspenso" | "Cancelado";
}

export const INITIAL_BENEFITS_CATALOGUE: BenefitItem[] = [
  {
    id: "ben-1",
    name: "Plano de Saúde Bradesco Top Nacional",
    category: "Saúde",
    provider: "Bradesco Saúde",
    monthlyCost: 650,
    description: "Cobertura médica e hospitalar nacional completa sem coparticipação.",
  },
  {
    id: "ben-2",
    name: "Vale Refeição / Alimentação Flash",
    category: "Alimentação",
    provider: "Flash Benefícios",
    monthlyCost: 880,
    description: "Cartão de benefício flexível R$ 40/dia para refeição e supermercado.",
  },
  {
    id: "ben-3",
    name: "Vale Transporte / Passe Livre",
    category: "Transporte",
    provider: "SPTrans / RBR",
    monthlyCost: 320,
    description: "Recarga mensal de bilhete único para deslocamento de trabalho.",
  },
  {
    id: "ben-4",
    name: "Seguro de Vida Icatu",
    category: "Seguro",
    provider: "Icatu Seguros",
    monthlyCost: 45,
    description: "Apólice individual com cobertura para acidentes e invalidez.",
  },
  {
    id: "ben-5",
    name: "Gympass / Wellhub Pass",
    category: "Qualidade de Vida",
    provider: "Wellhub",
    monthlyCost: 120,
    description: "Acesso a academias, personal trainers e apps de saúde mental.",
  },
];

const ASSIGNMENTS_KEY = "planning_db_benefit_assignments";

const INITIAL_ASSIGNMENTS: EmployeeBenefitAssignment[] = [
  {
    id: "asg-1",
    employeeId: 149487,
    employeeName: "Lusanna Melo",
    employeeEmail: "lusanna.melo@planning.com.br",
    benefitId: "ben-1",
    benefitName: "Plano de Saúde Bradesco Top Nacional",
    category: "Saúde",
    monthlyValue: 650,
    assignedAt: "2026-07-24",
    status: "Ativo",
  },
  {
    id: "asg-2",
    employeeId: 149487,
    employeeName: "Lusanna Melo",
    employeeEmail: "lusanna.melo@planning.com.br",
    benefitId: "ben-2",
    benefitName: "Vale Refeição / Alimentação Flash",
    category: "Alimentação",
    monthlyValue: 880,
    assignedAt: "2026-07-24",
    status: "Ativo",
  },
  {
    id: "asg-3",
    employeeId: 217180,
    employeeName: "Lucas Sales",
    employeeEmail: "lucas.sales@planning.com.br",
    benefitId: "ben-3",
    benefitName: "Vale Transporte / Passe Livre",
    category: "Transporte",
    monthlyValue: 320,
    assignedAt: "2026-07-24",
    status: "Ativo",
  },
];

export function getBenefitAssignments(): EmployeeBenefitAssignment[] {
  if (typeof window === "undefined") return INITIAL_ASSIGNMENTS;
  const stored = localStorage.getItem(ASSIGNMENTS_KEY);
  if (!stored) {
    localStorage.setItem(ASSIGNMENTS_KEY, JSON.stringify(INITIAL_ASSIGNMENTS));
    return INITIAL_ASSIGNMENTS;
  }
  try {
    return JSON.parse(stored);
  } catch {
    return INITIAL_ASSIGNMENTS;
  }
}

export function assignBenefitToEmployee(
  employeeEmail: string,
  benefitId: string,
  customValue?: number
): EmployeeBenefitAssignment | null {
  const emp = employees.find((e) => e.email.toLowerCase() === employeeEmail.trim().toLowerCase());
  const benefit = INITIAL_BENEFITS_CATALOGUE.find((b) => b.id === benefitId);
  if (!emp || !benefit) return null;

  const current = getBenefitAssignments();
  const newAssignment: EmployeeBenefitAssignment = {
    id: `asg_${Date.now()}_${Math.floor(Math.random() * 1000)}`,
    employeeId: emp.id,
    employeeName: emp.nome,
    employeeEmail: emp.email,
    benefitId: benefit.id,
    benefitName: benefit.name,
    category: benefit.category,
    monthlyValue: customValue ?? benefit.monthlyCost,
    assignedAt: new Date().toISOString().slice(0, 10),
    status: "Ativo",
  };

  const updated = [newAssignment, ...current];
  if (typeof window !== "undefined") {
    localStorage.setItem(ASSIGNMENTS_KEY, JSON.stringify(updated));
  }
  return newAssignment;
}

export function importBenefitAssignmentsCSV(csvText: string): number {
  const lines = csvText.split(/\r?\n/).filter((l) => l.trim().length > 0);
  let count = 0;

  for (let i = 0; i < lines.length; i++) {
    const cols = lines[i].split(/[,;\t]/).map((c) => c.replace(/^["']|["']$/g, "").trim());
    if (cols.length >= 2) {
      const email = cols[0];
      const benefitNameOrId = cols[1];
      const val = cols[2] ? parseFloat(cols[2]) : undefined;

      const foundBenefit = INITIAL_BENEFITS_CATALOGUE.find(
        (b) => b.id === benefitNameOrId || b.name.toLowerCase().includes(benefitNameOrId.toLowerCase())
      ) || INITIAL_BENEFITS_CATALOGUE[0];

      const res = assignBenefitToEmployee(email, foundBenefit.id, val);
      if (res) count++;
    }
  }
  return count;
}

export function exportBenefitAssignmentsCSV(): string {
  const assignments = getBenefitAssignments();
  const headers = ["ID Vínculo", "ID Colaborador", "Nome Colaborador", "E-mail Colaborador", "Benefício", "Categoria", "Valor Mensal (R$)", "Data Vínculo", "Status"];
  const rows = assignments.map((a) => [
    a.id,
    a.employeeId,
    `"${a.employeeName}"`,
    a.employeeEmail,
    `"${a.benefitName}"`,
    a.category,
    a.monthlyValue.toFixed(2),
    a.assignedAt,
    a.status,
  ]);

  return [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");
}
