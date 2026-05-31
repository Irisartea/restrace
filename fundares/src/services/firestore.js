/* ============================================================
   Fundares · services/firestore.js
   ------------------------------------------------------------
   Capa única de acceso a Firestore. Cada función:
   - construye query/operación
   - parsea con zod
   - devuelve datos validados o lanza error claro

   Patrón: parseDoc(s) en lecturas, serverTimestamp() en escrituras.
   ============================================================ */

import {
  collection,
  doc,
  getDoc,
  getDocs,
  query,
  where,
  orderBy,
  addDoc,
  setDoc,
  updateDoc,
  deleteDoc,
  serverTimestamp,
} from "firebase/firestore";
import { db } from "../lib/firebase";
import {
  EmpresaSchema,
  SucursalSchema,
  MaterialSchema,
  RecolectorSchema,
  EntregaSchema,
  ReporteSchema,
  VideoEducativoSchema,
  UsuarioSchema,
  parseDoc,
  parseDocs,
} from "../lib/schemas";

/* ============================================================
   EMPRESAS
   ============================================================ */

export async function getEmpresa(empresaId) {
  if (!empresaId) return null;
  const snap = await getDoc(doc(db, "empresas", empresaId));
  return parseDoc(EmpresaSchema, snap);
}

export async function getEmpresas() {
  const qy = query(collection(db, "empresas"), orderBy("nombre"));
  return parseDocs(EmpresaSchema, await getDocs(qy));
}

export async function getEmpresasPorRubro(rubro) {
  if (!rubro) return [];
  const qy = query(
    collection(db, "empresas"),
    where("rubro", "==", rubro),
    orderBy("nombre"),
  );
  return parseDocs(EmpresaSchema, await getDocs(qy));
}

export async function crearEmpresa(data) {
  const ref = await addDoc(collection(db, "empresas"), {
    ...data,
    activa: data.activa ?? true,
    fechaCreacion: serverTimestamp(),
    fechaActualizacion: serverTimestamp(),
  });
  return ref.id;
}

export async function actualizarEmpresa(empresaId, data) {
  await updateDoc(doc(db, "empresas", empresaId), {
    ...data,
    fechaActualizacion: serverTimestamp(),
  });
}

/** Soft delete: marca como inactiva. NO borra el doc. */
export async function desactivarEmpresa(empresaId) {
  await updateDoc(doc(db, "empresas", empresaId), {
    activa: false,
    fechaActualizacion: serverTimestamp(),
  });
}

/** Reactiva una empresa desactivada. */
export async function activarEmpresa(empresaId) {
  await updateDoc(doc(db, "empresas", empresaId), {
    activa: true,
    fechaActualizacion: serverTimestamp(),
  });
}

/* ============================================================
   SUCURSALES
   ============================================================ */

export async function getSucursalesDeEmpresa(empresaId) {
  if (!empresaId) return [];
  const qy = query(
    collection(db, "sucursales"),
    where("empresaId", "==", empresaId),
    where("activa", "==", true),
    orderBy("nombreSucursal"),
  );
  return parseDocs(SucursalSchema, await getDocs(qy));
}

export async function getSucursal(sucursalId) {
  if (!sucursalId) return null;
  const snap = await getDoc(doc(db, "sucursales", sucursalId));
  return parseDoc(SucursalSchema, snap);
}

export async function crearSucursal(data) {
  const ref = await addDoc(collection(db, "sucursales"), {
    ...data,
    activa: data.activa ?? true,
    fechaCreacion: serverTimestamp(),
    fechaActualizacion: serverTimestamp(),
  });
  return ref.id;
}

export async function actualizarSucursal(sucursalId, data) {
  await updateDoc(doc(db, "sucursales", sucursalId), {
    ...data,
    fechaActualizacion: serverTimestamp(),
  });
}

/** Borrado físico — las sucursales se pueden eliminar limpiamente. */
export async function eliminarSucursal(sucursalId) {
  await deleteDoc(doc(db, "sucursales", sucursalId));
}

/* ============================================================
   MATERIALES
   ============================================================ */

