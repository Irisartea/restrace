/* ============================================================
   Alcances del ranking + selectores derivados del dataset.
   Toda la lógica de "tops" vive aquí; los componentes solo
   consumen el Top 3 ya ordenado según el alcance elegido.
   ============================================================ */

/** Rubros disponibles (en orden). */
export const RUBRO_ORDER = ["Alimentos", "Retail", "Banca"];

/** Opciones del selector: "Top General" + cada rubro. */
export const RANKING_SCOPES = [
  { value: "general", label: "Top General" },
  ...RUBRO_ORDER.map((r) => ({ value: r, label: r })),
];

/**
 * Top 3 según el alcance (`scope`):
 *  - 'general'        -> top 3 cruzando todos los rubros
 *  - '<nombre rubro>' -> top 3 dentro de ese rubro
 *
 * Devuelve [{ ...entry, place, height }] donde:
 *  - place  = 1 | 2 | 3 (posición real)
 *  - height = alto relativo de la barra (mínimo legible 0.42)
 */
export function getRankingForScope(rankings, scope = "general") {
  const base =
    scope === "general" ? rankings : rankings.filter((e) => e.rubro === scope);

  const top3 = [...base]
    .sort((a, b) => b.indiceFundares - a.indiceFundares)
    .slice(0, 3);

  const max = top3[0]?.indiceFundares || 1;
  return top3.map((entry, idx) => ({
    ...entry,
    place: idx + 1,
    height: +(0.42 + (entry.indiceFundares / max) * 0.58).toFixed(3),
  }));
}

/** Reordena el top 3 para el podio visual: 2º · 1º · 3º. */
export function getPodiumOrder(top3) {
  if (top3.length < 3) return top3;
  return [top3[1], top3[0], top3[2]];
}
