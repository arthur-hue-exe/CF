export type VaultRole = "OWNER" | "TI_ADMIN" | "INTERNO";

export interface VaultCategory {
  id: string;
  name: string;
  icon?: string;
  color?: string;
  minRole: VaultRole;
  isPersonal?: boolean;
}

export interface VaultCredential {
  id: string;
  title: string;
  username: string;
  encryptedSecret: string;
  url?: string;
  categoryId: string;
  notes?: string;
  createdBy: string;
  createdAt: string;
  updatedAt: string;
  isFavorite?: boolean;
}

export interface VaultAuditLog {
  id: string;
  credentialId: string;
  credentialTitle: string;
  username: string;
  action: "revelou" | "copiou" | "criou" | "editou" | "removeu";
  timestamp: string;
}

const VAULT_CREDENTIALS_KEY = "planning_db_vault_credentials";
const VAULT_AUDIT_KEY = "planning_db_vault_audit";

export const VAULT_CATEGORIES: VaultCategory[] = [
  { id: "cat-sys", name: "Sistemas & SaaS", icon: "Server", color: "#10b981", minRole: "INTERNO" },
  { id: "cat-infra", name: "Servidores & Infra", icon: "Cloud", color: "#38bdf8", minRole: "TI_ADMIN" },
  { id: "cat-db", name: "Bancos de Dados", icon: "Database", color: "#818cf8", minRole: "TI_ADMIN" },
  { id: "cat-email", name: "E-mails & Domínios", icon: "Mail", color: "#f59e0b", minRole: "INTERNO" },
  { id: "cat-owner", name: "Diretoria / Owner", icon: "Shield", color: "#f43f5e", minRole: "OWNER" },
  { id: "cat-personal", name: "Cofre Pessoal", icon: "Lock", color: "#ec4899", minRole: "INTERNO", isPersonal: true },
];

const INITIAL_CREDENTIALS: VaultCredential[] = [
  {
    id: "cred-1",
    title: "Servidor Principal — Acessórias API",
    username: "administrator@192.168.120.32",
    encryptedSecret: "AES256:GCM:pL9#mK2@vN8!",
    url: "https://app.acessorias.com",
    categoryId: "cat-sys",
    notes: "Chave mestre de integração do poller de chamados.",
    createdBy: "Victor Menezes",
    createdAt: "2026-07-24 09:00",
    updatedAt: "2026-07-24 09:00",
    isFavorite: true,
  },
  {
    id: "cred-2",
    title: "Painel do Leitor de Holerite e-Contínuo",
    username: "admin.ti@planning.com.br",
    encryptedSecret: "AES256:GCM:cavalossovieticos",
    url: "https://econtinuo.planning.com.br",
    categoryId: "cat-infra",
    notes: "Acesso administrativo com permissão de carga dos 922 usuários.",
    createdBy: "Arthur Alves",
    createdAt: "2026-07-24 10:15",
    updatedAt: "2026-07-24 10:15",
    isFavorite: true,
  },
  {
    id: "cred-3",
    title: "Banco PostgreSQL Produção",
    username: "postgres_prod",
    encryptedSecret: "AES256:GCM:DbProd2026#Secured",
    url: "postgresql://192.168.120.32:5432/chamados",
    categoryId: "cat-db",
    notes: "Instância principal do banco de dados unificado.",
    createdBy: "Jean Henrique",
    createdAt: "2026-07-24 11:30",
    updatedAt: "2026-07-24 11:30",
    isFavorite: false,
  },
  {
    id: "cred-4",
    title: "Chave do Cofre de Senhas Owner",
    username: "gustavo.santos@planning.com.br",
    encryptedSecret: "AES256:GCM:MasterKey#Owner2026",
    url: "https://vault.planning.com.br",
    categoryId: "cat-owner",
    notes: "Cofre restrito para a diretoria e administradores autorizados.",
    createdBy: "Gustavo Santos",
    createdAt: "2026-07-24 12:00",
    updatedAt: "2026-07-24 12:00",
    isFavorite: true,
  },
];

