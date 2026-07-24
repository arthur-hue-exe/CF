export interface ExportaImportaChecklist {
  id: string;
  solId: string;
  systemName: string;
  companyName: string;
  step1ConfirmedAt?: string;
  step1ConfirmedBy?: string;
  step2ConfirmedAt?: string;
  step2ConfirmedBy?: string;
  step3ConfirmedAt?: string; // Anchor for 20 calendar days rule
  step3ConfirmedBy?: string;
  deadline20Days: string;
  isBreached: boolean;
  status: "Pendente" | "Em Progresso" | "Concluído";
}

export interface SLABreachRecord {
  id: string;
  ticketId: string;
  ticketTitle: string;
  category: string;
  slaDeadline: string;
  breachedAt: string;
  delayHours: number;
  type: "atendimento" | "resolucao";
}

const CHECKLIST_KEY = "planning_db_sla_checklist";

const INITIAL_CHECKLISTS: ExportaImportaChecklist[] = [
  {
    id: "chk-101",
    solId: "SOL-88219",
    systemName: "Acessórias Principal",
    companyName: "Contabilidade Express Ltda",
    step1ConfirmedAt: "2026-07-20 10:00",
    step1ConfirmedBy: "Victor Menezes",
    step2ConfirmedAt: "2026-07-21 14:30",
    step2ConfirmedBy: "João Porfirio",
    step3ConfirmedAt: "2026-07-22 09:00",
    step3ConfirmedBy: "Arthur Alves",
    deadline20Days: "2026-08-11 23:59",
    isBreached: false,
    status: "Em Progresso",
  },
  {
    id: "chk-102",
    solId: "SOL-88305",
    systemName: "Acessórias Secundário",
    companyName: "Grupo Planning Assessoria",
    step1ConfirmedAt: "2026-07-23 11:15",
    step1ConfirmedBy: "Lusanna Melo",
    deadline20Days: "2026-08-12 23:59",
    isBreached: false,
    status: "Pendente",
  },
];

const INITIAL_BREACHES: SLABreachRecord[] = [
  {
    id: "brk-1",
    ticketId: "CH-1002",
    ticketTitle: "Reset de senha do sistema e-Contínuo",
    category: "Acessos",
    slaDeadline: "2026-07-24 12:00",
    breachedAt: "2026-07-24 12:05",
    delayHours: 0.1,
    type: "atendimento",
  },
];

export function getExportaImportaChecklists(): ExportaImportaChecklist[] {
  if (typeof window === "undefined") return INITIAL_CHECKLISTS;
  const stored = localStorage.getItem(CHECKLIST_KEY);
  if (!stored) {
    localStorage.setItem(CHECKLIST_KEY, JSON.stringify(INITIAL_CHECKLISTS));
    return INITIAL_CHECKLISTS;
  }
  try {
    return JSON.parse(stored);
  } catch {
    return INITIAL_CHECKLISTS;
  }
}

export function advanceChecklistStep(
  id: string,
  step: 1 | 2 | 3,
  user: string
): ExportaImportaChecklist | null {
  const list = getExportaImportaChecklists();
  const idx = list.findIndex((c) => c.id === id);
  if (idx === -1) return null;

  const now = new Date().toISOString().replace("T", " ").slice(0, 16);
  const item = { ...list[idx] };

  if (step === 1) {
    item.step1ConfirmedAt = now;
    item.step1ConfirmedBy = user;
    item.status = "Em Progresso";
  } else if (step === 2) {
    item.step2ConfirmedAt = now;
    item.step2ConfirmedBy = user;
  } else if (step === 3) {
    item.step3ConfirmedAt = now;
    item.step3ConfirmedBy = user;
    item.status = "Concluído";
    // Anchor 20 calendar days deadline
    const anchor = new Date();
    anchor.setDate(anchor.getDate() + 20);
    item.deadline20Days = anchor.toISOString().replace("T", " ").slice(0, 16);
  }

  list[idx] = item;
  if (typeof window !== "undefined") {
    localStorage.setItem(CHECKLIST_KEY, JSON.stringify(list));
  }
  return item;
}

export function getSLABreachRecords(): SLABreachRecord[] {
  return INITIAL_BREACHES;
}
