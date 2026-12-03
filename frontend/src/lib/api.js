export const API_BASE = (import.meta.env.VITE_API_BASE_URL || "/api").replace(/\/+$/, "");

export async function request(d, v = {}) {
  var M;
  const { method: f = "GET", body: R, headers: I, ...T } = v,
    E = await fetch(API_BASE + d, {
      credentials: "include",
      method: f,
      headers: {
        ...(R !== void 0
          ? {
              "Content-Type": "application/json",
            }
          : {}),
        ...(I || {}),
      },
      body: R !== void 0 ? JSON.stringify(R) : void 0,
      ...T,
    }),
    F = ((M = E.headers.get("content-type")) == null ? void 0 : M.includes("application/json"))
      ? await E.json()
      : null;
  if (!E.ok) {
    const z = new Error((F && F.error) || "Não foi possível concluir a operação.");
    throw ((z.status = E.status), (z.details = F && F.details), z);
  }
  return F;
}
