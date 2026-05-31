/* ============================================================
   Fundares · services/rankingIA.js
   ------------------------------------------------------------
   Cachea el análisis de ranking en `rankingIA/global` para no
   llamar a Groq en cada visita.

   Política de cache:
   - El doc tiene un timestamp `generadoEn`
   - Se considera vigente por 24h
   - Después de 24h, próxima visita regenera (o usuario aprieta Actualizar)
   ============================================================ */

import { doc, getDoc, setDoc, serverTimestamp } from "firebase/firestore";
import { db } from "../lib/firebase";
import { analizarRankingConGroq } from "../lib/groq-ranking";

const CACHE_HOURS = 24;
const RANKING_DOC_ID = "global"; // único doc para todo el ranking IA

export async function getAnalisisRanking(rankingData, { force = false } = {}) {
  const ref = doc(db, "rankingIA", RANKING_DOC_ID);

  if (!force) {
    try {
      const snap = await getDoc(ref);
      if (snap.exists()) {
        const data = snap.data();
        const gen = data.generadoEn?.toDate?.();
        if (gen && Date.now() - gen.getTime() < CACHE_HOURS * 3600 * 1000) {
          return {
            agrupaciones: data.agrupaciones || [],
            mensajeAgrupacion: data.mensajeAgrupacion || "",
            analisisRanking: data.analisisRanking || "",
            generadoEn: gen,
            cached: true,
          };
        }
      }
    } catch (e) {
      // Si falla el read (rules, network), generamos fresco
      console.warn("[rankingIA] cache miss:", e.message);
    }
  }

  // Generar fresco
  const result = await analizarRankingConGroq(rankingData);

  // Intentar cachear (si falla por rules, no rompe la UI)
  try {
    await setDoc(ref, {
      ...result,
      generadoEn: serverTimestamp(),
    });
  } catch (e) {
    console.warn("[rankingIA] no se pudo cachear:", e.message);
  }

  return { ...result, generadoEn: new Date(), cached: false };
}