export async function getMateriales() {
  const qy = query(collection(db, "materiales"), orderBy("nombre"));
  return parseDocs(MaterialSchema, await getDocs(qy));
}

export async function getMaterial(materialId) {
  if (!materialId) return null;
  const snap = await getDoc(doc(db, "materiales", materialId));
  return parseDoc(MaterialSchema, snap);
}

/** Map<materialId, MaterialModel> para joins rápidos en métricas. */
export async function getMaterialesMap() {
  const lista = await getMateriales();
  return new Map(lista.map((m) => [m.id, m]));
}

export async function crearMaterial(data) {
  const ref = await addDoc(collection(db, "materiales"), {
    ...data,
    activo: data.activo ?? true,
    fechaCreacion: serverTimestamp(),
    fechaActualizacion: serverTimestamp(),
  });
  return ref.id;
}

export async function actualizarMaterial(materialId, data) {
  await updateDoc(doc(db, "materiales", materialId), {
    ...data,
    fechaActualizacion: serverTimestamp(),
  });
}

export async function desactivarMaterial(materialId) {
  await updateDoc(doc(db, "materiales", materialId), {
    activo: false,
    fechaActualizacion: serverTimestamp(),
  });
}

export async function activarMaterial(materialId) {
  await updateDoc(doc(db, "materiales", materialId), {
    activo: true,
    fechaActualizacion: serverTimestamp(),
  });
}

/* ============================================================
   RECOLECTORES
   ============================================================ */

export async function getRecolectores() {
  const qy = query(collection(db, "recolectores"), orderBy("nombre"));
  return parseDocs(RecolectorSchema, await getDocs(qy));
}

export async function getRecolector(recolectorId) {
  if (!recolectorId) return null;
  const snap = await getDoc(doc(db, "recolectores", recolectorId));
  return parseDoc(RecolectorSchema, snap);
}

export async function crearRecolector(data) {
  // data.usuarioId debe ser el UID que viene de Auth (pegado por admin)
  const ref = await addDoc(collection(db, "recolectores"), {
    ...data,
    activo: data.activo ?? true,
    puntosCalidad: data.puntosCalidad ?? 0,
    rachaDias: data.rachaDias ?? 0,
    fechaCreacion: serverTimestamp(),
    fechaActualizacion: serverTimestamp(),
  });
  return ref.id;
}

export async function actualizarRecolector(recolectorId, data) {
  await updateDoc(doc(db, "recolectores", recolectorId), {
    ...data,
    fechaActualizacion: serverTimestamp(),
  });
}

export async function desactivarRecolector(recolectorId) {
  await updateDoc(doc(db, "recolectores", recolectorId), {
    activo: false,
    fechaActualizacion: serverTimestamp(),
  });
}

export async function activarRecolector(recolectorId) {
  await updateDoc(doc(db, "recolectores", recolectorId), {
    activo: true,
    fechaActualizacion: serverTimestamp(),
  });
}

/* ============================================================
   USUARIOS  (para cuentas empresa)
   ============================================================ */

export async function getUsuariosPorRol(rol) {
  const qy = query(
    collection(db, "usuarios"),
    where("rol", "==", rol),
    orderBy("nombre"),
  );
  return parseDocs(UsuarioSchema, await getDocs(qy));
}

export async function getUsuario(uid) {
  if (!uid) return null;
  const snap = await getDoc(doc(db, "usuarios", uid));
  return parseDoc(UsuarioSchema, snap);
}

/**
 * Crea un doc en usuarios/{uid}. El UID viene de Firebase Auth
 * (creado manualmente por admin en Firebase Console).
 */
export async function crearUsuario(uid, data) {
  await setDoc(doc(db, "usuarios", uid), {
    ...data,
    activo: data.activo ?? true,
    fechaCreacion: serverTimestamp(),
    fechaActualizacion: serverTimestamp(),
  });
}

export async function actualizarUsuario(uid, data) {
  await updateDoc(doc(db, "usuarios", uid), {
    ...data,
    fechaActualizacion: serverTimestamp(),
  });
}

