/* ============================================================
   Helpers de formato y agrupación (sin dependencias).
   ============================================================ */

/** Iniciales de un nombre: "Banco Ganadero" -> "BG" */
export const initials = (name = '') =>
  name
    .replace(/[^A-Za-zÁÉÍÓÚÜÑáéíóúüñ ]/g, '')
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0])
    .join('')
    .toUpperCase();

/** Número con separador de miles boliviano: 8400 -> "8.400" */
export const fmt = (n) => Number(n).toLocaleString('es-BO');

/** Agrupa un array por una clave: groupBy(arr, 'rubro') */
export const groupBy = (arr, key) =>
  arr.reduce((map, item) => {
    (map[item[key]] ??= []).push(item);
    return map;
  }, {});
