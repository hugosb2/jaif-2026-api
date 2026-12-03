import { CircleAlert, RefreshCw } from "lucide-react";
export function AdminError({ message: d }) {
  return (
    <div className="flex min-h-screen items-center justify-center bg-wash px-5">
      <div className="w-full max-w-sm rounded-[5px] bg-white p-7 text-center shadow-card">
        <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-[5px] bg-[#fdecec] text-red">
          <CircleAlert size={22} />
        </span>
        <h1 className="mt-4 text-[19px] font-extrabold text-jungle">Servidor indisponível</h1>
        <p className="mt-2 text-[12px] leading-relaxed text-stone">{d}</p>
        <button
          type="button"
          onClick={() => {
            return window.location.reload();
          }}
          className="btn-red mt-5 w-full justify-center"
        >
          <RefreshCw size={14} />
          Tentar novamente
        </button>
        <a
          href="/"
          className="mt-3 inline-flex text-[10px] font-extrabold uppercase tracking-[0.1em] text-stone hover:text-jungle"
        >
          Voltar ao site
        </a>
      </div>
    </div>
  );
}
