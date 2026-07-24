import { createFileRoute } from "@tanstack/react-router";
import { ModulePage } from "@/components/module-page";
import { GraduationCap } from "lucide-react";
export const Route = createFileRoute("/training")({
  head: () => ({ meta: [{ title: "Treinamentos — Planning RH" }, { name: "description", content: "NRs, cursos, certificados e alertas de validade." }] }),
  component: () => <ModulePage title="Treinamentos" description="Normas regulamentadoras, cursos, certificados, validade e alertas automáticos." icon={GraduationCap} action="Novo treinamento" />,
});
