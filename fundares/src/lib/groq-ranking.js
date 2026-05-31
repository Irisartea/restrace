/* ============================================================
   Fundares · lib/groq-ranking.js
   ------------------------------------------------------------
   Análisis IA del ranking de empresas:
   - Agrupa rubros heterogéneos en categorías normalizadas
   - Genera un mensaje explicando la agrupación
   - Escribe un párrafo analizando los resultados
   ============================================================ */

const API_KEY = import.meta.env.VITE_GROQ_KEY;
const MODEL = "llama-3.3-70b-versatile";
const ENDPOINT = "https://api.groq.com/openai/v1/chat/completions";

const SYSTEM = `Sos un analista de datos especializado en reciclaje empresarial
en Bolivia, trabajando para Fundares Santa Cruz. Tu trabajo es:

1. NORMALIZAR rubros heterogéneos en grupos coherentes
2. GENERAR un mensaje breve explicando las agrupaciones que hiciste
3. ANALIZAR los resultados del ranking en un párrafo corto

REGLAS CRÍTICAS DE FORMATO:
- Respondés ÚNICAMENTE con JSON válido. Sin texto antes, sin texto después.
- Estructura exacta:
  {
    "agrupaciones": [
      { "categoria": "Banca", "rubrosOriginales": ["Banco", "Banca", "Financiera"] }
    ],
    "mensajeAgrupacion": "string breve (máx 200 chars)",
    "analisisRanking": "string en markdown, 80-130 palabras"
  }

REGLAS DE NORMALIZACIÓN:
- Agrupá rubros que conceptualmente son LO MISMO aunque estén escritos distinto.
  Ejemplos: "Banco Sol" + "Banca" + "Financiera" → "Banca"
            "Alimentos" + "Food" + "Alimentación" → "Alimentos"
            "Manufactura" + "Industria" + "Fábrica" → "Manufactura"
- Conservá MAYÚSCULA inicial en categorias.
- Si un rubro es único, queda solo en su propia categoría.
- NO agrupes rubros que son distintos (ej: "Banca" vs "Salud").

REGLAS DEL MENSAJE DE AGRUPACIÓN:
- Frase corta y natural. Ej: "Agrupé Banco Sol, Banco Ganadero y Banco Nación en el rubro Banca."
- Solo mencioná agrupaciones REALES (donde combinaste 2+ rubros).
- Si no agrupaste nada, decí: "No fue necesario agrupar rubros — todos son distintos."

REGLAS DEL ANÁLISIS:
- Tuteo (vos/tu) como hablan en Santa Cruz.
- Mencioná al líder y por qué probablemente lidera (rubro, escala, etc.).
- Markdown permitido: **negrita**, listas con -.
- NO uses emojis ni tablas.
- Sé específico con números reales. NADA de placeholders.`;

function construirPrompt(rankingData) {
  const empresas = rankingData
    .map(
      (r, i) =>
        `${i + 1}. ${r.empresaNombre} (rubro original: "${r.rubro}", IFIR: ${r.ifir.toFixed(2)} kg/empleado, ${r.kg.toFixed(0)} kg totales, ${r.cantidadEmpleados} empleados)`,
    )
    .join("\n");

  return `Empresas en el ranking IFIR (kg reciclados ÷ empleados):

${empresas}

Tu trabajo:
1. Normalizá los rubros originales en categorías coherentes
2. Generá el mensaje explicando la agrupación
3. Escribí el análisis del ranking

IMPORTANTE:
- Si solo hay 1 empresa, el análisis debe ser sobre esa empresa.
- Si hay 2+ empresas, comentá la diferencia entre el líder y los demás.
- Usá los NÚMEROS REALES del ranking.`;
}

export async function analizarRankingConGroq(rankingData) {
  if (!API_KEY) throw new Error("VITE_GROQ_KEY no configurada");
  if (!rankingData?.length) {
    return {
      agrupaciones: [],
      mensajeAgrupacion: "Sin empresas en el ranking todavía.",
      analisisRanking:
        "Aún no hay empresas con datos suficientes para analizar.",
    };
  }

  const res = await fetch(ENDPOINT, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${API_KEY}`,
    },
    body: JSON.stringify({
      model: MODEL,
      messages: [
        { role: "system", content: SYSTEM },
        { role: "user", content: construirPrompt(rankingData) },
      ],
      temperature: 0.4,
      max_tokens: 2000,
      response_format: { type: "json_object" },
    }),
  });

  if (!res.ok) {
    const txt = await res.text();
    console.error("[groq-ranking] HTTP", res.status, txt);
    throw new Error(`Groq error ${res.status}`);
  }

  const data = await res.json();
  const text = data.choices?.[0]?.message?.content;
  if (!text) throw new Error("Groq no devolvió contenido");

  let parsed;
  try {
    parsed = JSON.parse(text);
  } catch (e) {
    console.error("[groq-ranking] JSON inválido:", text);
    throw new Error("JSON inválido de Groq");
  }

  return {
    agrupaciones: parsed.agrupaciones || [],
    mensajeAgrupacion: parsed.mensajeAgrupacion || "",
    analisisRanking: parsed.analisisRanking || "",
  };
}

/**
 * Aplica las agrupaciones de IA al ranking, devolviendo
 * los items con `rubroNormalizado` agregado.
 */
export function aplicarAgrupaciones(rankingData, agrupaciones) {
  const mapa = new Map();
  for (const g of agrupaciones) {
    for (const r of g.rubrosOriginales || []) {
      mapa.set(r.toLowerCase().trim(), g.categoria);
    }
  }
  return rankingData.map((r) => ({
    ...r,
    rubroNormalizado: mapa.get((r.rubro || "").toLowerCase().trim()) || r.rubro,
  }));
}
