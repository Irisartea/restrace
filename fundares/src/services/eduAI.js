/* ============================================================
   Fundares · services/eduAI.js
   ------------------------------------------------------------
   Orquesta la generación y persistencia de contenido IA.
   Lecciones + tips se generan en una sola llamada a Groq y se
   guardan juntos en `leccionesIA/{empresaId}`.

   Funciones expuestas:
   - getLeccionesEmpresa(empresaId, ctx)
       → si existe doc, lo devuelve (cached)
       → si no, llama a Groq, guarda, devuelve
   - regenerarLecciones(empresaId, ctx)
       → fuerza regeneración (botón "Actualizar")
   ============================================================ */

import { doc, getDoc, setDoc, serverTimestamp } from "firebase/firestore";
import { db } from "../lib/firebase";
import { generarLeccionesConGroq } from "../lib/groq";

export async function getLeccionesEmpresa(empresaId, ctx) {
  const ref = doc(db, "leccionesIA", empresaId);
  const snap = await getDoc(ref);

  if (snap.exists()) {
    const data = snap.data();
    return {
      lecciones: data.lecciones || [],
      tips: data.tips || [],
      generadoEn: data.generadoEn?.toDate?.() || null,
      cached: true,
    };
  }

  return await regenerarLecciones(empresaId, ctx);
}

export async function regenerarLecciones(empresaId, ctx) {
  const { lecciones, tips } = await generarLeccionesConGroq(ctx);

  const ref = doc(db, "leccionesIA", empresaId);
  await setDoc(ref, {
    empresaId,
    empresaNombre: ctx.empresa.nombre,
    lecciones,
    tips,
    generadoEn: serverTimestamp(),
    fechaCreacion: serverTimestamp(),
    fechaActualizacion: serverTimestamp(),
  });

  return {
    lecciones,
    tips,
    generadoEn: new Date(),
    cached: false,
  };
}
