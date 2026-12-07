export const collator = new Intl.Collator("pt-BR");

// Chave usada para unicidade sem diferenciar maiúsculas/minúsculas e acentos
// de composição (ex.: "Vôlei" e "volei" continuam sendo modalidades diferentes).
export function normalizedKey(value) {
  return String(value ?? "").normalize("NFKC").trim().toLocaleLowerCase("pt-BR");
}