/* ============================================================
   Fundares · Schemas zod
   ============================================================ */
import { z } from "zod";

const FirestoreDate = z.preprocess((v) => {
  if (v == null) return null;
  if (v instanceof Date) return v;
  if (typeof v?.toDate === "function") return v.toDate();
  if (typeof v === "string" || typeof v === "number") return new Date(v);
  return v;
}, z.date().nullable());

export const RolSchema = z.enum(["admin_fundares", "empresa", "recolector"]);
export const EstadoEntregaSchema = z.enum(["aprobado", "cancelado"]);
export const FuenteRegistroSchema = z.enum(["manual", "ia"]);
export const TipoReporteSchema = z.enum([
  "mensual",
  "trimestral",
  "semestral",
  "anual",
  "especial",
]);
export const EstadoReporteSchema = z.enum([
  "borrador",
  "publicado",
  "archivado",
]);

export const UsuarioSchema = z.object({
  id: z.string(),
  nombre: z.string(),
  correo: z.string().email(),
  rol: RolSchema,
  empresaId: z.string().nullable().optional().default(null),
  recolectorId: z.string().nullable().optional().default(null),
  activo: z.boolean().default(true),
  fechaCreacion: FirestoreDate.optional(),
  fechaActualizacion: FirestoreDate.optional(),
});

export const EmpresaSchema = z.object({
  id: z.string(),
  nombre: z.string(),
  rubro: z.string(),
  ciudad: z.string(),
  direccionPrincipal: z.string().default(""),
  contactoNombre: z.string().default(""),
  contactoCorreo: z.string().default(""),
  contactoTelefono: z.string().default(""),
  cantidadEmpleados: z.coerce.number().int().nonnegative().default(0),
  activa: z.boolean().default(true),
  fechaCreacion: FirestoreDate.optional(),
  fechaActualizacion: FirestoreDate.optional(),
});

export const SucursalSchema = z.object({
  id: z.string(),
  empresaId: z.string(),
  empresaNombre: z.string(),
  nombreSucursal: z.string(),
  ciudad: z.string().default(""),
  direccion: z.string().default(""),
  responsableNombre: z.string().default(""),
  responsableTelefono: z.string().default(""),
  activa: z.boolean().default(true),
  fechaCreacion: FirestoreDate.optional(),
  fechaActualizacion: FirestoreDate.optional(),
});

export const MaterialSchema = z.object({
  id: z.string(),
  nombre: z.string(),
  unidad: z.string().default("kg"),
  factorCo2: z.coerce.number().default(0),
  factorAgua: z.coerce.number().default(0),
  precioKg: z.coerce.number().default(0),
  activo: z.boolean().default(true),
  fechaCreacion: FirestoreDate.optional(),
  fechaActualizacion: FirestoreDate.optional(),
});

export const RecolectorSchema = z.object({
  id: z.string(),
  usuarioId: z.string(),
  nombre: z.string(),
  telefono: z.string().default(""),
  genero: z.string().default(""),
  edad: z.coerce.number().int().nonnegative().default(0),
  activo: z.boolean().default(true),
  puntosCalidad: z.coerce.number().default(0),
  rachaDias: z.coerce.number().int().default(0),
  fechaCreacion: FirestoreDate.optional(),
  fechaActualizacion: FirestoreDate.optional(),
});

export const EntregaSchema = z.object({
  id: z.string(),
  recolectorId: z.string(),
  recolectorNombre: z.string(),
  empresaId: z.string(),
  empresaNombre: z.string(),
  sucursalId: z.string().default(""),
  sucursalNombre: z.string().default(""),
  materialId: z.string(),
  materialNombre: z.string(),
  pesoKg: z.coerce.number().nonnegative(),
  fotoUrl: z.string().nullable().optional().default(null),
  observacion: z.string().nullable().optional().default(null),
  fuenteRegistro: FuenteRegistroSchema.default("manual"),
  procesadoPorIa: z.boolean().default(false),
  textoExtraido: z.string().nullable().optional().default(null),
  confianzaIa: z.coerce.number().nullable().optional().default(null),
  estado: EstadoEntregaSchema.default("aprobado"),
  cancelado: z.boolean().default(false),
  motivoCancelacion: z.string().nullable().optional().default(null),
  fechaEntrega: FirestoreDate,
  fechaCreacion: FirestoreDate.optional(),
  fechaActualizacion: FirestoreDate.optional(),
  editableHasta: FirestoreDate.optional(),
});

export const ReporteSchema = z.object({
  id: z.string(),
  empresaId: z.string(),
  empresaNombre: z.string(),
  titulo: z.string(),
  descripcion: z.string().default(""),
  tipoReporte: TipoReporteSchema,
  periodo: z.string().default(""),
  mes: z.coerce.number().int().min(0).max(12).default(0),
  anio: z.coerce.number().int().default(new Date().getFullYear()),
  totalKg: z.coerce.number().default(0),
  totalEntregas: z.coerce.number().int().default(0),
  totalCo2: z.coerce.number().default(0),
  totalAgua: z.coerce.number().default(0),
  valorEstimado: z.coerce.number().default(0),
  conclusiones: z.string().default(""),
  recomendaciones: z.string().default(""),
  estado: EstadoReporteSchema.default("borrador"),
  fechaGeneracion: FirestoreDate.optional(),
  fechaCreacion: FirestoreDate.optional(),
  fechaActualizacion: FirestoreDate.optional(),
});

/** Colección NUEVA: videos educativos curados por admin. */
export const VideoEducativoSchema = z.object({
  id: z.string(),
  titulo: z.string(),
  descripcion: z.string().default(""),
  youtubeId: z.string(),
  miniaturaUrl: z.string().default(""),
  duracionSeg: z.coerce.number().int().nonnegative().default(0),
  categorias: z.array(z.string()).default([]),
  rubrosObjetivo: z.array(z.string()).default([]),
  orden: z.coerce.number().int().default(0),
  activo: z.boolean().default(true),
  fechaCreacion: FirestoreDate.optional(),
  fechaActualizacion: FirestoreDate.optional(),
});

export function parseDoc(schema, snap) {
  if (!snap.exists?.()) return null;
  const raw = { id: snap.id, ...snap.data() };
  const result = schema.safeParse(raw);
  if (!result.success) {
    console.error(
      `[schema] Doc inválido en ${snap.ref?.path ?? "?"}:`,
      result.error.format(),
    );
    return null;
  }
  return result.data;
}

export function parseDocs(schema, qsnap) {
  return qsnap.docs.map((d) => parseDoc(schema, d)).filter(Boolean);
}
