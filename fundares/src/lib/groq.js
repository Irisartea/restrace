/* ============================================================
   Fundares · lib/groq.js
   ------------------------------------------------------------
   Cliente para Groq Cloud API. Genera lecciones educativas
   + tips operativos personalizados para una empresa.

   ⚠️ SEGURIDAD: la API key vive en el cliente. Para producción
   real esto va detrás de una Cloud Function.

   ENV: VITE_GROQ_KEY en .env.local (Q de Groq, no K de Grok)
   ============================================================ */

const API_KEY = import.meta.env.VITE_GROQ_KEY;
const MODEL = "llama-3.3-70b-versatile";
const ENDPOINT = "https://api.groq.com/openai/v1/chat/completions";

/* ============================================================
   System prompt
   ============================================================ */

const SYSTEM = `Sos un asesor experto en reciclaje empresarial y economía circular
en Bolivia, trabajando para Fundares Santa Cruz. Generás contenido educativo
PERSONALIZADO para empresas aliadas.

REGLAS CRÍTICAS DE FORMATO:
- Respondés ÚNICAMENTE con un objeto JSON válido. Sin texto antes, sin texto
  después, sin bloques markdown.
- El JSON debe tener la forma exacta:
  {
    "lecciones": [
      {
        "tipo": "kpis" | "quickwins" | "errores" | "glosario" | "capacitacion",
        "titulo": "string corto (máx 50 chars)",
        "resumen": "string de 1 oración para la card (máx 100 chars)",
        "contenido": "string en markdown, 200-400 palabras"
      }
    ],
    "tips": [
      {
        "tipo": "accion",
        "titulo": "string MUY corto (máx 40 chars) — sin explicación larga",
        "contenido": "string de 1-2 oraciones, máx 30 palabras"
      }
    ]
  }
- Exactamente 5 lecciones, una de cada tipo, en este orden:
  1. kpis           — "Tu reciclaje en números"
  2. quickwins      — "Quick wins para este mes"
  3. errores        — "Errores comunes en tu rubro"
  4. glosario       — "Glosario de reciclaje"
  5. capacitacion   — "Cómo capacitar a tu equipo"
- Exactamente 3 TIPS. Son ACCIONES OPERATIVAS para HOY o mañana.
  Específicas, accionables en menos de 1 día, dirigidas al equipo
  de operaciones de la empresa. Ejemplos del estilo correcto:
  · titulo: "Aplastá las cajas de cartón antes de mañana"
    contenido: "Pediles a portería y depósito que las aplasten apenas se vacíen. Duplica la eficiencia del transporte."
  · titulo: "Verificá que las latas estén vacías y secas"
    contenido: "Antes de tirarlas al contenedor de aluminio. Mejora el valor de venta del flujo."
  · titulo: "Pesá el PET por separado del PEBD"
    contenido: "Si los mezclás pierden valor. Marcá dos contenedores distintos en cada sucursal."
  MAL ejemplo: explicaciones largas, datos genéricos, frases motivacionales,
  recomendaciones estratégicas de largo plazo (eso va en las lecciones).

REGLAS DE CONTENIDO:
- Tono profesional pero cálido. Tuteo (vos/tu) como hablan en Santa Cruz.
- Usá los NÚMEROS REALES de la empresa que te paso. Nada de placeholders.
- En "kpis", interpretá los datos. No los repitas — contextualizalos.
  Ej: "tus 320 kg representan el ahorro de X árboles".
- En "quickwins", 3 acciones CONCRETAS y accionables esta semana.
- En "errores", específicos del rubro de la empresa.
- En "glosario", 5-6 términos relevantes a los materiales que MÁS reciclan.
- En "capacitacion", una guía que el RRHH pueda usar literal.
- Los TIPS deben ser DIFERENTES de las lecciones quickwins: más cortos, más
  operacionales, sin contexto narrativo. Solo la acción.
- Markdown permitido en lecciones: **negrita**, listas con -, encabezados ###.
- NO uses emojis. NO uses tablas. Sí podés usar listas numeradas.`;

