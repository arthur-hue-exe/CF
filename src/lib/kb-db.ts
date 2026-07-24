export interface KBCategory {
  id: string;
  name: string;
  description: string;
  icon: string;
  scope: "interno" | "publico";
  color: string;
}

export interface KBArticle {
  id: string;
  title: string;
  content: string;
  categoryId: string;
  categoryName: string;
  scope: "interno" | "publico";
  tags: string[];
  type: "artigo" | "template" | "procedimento";
  authorName: string;
  createdAt: string;
  updatedAt: string;
  views: number;
}

const KB_ARTICLES_KEY = "planning_db_kb_articles";

export const KB_CATEGORIES: KBCategory[] = [
  {
    id: "kb-cat-sys",
    name: "Sistemas & Acessos",
    description: "Instruções de login, liberação de perfis e e-Contínuo.",
    icon: "Key",
    scope: "publico",
    color: "#10b981",
  },
  {
    id: "kb-cat-acessorias",
    name: "Integração API Acessórias",
    description: "Manual de chaves de API, polling ao vivo e sincronização.",
    icon: "Activity",
    scope: "interno",
    color: "#38bdf8",
  },
  {
    id: "kb-cat-infra",
    name: "Redes & Impressoras",
    description: "Configuração de VPN, impressoras de rede e roteadores.",
    icon: "Wifi",
    scope: "publico",
    color: "#818cf8",
  },
  {
    id: "kb-cat-rh",
    name: "Procedimentos de RH & Benefícios",
    description: "Manual de admissão, desligamento e importação de planilhas.",
    icon: "Users",
    scope: "publico",
    color: "#f59e0b",
  },
];

const INITIAL_KB_ARTICLES: KBArticle[] = [
  {
    id: "kb-art-1",
    title: "Como Acessar o Sistema Unificado Planning RH & TI",
    content: `### Instruções de Acesso Unificado

1. Todos os **922 colaboradores** cadastrados no banco de dados podem acessar o sistema utilizando seu e-mail empresarial (ex: \`lusanna.melo@planning.com.br\`).
2. A **senha padrão de acesso** é:
   \`\`\`
   planning@ti
   \`\`\`
3. Em caso de bloqueio de acesso ou necessidade de redefinição, abra um chamado na central de **Chamados TI**.`,
    categoryId: "kb-cat-sys",
    categoryName: "Sistemas & Acessos",
    scope: "publico",
    tags: ["Login", "Senha", "Acesso", "922 Usuários"],
    type: "artigo",
    authorName: "Equipe de TI Planning",
    createdAt: "2026-07-24 08:30",
    updatedAt: "2026-07-24 08:30",
    views: 142,
  },
  {
    id: "kb-art-2",
    title: "Procedimento de Sincronização em Tempo Real — API Acessórias",
    content: `### Telemetria e Chaves de API Acessórias

O sistema consome o endpoint continuo \`https://app.acessorias.com/sysmain.php?m=189&api\` utilizando o token de integração \`2439839c7869da76e78fc5a3b6b6ea51\`.

- O poller executa requisições de fundo a cada 5 segundos.
- Os chamados finalizados são mantidos em cache com identificação automática do solicitante.`,
    categoryId: "kb-cat-acessorias",
    categoryName: "Integração API Acessórias",
    scope: "interno",
    tags: ["API Acessórias", "Token", "SLA", "Poller"],
    type: "procedimento",
    authorName: "Arthur Alves",
    createdAt: "2026-07-24 09:15",
    updatedAt: "2026-07-24 09:15",
    views: 89,
  },
  {
    id: "kb-art-3",
    title: "Guia de Importação de Relatórios de Empresas (CSV / XLSX)",
    content: `### Importação Automática de Empresas

Para carregar relatórios de empresas sem erro de desalinhamento de colunas:

1. Acesse a aba **Empresas** no menu lateral.
2. Clique em **Importar Relatório (CSV / XLSX)**.
3. O parser auto-detecta as colunas: \`CNPJ\`, \`Razão Social\`, \`Nome Fantasia\`, \`Regime Tributário\`, \`E-mail\`, \`Telefone\` e \`Responsável\`.`,
    categoryId: "kb-cat-rh",
    categoryName: "Procedimentos de RH & Benefícios",
    scope: "publico",
    tags: ["CSV", "XLSX", "Empresas", "Importador"],
    type: "template",
    authorName: "Victor Menezes",
    createdAt: "2026-07-24 10:00",
    updatedAt: "2026-07-24 10:00",
    views: 64,
  },
];

export function getKBArticles(): KBArticle[] {
  if (typeof window === "undefined") return INITIAL_KB_ARTICLES;
  const stored = localStorage.getItem(KB_ARTICLES_KEY);
  if (!stored) {
    localStorage.setItem(KB_ARTICLES_KEY, JSON.stringify(INITIAL_KB_ARTICLES));
    return INITIAL_KB_ARTICLES;
  }
  try {
    return JSON.parse(stored);
  } catch {
    return INITIAL_KB_ARTICLES;
  }
}

export function saveKBArticle(
  article: Omit<KBArticle, "id" | "createdAt" | "updatedAt" | "views">
): KBArticle {
  const current = getKBArticles();
  const newArticle: KBArticle = {
    ...article,
    id: `kb_art_${Date.now()}`,
    createdAt: new Date().toISOString().replace("T", " ").slice(0, 16),
    updatedAt: new Date().toISOString().replace("T", " ").slice(0, 16),
    views: 1,
  };

  const updated = [newArticle, ...current];
  if (typeof window !== "undefined") {
    localStorage.setItem(KB_ARTICLES_KEY, JSON.stringify(updated));
  }
  return newArticle;
}
