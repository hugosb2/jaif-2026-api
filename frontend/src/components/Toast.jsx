import { CircleAlert, CircleCheck } from "lucide-react";
export function Toast({ toast: d }) {
  if (!d) {
    return null;
  }
  const v = d.tone === "error";
  return (
    <div role="status" className="fixed bottom-5 left-5 right-5 z-50 sm:left-auto sm:max-w-sm">
      <div
        className={
          "flex items-start gap-2.5 rounded-[5px] border-l-4 bg-white p-3.5 shadow-card " +
          (v ? "border-red" : "border-field")
        }
      >
        {v ? (
          <CircleAlert size={16} className="mt-0.5 shrink-0 text-red" />
        ) : (
          <CircleCheck size={16} className="mt-0.5 shrink-0 text-field" />
        )}
        <p className="text-[11.5px] font-semibold leading-relaxed text-[#40543f]">{d.message}</p>
      </div>
    </div>
  );
}
