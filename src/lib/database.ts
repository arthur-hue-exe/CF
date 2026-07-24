export interface Ticket {
  id: string;
  title: string;
  category: "Hardware" | "Software" | "Rede" | "Acessos" | "Outros";
  priority: "Baixa" | "Média" | "Alta" | "Crítica";
  status: "Aberto" | "Em Atendimento" | "Concluído" | "Cancelado";
  description: string;
  requesterName: string;
  requesterEmail: string;
  createdAt: string;
  updatedAt: string;
  comments?: { id: string; author: string; text: string; date: string }[];
}

export interface Company {
  id: string;
  cnpj: string;
  razaoSocial: string;
  nomeFantasia: string;
  status: "Ativa" | "Inativa" | "Pendente";
  regimeTributario: "Simples Nacional" | "Lucro Presumido" | "Lucro Real" | "MEI";
  email: string;
  telefone: string;
  responsavel: string;
  importedAt: string;
}

const TICKETS_KEY = "planning_db_tickets";
const COMPANIES_KEY = "planning_db_companies";

const INITIAL_TICKETS: Ticket[] = [
  {
    id: "CH-1001",
    title: "Solicitação de novo monitor para a equipe fiscal",
    category: "Hardware",
    priority: "Média",
    status: "Em Atendimento",
    description: "Necessidade de monitor adicional de 24 polegadas para análise simultânea de SPED e planilhas.",
    requesterName: "Lusanna Melo",
    requesterEmail: "lusanna.melo@planning.com.br",
    createdAt: "2026-07-24 09:15",
    updatedAt: "2026-07-24 10:30",
    comments: [
      { id: "c1", author: "Equipe TI", text: "Solicitação aprovada. Equipamento em preparação na bancada.", date: "2026-07-24 10:30" }
    ]
  },
  {
    id: "CH-1002",
    title: "Reset de senha do sistema e-Contínuo",
    category: "Acessos",
    priority: "Alta",
    status: "Aberto",
    description: "Usuário sem acesso ao módulo contábil após tentativa incorreta de senha.",
    requesterName: "Lucas Sales",
    requesterEmail: "lucas.sales@planning.com.br",
    createdAt: "2026-07-24 11:00",
    updatedAt: "2026-07-24 11:00",
    comments: []
  },
  {
    id: "CH-1003",
    title: "Lente da webcam com falha nas reuniões",
    category: "Hardware",
    priority: "Baixa",
    status: "Concluído",
    description: "Substituição do cabo USB de conexão da câmera de reunião.",
    requesterName: "Janaina Castro",
    requesterEmail: "janaina.castro@planning.com.br",
    createdAt: "2026-07-23 14:20",
    updatedAt: "2026-07-23 16:45",
    comments: [
      { id: "c2", author: "Equipe TI", text: "Cabo substituído com sucesso. Testado no Google Meet.", date: "2026-07-23 16:45" }
    ]
  }
];

const INITIAL_COMPANIES: Company[] = [
  {
    id: "EMP-101",
    cnpj: "12.345.678/0001-90",
    razaoSocial: "Planning Consultoria e Assessoria Ltda",
    nomeFantasia: "Planning RH & Contábil",
    status: "Ativa",
    regimeTributario: "Lucro Presumido",
    email: "contato@planning.com.br",
    telefone: "(11) 3456-7890",
    responsavel: "Arthur Alves",
    importedAt: "2026-07-24 08:00"
  },
  {
    id: "EMP-102",
    cnpj: "98.765.432/0001-10",
    razaoSocial: "Acessórias Soluções Tecnológicas S.A.",
    nomeFantasia: "Acessórias Sistemas",
    status: "Ativa",
    regimeTributario: "Lucro Real",
    email: "suporte@acessorias.com",
    telefone: "(11) 4003-8899",
    responsavel: "DTX Sistemas",
    importedAt: "2026-07-24 08:00"
  }
];

export function getTickets(): Ticket[] {
  if (typeof window === "undefined") return INITIAL_TICKETS;
  const stored = localStorage.getItem(TICKETS_KEY);
  if (!stored) {
    localStorage.setItem(TICKETS_KEY, JSON.stringify(INITIAL_TICKETS));
    return INITIAL_TICKETS;
  }
  try {
    return JSON.parse(stored);
  } catch {
    return INITIAL_TICKETS;
  }
}

export function saveTicket(ticket: Omit<Ticket, "id" | "createdAt" | "updatedAt">): Ticket {
  const tickets = getTickets();
  const newTicket: Ticket = {
    ...ticket,
    id: `CH-${1001 + tickets.length}`,
    createdAt: new Date().toISOString().replace("T", " ").slice(0, 16),
    updatedAt: new Date().toISOString().replace("T", " ").slice(0, 16),
    comments: [],
  };
  const updated = [newTicket, ...tickets];
  if (typeof window !== "undefined") {
    localStorage.setItem(TICKETS_KEY, JSON.stringify(updated));
  }
  return newTicket;
}

export function updateTicketStatus(id: string, status: Ticket["status"], commentText?: string): Ticket | null {
  const tickets = getTickets();
  const idx = tickets.findIndex((t) => t.id === id);
  if (idx === -1) return null;

  const current = tickets[idx];
  const comments = [...(current.comments || [])];
  if (commentText) {
    comments.push({
      id: `c_${Date.now()}`,
      author: "Equipe TI",
      text: commentText,
      date: new Date().toISOString().replace("T", " ").slice(0, 16),
    });
  }

  const updatedTicket: Ticket = {
    ...current,
    status,
    updatedAt: new Date().toISOString().replace("T", " ").slice(0, 16),
    comments,
  };

  tickets[idx] = updatedTicket;
  if (typeof window !== "undefined") {
    localStorage.setItem(TICKETS_KEY, JSON.stringify(tickets));
  }
  return updatedTicket;
}

export function getCompanies(): Company[] {
  if (typeof window === "undefined") return INITIAL_COMPANIES;
  const stored = localStorage.getItem(COMPANIES_KEY);
  if (!stored) {
    localStorage.setItem(COMPANIES_KEY, JSON.stringify(INITIAL_COMPANIES));
    return INITIAL_COMPANIES;
  }
  try {
    return JSON.parse(stored);
  } catch {
    return INITIAL_COMPANIES;
  }
}

export function saveCompaniesBatch(newCompanies: Omit<Company, "id" | "importedAt">[]): Company[] {
  const existing = getCompanies();
  const formatted: Company[] = newCompanies.map((c, i) => ({
    ...c,
    id: `EMP-${200 + existing.length + i}`,
    importedAt: new Date().toISOString().replace("T", " ").slice(0, 16),
  }));

  const merged = [...formatted, ...existing];
  if (typeof window !== "undefined") {
    localStorage.setItem(COMPANIES_KEY, JSON.stringify(merged));
  }
  return merged;
}
