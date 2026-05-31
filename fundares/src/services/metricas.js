/* ============================================================
   Fundares · services/metricas.js
   ------------------------------------------------------------
   Cálculo de métricas desde entregas + materiales. Usa la
   fórmula oficial de la spec:

     filtro: cancelado==false, estado=="aprobado", pesoKg>0
     totalKg       = Σ pesoKg
     totalCo2      = Σ (pesoKg × material.factorCo2)
     totalAgua     = Σ (pesoKg × material.factorAgua)
     valorEstimado = Σ (pesoKg × material.precioKg)

   Todas las funciones reciben datos YA filtrados desde
   firestore.js — acá solo agrupamos y sumamos. Así el día
   que migremos a una colección precomputada (metricasImpacto),
   solo cambia firestore.js, no este archivo.
   ============================================================ */

/* ----------- helpers ----------- */

/** Sumas seguras: si el material no existe, asume factor 0. */
function impactoDeEntrega(entrega, materialesMap) {
  const m = materialesMap.get(entrega.materialId);
  const peso = entrega.pesoKg;
  return {
    kg: peso,
    co2: peso * (m?.factorCo2 || 0),
    agua: peso * (m?.factorAgua || 0),
    valor: peso * (m?.precioKg || 0),
  };
}

/** "2026-03" para una entrega de marzo 2026. */
function monthKey(fecha) {
  if (!(fecha instanceof Date)) return "0000-00";
  const y = fecha.getFullYear();
  const m = String(fecha.getMonth() + 1).padStart(2, "0");
  return `${y}-${m}`;
}

/* ============================================================
   AGREGADO GLOBAL
   ============================================================ */

export function calcularTotales(entregas, materialesMap) {
  const totales = {
    kg: 0,
    co2: 0,
    agua: 0,
    valor: 0,
    entregas: entregas.length,
  };
  for (const e of entregas) {
    const i = impactoDeEntrega(e, materialesMap);
    totales.kg += i.kg;
    totales.co2 += i.co2;
    totales.agua += i.agua;
    totales.valor += i.valor;
  }
  return totales;
}

/* ============================================================
   POR MES
   ------------------------------------------------------------
   Devuelve los últimos N meses, rellenando los vacíos con 0.
   Útil para charts: nunca hay "huecos" en el eje X.
   ============================================================ */

export function calcularPorMes(entregas, materialesMap, ultimosMeses = 12) {
  const buckets = new Map(); // monthKey → { kg, co2, agua, valor, entregas }

  for (const e of entregas) {
    const key = monthKey(e.fechaEntrega);
    if (!buckets.has(key)) {
      buckets.set(key, { kg: 0, co2: 0, agua: 0, valor: 0, entregas: 0 });
    }
    const b = buckets.get(key);
    const i = impactoDeEntrega(e, materialesMap);
    b.kg += i.kg;
    b.co2 += i.co2;
    b.agua += i.agua;
    b.valor += i.valor;
    b.entregas++;
  }

  // Construir array de últimos N meses contando desde hoy
  const ahora = new Date();
  const resultado = [];
  for (let i = ultimosMeses - 1; i >= 0; i--) {
    const d = new Date(ahora.getFullYear(), ahora.getMonth() - i, 1);
    const key = monthKey(d);
    const b = buckets.get(key) || {
      kg: 0,
      co2: 0,
      agua: 0,
      valor: 0,
      entregas: 0,
    };
    resultado.push({
      key,
      mes: d.toLocaleString("es", { month: "short" }),
      anio: d.getFullYear(),
      ...b,
    });
  }
  return resultado;
}

/* ============================================================
   POR MATERIAL
   ============================================================ */

export function calcularPorMaterial(entregas, materialesMap) {
  const buckets = new Map();
  for (const e of entregas) {
    if (!buckets.has(e.materialId)) {
      buckets.set(e.materialId, {
        materialId: e.materialId,
        materialNombre: e.materialNombre,
        kg: 0,
        co2: 0,
        agua: 0,
        valor: 0,
        entregas: 0,
      });
    }
    const b = buckets.get(e.materialId);
    const i = impactoDeEntrega(e, materialesMap);
    b.kg += i.kg;
    b.co2 += i.co2;
    b.agua += i.agua;
    b.valor += i.valor;
    b.entregas++;
  }
  return [...buckets.values()].sort((a, b) => b.kg - a.kg);
}

/* ============================================================
   POR SUCURSAL
   ============================================================ */

export function calcularPorSucursal(entregas, materialesMap) {
  const buckets = new Map();
  for (const e of entregas) {
    const id = e.sucursalId || "sin-sucursal";
    if (!buckets.has(id)) {
      buckets.set(id, {
        sucursalId: id,
        sucursalNombre: e.sucursalNombre || "(Sin sucursal)",
        empresaId: e.empresaId,
        kg: 0,
        co2: 0,
        agua: 0,
        valor: 0,
        entregas: 0,
      });
    }
    const b = buckets.get(id);
    const i = impactoDeEntrega(e, materialesMap);
    b.kg += i.kg;
    b.co2 += i.co2;
    b.agua += i.agua;
    b.valor += i.valor;
    b.entregas++;
  }
  return [...buckets.values()].sort((a, b) => b.kg - a.kg);
}

/* ============================================================
   POR EMPRESA  (para rankings globales)
   ============================================================ */

export function calcularPorEmpresa(entregas, materialesMap) {
  const buckets = new Map();
  for (const e of entregas) {
    if (!buckets.has(e.empresaId)) {
      buckets.set(e.empresaId, {
        empresaId: e.empresaId,
        empresaNombre: e.empresaNombre,
        kg: 0,
        co2: 0,
        agua: 0,
        valor: 0,
        entregas: 0,
      });
    }
    const b = buckets.get(e.empresaId);
    const i = impactoDeEntrega(e, materialesMap);
    b.kg += i.kg;
    b.co2 += i.co2;
    b.agua += i.agua;
    b.valor += i.valor;
    b.entregas++;
  }
  return [...buckets.values()].sort((a, b) => b.kg - a.kg);
}

/* ============================================================
   EQUIVALENCIAS DE IMPACTO  (storytelling)
   ------------------------------------------------------------
   Convierte CO₂ evitado en cosas tangibles. Usamos factores
   conservadores citados públicamente; ajustar si tu equipo
   tiene fuente oficial distinta.
   ============================================================ */

export function equivalenciasCO2(toneladasCo2) {
  return {
    arboles: Math.round(toneladasCo2 * 45), // ~22kg CO₂ por árbol/año
    autosOffYear: Math.round(toneladasCo2 / 4.6), // un auto promedio emite ~4.6 T/año
    vuelosBaCru: Math.round(toneladasCo2 / 0.25), // vuelo corto ~250kg CO₂
  };
}
