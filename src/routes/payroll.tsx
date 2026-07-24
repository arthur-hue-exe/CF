import { createFileRoute } from "@tanstack/react-router";
import { ModulePage } from "@/components/module-page";
import { Calculator } from "lucide-react";
export const Route = createFileRoute("/payroll")({
  head: () => ({ meta: [{ title: "Folha — Planning RH" }, { name: "description", content: "Comparação inteligente de folha com INSS, FGTS e banco de horas." }] }),
  component: () => <ModulePage title="Folha" description="Comparação inteligente: detecte diferenças, descontos, INSS, FGTS, horas, banco, férias e décimo terceiro." icon={Calculator} action="Comparar folha" />,
});
