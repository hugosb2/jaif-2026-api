// A etiqueta da partida traz a rodada e a chave, ex.: "1ª rodada · Chave A".
// Agrupar por "1ª rodada" permite filtrar todas as chaves de uma rodada.
export function roundOf(phase) {
  const text = String(phase || "").trim();
  if (!text) return "";
  const [head] = text.split(/[·|/-]/);
  const round = head.trim();
  return round || text;
}