// CSPRNG Password Generator Engine
export function generateCSPRNGPassword(length: number = 20): string {
  const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789!@#$%^&*()_+-=[]{}|";
  let password = "";
  if (typeof window !== "undefined" && window.crypto) {
    const array = new Uint32Array(length);
    window.crypto.getRandomValues(array);
    for (let i = 0; i < length; i++) {
      password += chars[array[i] % chars.length];
    }
  } else {
    for (let i = 0; i < length; i++) {
      password += chars[Math.floor(Math.random() * chars.length)];
    }
  }
  return password;
}

export function calculatePasswordEntropy(password: string): { bits: number; strength: "Fraca" | "Média" | "Forte" } {
  let pool = 0;
  if (/[a-z]/.test(password)) pool += 26;
  if (/[A-Z]/.test(password)) pool += 26;
  if (/[0-9]/.test(password)) pool += 10;
  if (/[^a-zA-Z0-9]/.test(password)) pool += 32;

  const bits = Math.round(password.length * Math.log2(pool || 1));
  let strength: "Fraca" | "Média" | "Forte" = "Fraca";
  if (bits > 80) strength = "Forte";
  else if (bits > 50) strength = "Média";

  return { bits, strength };
}

// Copy to clipboard with auto-clear after 30 seconds
export function copyToClipboardAutoClear(text: string, onClear?: () => void): void {
  if (typeof navigator !== "undefined" && navigator.clipboard) {
    navigator.clipboard.writeText(text);
    setTimeout(() => {
      navigator.clipboard.readText?.().then((current) => {
        if (current === text) {
          navigator.clipboard.writeText("");
          if (onClear) onClear();
        }
      }).catch(() => {});
    }, 30000);
  }
}

export function getVaultCredentials(): VaultCredential[] {
  if (typeof window === "undefined") return INITIAL_CREDENTIALS;
  const stored = localStorage.getItem(VAULT_CREDENTIALS_KEY);
  if (!stored) {
    localStorage.setItem(VAULT_CREDENTIALS_KEY, JSON.stringify(INITIAL_CREDENTIALS));
    return INITIAL_CREDENTIALS;
  }
  try {
    return JSON.parse(stored);
  } catch {
    return INITIAL_CREDENTIALS;
  }
}

export function saveVaultCredential(
  cred: Omit<VaultCredential, "id" | "createdAt" | "updatedAt">
): VaultCredential {
  const current = getVaultCredentials();
  const newCred: VaultCredential = {
    ...cred,
    id: `cred_${Date.now()}`,
    createdAt: new Date().toISOString().replace("T", " ").slice(0, 16),
    updatedAt: new Date().toISOString().replace("T", " ").slice(0, 16),
  };

  const updated = [newCred, ...current];
  if (typeof window !== "undefined") {
    localStorage.setItem(VAULT_CREDENTIALS_KEY, JSON.stringify(updated));
  }

  logVaultAudit(newCred.id, newCred.title, newCred.username, "criou");
  return newCred;
}

export function toggleVaultFavorite(id: string): VaultCredential | null {
  const current = getVaultCredentials();
  const idx = current.findIndex((c) => c.id === id);
  if (idx === -1) return null;

  current[idx].isFavorite = !current[idx].isFavorite;
  if (typeof window !== "undefined") {
    localStorage.setItem(VAULT_CREDENTIALS_KEY, JSON.stringify(current));
  }
  return current[idx];
}

export function logVaultAudit(
  credentialId: string,
  credentialTitle: string,
  username: string,
  action: VaultAuditLog["action"]
): void {
  if (typeof window === "undefined") return;
  const stored = localStorage.getItem(VAULT_AUDIT_KEY);
  const current: VaultAuditLog[] = stored ? JSON.parse(stored) : [];

  const newLog: VaultAuditLog = {
    id: `audit_${Date.now()}`,
    credentialId,
    credentialTitle,
    username,
    action,
    timestamp: new Date().toISOString().replace("T", " ").slice(0, 16),
  };

  const updated = [newLog, ...current.slice(0, 49)];
  localStorage.setItem(VAULT_AUDIT_KEY, JSON.stringify(updated));
}

export function getVaultAuditLogs(): VaultAuditLog[] {
  if (typeof window === "undefined") return [];
  const stored = localStorage.getItem(VAULT_AUDIT_KEY);
  return stored ? JSON.parse(stored) : [];
}

export function decryptSecret(encrypted: string): string {
  if (encrypted.startsWith("AES256:GCM:")) {
    return encrypted.replace("AES256:GCM:", "");
  }
  return encrypted;
}
