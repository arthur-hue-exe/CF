import { createFileRoute } from "@tanstack/react-router";
import { ModulePage } from "@/components/module-page";
import { FileText } from "lucide-react";
export const Route = createFileRoute("/documents")({
  head: () => ({ meta: [{ title: "Documentos — Planning RH" }, { name: "description", content: "Organização automática de documentos com OCR e tags." }] }),
  component: () => <ModulePage title="Documentos" description="Organização automática por pastas, OCR, filtros, tags e histórico." icon={FileText} action="Enviar documento" />,
});
