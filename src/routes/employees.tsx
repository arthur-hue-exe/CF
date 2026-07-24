import { createFileRoute } from "@tanstack/react-router";
import { ModulePage } from "@/components/module-page";
import { Users } from "lucide-react";
import { Input } from "@/components/ui/input";
import {
  Table, TableBody, TableCell, TableHead,
  TableHeader, TableRow,
} from "@/components/ui/table";
import { Search } from "lucide-react";
import { useState, useMemo } from "react";
import { employees } from "@/data/employees";
import type { Employee } from "@/types/employee";

export const Route = createFileRoute("/employees")({
  head: () => ({
    meta: [
      { title: "Colaboradores — Planning RH" },
      { name: "description", content: "Base completa de colaboradores da empresa." },
    ],
  }),
  component: EmployeesPage,
});

const TIPO_LABEL: Record<string, string> = {
  "Contador sócio": "Sócio",
  "Encarregado/Gerente": "Gerente",
  Analista: "Analista",
  Auxiliar: "Auxiliar",
  Assistente: "Assistente",
  Contador: "Contador",
};

const TIPO_COLOR: Record<string, string> = {
  "Contador sócio": "text-violet-400 border-violet-400/40 bg-violet-400/10",
  "Encarregado/Gerente": "text-blue-400 border-blue-400/40 bg-blue-400/10",
  Analista: "text-primary border-primary/30 bg-primary/10",
  Auxiliar: "text-yellow-400 border-yellow-400/40 bg-yellow-400/10",
  Assistente: "text-orange-400 border-orange-400/40 bg-orange-400/10",
  Contador: "text-teal-400 border-teal-400/40 bg-teal-400/10",
};

const PAGE_SIZE = 25;

function EmployeesPage() {
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);
  const [tipoFilter, setTipoFilter] = useState("Todos");

  const tipos = useMemo(() => {
    const s = new Set(employees.map((e) => e.tipo));
    return ["Todos", ...Array.from(s).sort()];
  }, []);

  const filtered = useMemo(() => {
    const q = query.toLowerCase().trim();
    return employees.filter((e) => {
      const matchSearch =
        !q ||
        e.nome.toLowerCase().includes(q) ||
        e.email.toLowerCase().includes(q) ||
        e.departamento.toLowerCase().includes(q) ||
        e.equipe.toLowerCase().includes(q);
      const matchTipo = tipoFilter === "Todos" || e.tipo === tipoFilter;
      return matchSearch && matchTipo;
    });
  }, [query, tipoFilter]);

  const totalPages = Math.ceil(filtered.length / PAGE_SIZE);
  const paginated = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  function handleSearch(v: string) {
    setQuery(v);
    setPage(1);
  }

  function handleTipo(v: string) {
    setTipoFilter(v);
    setPage(1);
  }

  return (
    <ModulePage
      title="Colaboradores"
      description={`Base centralizada de ${employees.length} colaboradores ativos com filtros, tags e histórico.`}
      icon={Users}
      action="Novo colaborador"
    >
      {/* Filters */}
      <div className="glass rounded-2xl">
        <div className="p-4 border-b border-border/60 flex flex-wrap items-center gap-3">
          <div className="relative flex-1 min-w-52 max-w-sm">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Buscar por nome, e-mail, departamento..."
              className="pl-9 bg-background/40"
              value={query}
              onChange={(e) => handleSearch(e.target.value)}
            />
          </div>

          {/* Tipo quick-filter pills */}
          <div className="flex flex-wrap gap-1.5">
            {tipos.map((t) => (
              <button
                key={t}
                onClick={() => handleTipo(t)}
                className={[
                  "text-xs px-2.5 py-1 rounded-full border transition-colors",
                  tipoFilter === t
                    ? "bg-primary/20 border-primary/40 text-primary"
                    : "border-border/60 text-muted-foreground hover:border-primary/30 hover:text-foreground",
                ].join(" ")}
              >
                {t}
              </button>
            ))}
          </div>

          <span className="ml-auto text-xs text-muted-foreground">
            {filtered.length} resultado{filtered.length !== 1 ? "s" : ""}
          </span>
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow className="border-border/60">
                <TableHead>Nome</TableHead>
                <TableHead>E-mail</TableHead>
                <TableHead>Tipo</TableHead>
                <TableHead>Departamento</TableHead>
                <TableHead>Equipe / Tag</TableHead>
                <TableHead>Último Login</TableHead>
                <TableHead>Admin</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {paginated.map((e: Employee) => (
                <TableRow key={e.id} className="border-border/60 hover:bg-primary/5 transition-colors">
                  <TableCell className="font-medium">{e.nome}</TableCell>
                  <TableCell className="text-muted-foreground text-xs">{e.email}</TableCell>
                  <TableCell>
                    <span className={`text-[10px] px-2 py-0.5 rounded border ${TIPO_COLOR[e.tipo] ?? "text-muted-foreground border-border/60"}`}>
                      {TIPO_LABEL[e.tipo] ?? e.tipo}
                    </span>
                  </TableCell>
                  <TableCell className="text-muted-foreground text-sm">{e.departamento || "—"}</TableCell>
                  <TableCell className="text-muted-foreground text-xs">{e.equipe || "—"}</TableCell>
                  <TableCell className="text-muted-foreground text-xs">{e.ultimoLogin ?? "—"}</TableCell>
                  <TableCell>
                    {e.administrativo ? (
                      <span className="text-[10px] px-2 py-0.5 rounded border text-violet-400 border-violet-400/30 bg-violet-400/10">Sim</span>
                    ) : (
                      <span className="text-[10px] text-muted-foreground">—</span>
                    )}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="p-4 border-t border-border/60 flex items-center justify-between text-sm text-muted-foreground">
            <span>
              Página {page} de {totalPages}
            </span>
            <div className="flex gap-2">
              <button
                disabled={page === 1}
                onClick={() => setPage((p) => p - 1)}
                className="px-3 py-1 rounded border border-border/60 hover:border-primary/40 disabled:opacity-40 disabled:cursor-not-allowed"
              >
                ← Anterior
              </button>
              <button
                disabled={page === totalPages}
                onClick={() => setPage((p) => p + 1)}
                className="px-3 py-1 rounded border border-border/60 hover:border-primary/40 disabled:opacity-40 disabled:cursor-not-allowed"
              >
                Próxima →
              </button>
            </div>
          </div>
        )}
      </div>
    </ModulePage>
  );
}
