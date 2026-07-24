import { createFileRoute } from "@tanstack/react-router";
import { ModulePage } from "@/components/module-page";
import { FileSpreadsheet } from "lucide-react";
export const Route = createFileRoute("/spreadsheets")({
  head: () => ({ meta: [{ title: "Planilhas — Planning RH" }, { name: "description", content: "Importe planilhas Excel — a IA identifica o layout e converte." }] }),
  component: () => <ModulePage title="Planilhas" description="Importe qualquer Excel — a IA identifica o layout e converte automaticamente. Exporte em Excel, CSV ou PDF." icon={FileSpreadsheet} action="Importar planilha" />,
});