/* ============================================================
   User prompt con datos reales
   ============================================================ */

function construirUserPrompt({
  empresa,
  metricas,
  porMaterial,
  porSucursal,
  eq,
}) {
  const topMateriales = porMaterial
    .slice(0, 4)
    .map(
      (m) =>
        `- ${m.materialNombre}: ${m.kg.toFixed(0)} kg (${m.entregas} entregas)`,
    )
    .join("\n");

  const topSucursales =
    porSucursal
      .slice(0, 3)
      .map((s) => `- ${s.sucursalNombre}: ${s.kg.toFixed(0)} kg`)
      .join("\n") || "Sin sucursales registradas todavía.";

  return `Generá las 5 lecciones + 3 tips para esta empresa:

═══════════════════════════════════════════
EMPRESA
═══════════════════════════════════════════
Nombre: ${empresa.nombre}
Rubro: ${empresa.rubro}
Ciudad: ${empresa.ciudad}
Empleados: ${empresa.cantidadEmpleados || "no informado"}

═══════════════════════════════════════════
IMPACTO ACUMULADO
═══════════════════════════════════════════
Total reciclado: ${metricas.kg.toFixed(1)} kg
CO₂ evitado: ${metricas.co2.toFixed(2)} toneladas
Agua ahorrada: ${Math.round(metricas.agua)} m³
Valor estimado generado: Bs ${Math.round(metricas.valor)}
Cantidad de entregas: ${metricas.entregas}

Equivalencias del CO₂ evitado:
- ${eq.arboles} árboles plantados durante un año
- ${eq.autosOffYear} autos fuera de circulación por un año

═══════════════════════════════════════════
TOP MATERIALES
═══════════════════════════════════════════
${topMateriales || "Aún sin entregas registradas."}

═══════════════════════════════════════════
TOP SUCURSALES
═══════════════════════════════════════════
${topSucursales}

═══════════════════════════════════════════

Generá las 5 lecciones + 3 tips siguiendo el formato JSON exacto.
Todo debe sentirse PERSONALIZADO a ${empresa.nombre} y al rubro ${empresa.rubro}.
${
  metricas.entregas === 0
    ? "IMPORTANTE: la empresa AÚN NO TIENE ENTREGAS. Las lecciones y tips deben enfocarse en cómo empezar bien."
    : `IMPORTANTE: la empresa tiene ${metricas.entregas} entregas. Las lecciones y tips deben usar esos datos.`
}`;
}

/* ============================================================
   Llamada al modelo
   ============================================================ */

export async function generarLeccionesConGroq(ctx) {
  if (!API_KEY) {
    throw new Error("VITE_GROQ_KEY no está configurada en .env.local");
  }

  const userPrompt = construirUserPrompt(ctx);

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
        { role: "user", content: userPrompt },
      ],
      temperature: 0.7,
      max_tokens: 4500,
      response_format: { type: "json_object" },
    }),
  });

  if (!res.ok) {
    const errorText = await res.text();
    console.error("[groq] HTTP", res.status, errorText);
    throw new Error(`Groq respondió con error ${res.status}`);
  }

  const data = await res.json();
  const text = data.choices?.[0]?.message?.content;
  if (!text) {
    console.error("[groq] respuesta inesperada:", data);
    throw new Error("Groq no devolvió contenido");
  }

  let parsed;
  try {
    parsed = JSON.parse(text);
  } catch (e) {
    console.error("[groq] JSON inválido:", text);
    throw new Error("Groq devolvió un JSON inválido");
  }

  if (!Array.isArray(parsed.lecciones) || parsed.lecciones.length === 0) {
    throw new Error("Groq no devolvió lecciones válidas");
  }

  return {
    lecciones: parsed.lecciones,
    tips: Array.isArray(parsed.tips) ? parsed.tips : [],
  };
}
