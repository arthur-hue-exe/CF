import { createFileRoute } from "@tanstack/react-router";
import { ModulePage } from "@/components/module-page";
import { Bell } from "lucide-react";
export const Route = createFileRoute("/alerts")({
  head: () => ({ meta: [{ title: "Alertas — Planning RH" }, { name: "description", content: "Notificações automáticas de exames, CNH, documentos e férias." }] }),
  component: () => <ModulePage title="Alertas" description="Notificações automáticas e configuráveis: exames, CNH, documentos, treinamentos, férias e experiência." icon={Bell} action="Nova regra" />,
});
