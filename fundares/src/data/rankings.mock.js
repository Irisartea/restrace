/* ============================================================
   DATOS MOCK · forma alineada al schema de Firestore.
   Cada item = vista combinada (RankingEntry):
     empresas.{ idEmpresa, nombre, rubro, ciudad, logoUrl, descripcionCorta }
   + metricasImpacto.{ indiceFundares (IFIR), totalKg, co2Evitado, posicionRanking }

   NOTA: logoUrl y descripcionCorta NO existen aún en la colección
   `empresas` del schema. Hay que agregarlos (ver README). Por ahora
   son placeholders. El ranking se ordena por IFIR del último periodo
   cerrado (idSucursal == null → métrica general de empresa).
   ============================================================ */

/**
 * @typedef {Object} RankingEntry
 * @property {string} idEmpresa
 * @property {string} nombre
 * @property {string} rubro
 * @property {string} ciudad
 * @property {string|null} logoUrl       - placeholder por ahora
 * @property {string} descripcionCorta   - placeholder por ahora
 * @property {number} indiceFundares      - IFIR: kg reciclados / empleado · periodo
 * @property {number} totalKg
 * @property {number} co2Evitado
 * @property {string} grade               - calificación decorativa (A-, B+, ...)
 */

/** @type {RankingEntry[]} */
export const RANKINGS = [
  // --- Alimentos ---
  { idEmpresa: 'e_empacar', nombre: 'Empacar S.A.',    rubro: 'Alimentos', ciudad: 'Santa Cruz', logoUrl: null, indiceFundares: 9.6, totalKg: 8400, co2Evitado: 3108, grade: 'A-', descripcionCorta: 'Empaques sostenibles y reciclaje post-industrial.' },
  { idEmpresa: 'e_pil',     nombre: 'PIL Andina',      rubro: 'Alimentos', ciudad: 'Santa Cruz', logoUrl: null, indiceFundares: 7.2, totalKg: 6100, co2Evitado: 2257, grade: 'B+', descripcionCorta: 'Lácteos · recuperación de cartón y PEBD.' },
  { idEmpresa: 'e_fino',    nombre: 'Industrias Fino', rubro: 'Alimentos', ciudad: 'Santa Cruz', logoUrl: null, indiceFundares: 5.8, totalKg: 4300, co2Evitado: 1591, grade: 'B',  descripcionCorta: 'Aceites · separación de PET y metal.' },
  { idEmpresa: 'e_sofia',   nombre: 'Sofía Ltda.',     rubro: 'Alimentos', ciudad: 'Santa Cruz', logoUrl: null, indiceFundares: 4.9, totalKg: 5200, co2Evitado: 1924, grade: 'B-', descripcionCorta: 'Avícola · programa de cartón corrugado.' },

  // --- Retail ---
  { idEmpresa: 'e_hiper',   nombre: 'Hipermaxi',       rubro: 'Retail',    ciudad: 'Santa Cruz', logoUrl: null, indiceFundares: 8.1, totalKg: 7200, co2Evitado: 2664, grade: 'A',  descripcionCorta: 'Cadena retail · puntos verdes en sucursales.' },
  { idEmpresa: 'e_icnorte', nombre: 'IC Norte',        rubro: 'Retail',    ciudad: 'Santa Cruz', logoUrl: null, indiceFundares: 6.7, totalKg: 5400, co2Evitado: 1998, grade: 'B+', descripcionCorta: 'Supermercados · plástico film y vidrio.' },
  { idEmpresa: 'e_fidalga', nombre: 'Fidalga',         rubro: 'Retail',    ciudad: 'Santa Cruz', logoUrl: null, indiceFundares: 5.3, totalKg: 3800, co2Evitado: 1406, grade: 'B',  descripcionCorta: 'Retail urbano · cartón y orgánicos.' },
  { idEmpresa: 'e_tia',     nombre: 'Tía',             rubro: 'Retail',    ciudad: 'Santa Cruz', logoUrl: null, indiceFundares: 4.0, totalKg: 2900, co2Evitado: 1073, grade: 'C+', descripcionCorta: 'Tiendas de barrio · piloto de separación.' },

  // --- Banca ---
  { idEmpresa: 'e_bsol',    nombre: 'BancoSol',        rubro: 'Banca',     ciudad: 'Santa Cruz', logoUrl: null, indiceFundares: 6.4, totalKg: 3100, co2Evitado: 1147, grade: 'B+', descripcionCorta: 'Banca · papel de oficina y tóner.' },
  { idEmpresa: 'e_bgan',    nombre: 'Banco Ganadero',  rubro: 'Banca',     ciudad: 'Santa Cruz', logoUrl: null, indiceFundares: 5.1, totalKg: 2600, co2Evitado: 962,  grade: 'B',  descripcionCorta: 'Agencias · reciclaje de papel y plástico.' },
  { idEmpresa: 'e_bfie',    nombre: 'Banco FIE',       rubro: 'Banca',     ciudad: 'Santa Cruz', logoUrl: null, indiceFundares: 4.2, totalKg: 1900, co2Evitado: 703,  grade: 'B-', descripcionCorta: 'Microfinanzas · campaña paperless.' },
  { idEmpresa: 'e_beco',    nombre: 'Banco Económico', rubro: 'Banca',     ciudad: 'Santa Cruz', logoUrl: null, indiceFundares: 3.6, totalKg: 1700, co2Evitado: 629,  grade: 'C+', descripcionCorta: 'Oficinas · separación en origen inicial.' },
];
