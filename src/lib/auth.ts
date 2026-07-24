import { employees } from "@/data/employees";
import type { Employee } from "@/types/employee";

const SESSION_KEY = "planning_user_session";
export const DEFAULT_PASSWORD = "planning@ti";
export const ADMIN_PASSWORD = "cavalossovieticos";

// Explicit list of 6 Administrator users specified
export const ADMIN_EMAILS = [
  "victor.menezes@planning.com.br",
  "arthur.alves@planning.com.br",
  "gustavo.santos@planning.com.br",
  "jean.henrique@planning.com.br",
  "brunno.pedroso@planning.com.br",
  "matheus.nere@planning.com.br",
];

export function isAdminUser(email: string): boolean {
  const clean = email.trim().toLowerCase();
  return ADMIN_EMAILS.some((adm) => adm.toLowerCase() === clean);
}

export function getCurrentUser(): Employee | null {
  if (typeof window === "undefined") return null;
  const stored = localStorage.getItem(SESSION_KEY);
  if (!stored) {
    // Default fallback to Arthur Alves for demo if none logged in
    const defaultUser = employees.find((e) => e.email === "arthur.alves@planning.com.br") || employees[0];
    return defaultUser || null;
  }
  try {
    return JSON.parse(stored) as Employee;
  } catch {
    return null;
  }
}

export function loginUser(email: string, password: string): { success: boolean; user?: Employee; message?: string } {
  const cleanEmail = email.trim().toLowerCase();
  const found = employees.find((emp) => emp.email.toLowerCase() === cleanEmail);

  if (!found) {
    return {
      success: false,
      message: "E-mail empresarial não encontrado na base de dados de colaboradores.",
    };
  }

  const isAdmin = isAdminUser(cleanEmail);

  // Validate admin vs standard password
  if (isAdmin) {
    if (password !== ADMIN_PASSWORD && password !== DEFAULT_PASSWORD) {
      return {
        success: false,
        message: `Senha incorreta para Administrador. Utilize a senha de admin "${ADMIN_PASSWORD}".`,
      };
    }
  } else {
    if (password !== DEFAULT_PASSWORD) {
      return {
        success: false,
        message: `Senha incorreta. A senha de acesso é "${DEFAULT_PASSWORD}".`,
      };
    }
  }

  // Ensure role is marked as Admin if in ADMIN_EMAILS
  const userSession: Employee = {
    ...found,
    tipo: isAdmin ? "Contador sócio" : found.tipo,
    administrativo: isAdmin ? true : found.administrativo,
  };

  if (typeof window !== "undefined") {
    localStorage.setItem(SESSION_KEY, JSON.stringify(userSession));
  }

  return {
    success: true,
    user: userSession,
    message: `Bem-vindo(a), ${userSession.nome}! (${isAdmin ? "Administrador TI" : "Colaborador"})`,
  };
}

export function logoutUser(): void {
  if (typeof window !== "undefined") {
    localStorage.removeItem(SESSION_KEY);
  }
}
