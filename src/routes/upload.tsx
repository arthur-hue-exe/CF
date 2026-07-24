import { createFileRoute } from "@tanstack/react-router";
import { ModulePage } from "@/components/module-page";
import { Upload as UploadIcon, UploadCloud } from "lucide-react";
export const Route = createFileRoute("/upload")({
  head: () => ({ meta: [{ title: "Upload IA — Planning RH" }, { name: "description", content: "Upload inteligente com identificação automática por IA." }] }),
  component: () => (
    <ModulePage title="Upload IA" description="Arraste múltiplos arquivos — a IA identifica tipo, colaborador, categoria, empresa e ano, e renomeia automaticamente." icon={UploadIcon}>
      <div className="glass rounded-2xl p-10 border-dashed border-2 border-border/60 grid place-items-center text-center">
        <UploadCloud className="h-10 w-10 text-primary mb-3" />
        <div className="font-medium">Solte arquivos aqui</div>
        <div className="text-sm text-muted-foreground mt-1">PDF, Imagem, Word ou Excel · até 100 por vez</div>
      </div>
    </ModulePage>
  ),
});
