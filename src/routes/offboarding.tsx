import { createFileRoute } from "@tanstack/react-router";
import { ModulePage } from "@/components/module-page";
import { UserMinus } from "lucide-react";
export const Route = createFileRoute("/offboarding")({
  head: () => ({ meta: [{ title: "Desligamento — Planning RH" }, { name: "description", content: "Checklist de desligamento e cancelamento de benefícios." }] }),
  component: () => <ModulePage title="Desligamento" description="Checklist automático, cancelamento de benefícios, exportação e histórico." icon={UserMinus} action="Iniciar desligamento" />,
});