/** Soft delete: desactiva pero no borra. */
export async function desactivarUsuario(uid) {
  await updateDoc(doc(db, "usuarios", uid), {
    activo: false,
    fechaActualizacion: serverTimestamp(),
  });
}

export async function activarUsuario(uid) {
  await updateDoc(doc(db, "usuarios", uid), {
    activo: true,
    fechaActualizacion: serverTimestamp(),
  });
}

/* ============================================================
   ENTREGAS
   ============================================================ */

export async function getEntregasValidasDeEmpresa(empresaId) {
  if (!empresaId) return [];
  const qy = query(
    collection(db, "entregas"),
    where("empresaId", "==", empresaId),
    where("cancelado", "==", false),
    orderBy("fechaEntrega", "desc"),
  );
  const entregas = parseDocs(EntregaSchema, await getDocs(qy));
  return entregas.filter((e) => e.estado === "aprobado" && e.pesoKg > 0);
}

export async function getTodasEntregasValidas() {
  const qy = query(
    collection(db, "entregas"),
    where("cancelado", "==", false),
    orderBy("fechaEntrega", "desc"),
  );
  const entregas = parseDocs(EntregaSchema, await getDocs(qy));
  return entregas.filter((e) => e.estado === "aprobado" && e.pesoKg > 0);
}

export async function getEntregasDeRecolector(recolectorId) {
  if (!recolectorId) return [];
  const qy = query(
    collection(db, "entregas"),
    where("recolectorId", "==", recolectorId),
    orderBy("fechaEntrega", "desc"),
  );
  return parseDocs(EntregaSchema, await getDocs(qy));
}

export async function cancelarEntrega(entregaId, motivo) {
  if (!entregaId) throw new Error("entregaId requerido");
  await updateDoc(doc(db, "entregas", entregaId), {
    cancelado: true,
    estado: "cancelado",
    motivoCancelacion: motivo || "Sin motivo especificado",
    fechaActualizacion: serverTimestamp(),
  });
}

/* ============================================================
   REPORTES (informes formales por empresa)
   ============================================================ */

export async function getReportes() {
  const qy = query(
    collection(db, "reportes"),
    orderBy("anio", "desc"),
    orderBy("mes", "desc"),
  );
  return parseDocs(ReporteSchema, await getDocs(qy));
}

export async function getReportesDeEmpresa(empresaId) {
  if (!empresaId) return [];
  const qy = query(
    collection(db, "reportes"),
    where("empresaId", "==", empresaId),
    orderBy("anio", "desc"),
    orderBy("mes", "desc"),
  );
  return parseDocs(ReporteSchema, await getDocs(qy));
}

export async function getReporte(reporteId) {
  if (!reporteId) return null;
  const snap = await getDoc(doc(db, "reportes", reporteId));
  return parseDoc(ReporteSchema, snap);
}

export async function crearReporte(data) {
  const ref = await addDoc(collection(db, "reportes"), {
    ...data,
    estado: data.estado ?? "borrador",
    fechaGeneracion: serverTimestamp(),
    fechaCreacion: serverTimestamp(),
    fechaActualizacion: serverTimestamp(),
  });
  return ref.id;
}

export async function actualizarReporte(reporteId, data) {
  await updateDoc(doc(db, "reportes", reporteId), {
    ...data,
    fechaActualizacion: serverTimestamp(),
  });
}

export async function eliminarReporte(reporteId) {
  await deleteDoc(doc(db, "reportes", reporteId));
}

/* ============================================================
   VIDEOS EDUCATIVOS
   ============================================================ */

export async function getVideosEducativos({ rubro } = {}) {
  const qy = query(
    collection(db, "videosEducativos"),
    where("activo", "==", true),
    orderBy("orden", "asc"),
  );
  const videos = parseDocs(VideoEducativoSchema, await getDocs(qy));
  if (!rubro) return videos;
  return videos.filter(
    (v) => v.rubrosObjetivo.length === 0 || v.rubrosObjetivo.includes(rubro),
  );
}
