export type UserType =
  | "Contador sócio"
  | "Encarregado/Gerente"
  | "Analista"
  | "Auxiliar"
  | "Assistente"
  | "Contador"
  | "Analista";

export interface Employee {
  id: number;
  nome: string;
  email: string;
  tipo: string;
  ativo: boolean;
  ultimoLogin: string | null;
  administrativo: boolean;
  departamento: string;
  equipe: string;
  /** Derived from CSV "Filtros Forçados" field */
  filtrosForcados: string;
}
