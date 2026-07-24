import { createFileRoute } from "@tanstack/react-router";
import { ModulePage } from "@/components/module-page";
import { UserPlus } from "lucide-react";
export const Route = createFileRoute("/admission")({
  head: () => ({ meta: [{ title: "Admissão — Planning RH" }, { name: "description", content: "Fluxo de admissão com checklist automático e assinatura digital." }] }),
  component: () => <ModulePage title="Admissão" description="Cadastro de colaboradores, upload de documentos, validação automática, checklist e assinatura digital." icon={UserPlus} action="Nova admissão" />,
});
