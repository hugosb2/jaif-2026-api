import { LoaderCircle } from "lucide-react";
export function AdminLoading() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-wash">
      <img src="/logo.png" alt="JAIF" className="h-10 w-auto brightness-0" />
      <LoaderCircle size={20} className="animate-spin text-field" />
      <p className="text-[10px] font-extrabold uppercase tracking-[0.16em] text-stone">
        Carregando painel
      </p>
    </div>
  );
}
