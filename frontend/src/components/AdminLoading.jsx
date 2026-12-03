import { LoaderCircle } from "lucide-react";
export function AdminLoading() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-wash">
      <img src="/marca-jaif-2026.png" alt="JAIF — Jogos Acadêmicos do IF Baiano" className="h-12 w-auto" />
      <LoaderCircle size={20} className="animate-spin text-field" />
      <p className="text-[10px] font-extrabold uppercase tracking-[0.16em] text-stone">
        Carregando painel
      </p>
    </div>
  );
}
