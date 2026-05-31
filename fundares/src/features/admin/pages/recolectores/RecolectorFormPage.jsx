import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { z } from "zod";
import {
  FormShell,
  FormSection,
  FormField,
  FormRow,
  FormActions,
} from "../../../../components/admin/FormParts";
import { useFormState } from "../../../../hooks/useFormState";
import {
  getRecolector,
  crearRecolector,
  actualizarRecolector,
  crearUsuario,
  getUsuario,
} from "../../../../services/firestore";

/**
 * Form de recolector. Flujo de creación (sin Cloud Functions):
 *
 *   1. Admin va a Firebase Console → Authentication → Add User
 *   2. Crea email + password
 *   3. Copia el UID generado
 *   4. Vuelve acá, pega el UID + datos del recolector
 *   5. Al guardar:
 *      - Se crea el doc en `recolectores/{newId}` con usuarioId = UID
 *      - Se crea el doc en `usuarios/{UID}` con rol="recolector" y recolectorId
 *
 * En edición no se permite cambiar el UID porque es la llave estable.
 */
const RecolectorCreateSchema = z.object({
  // UID solo se exige al crear
  usuarioId: z.string().min(20, "El UID de Authentication parece muy corto"),
  correo: z.string().email("Email inválido"),
  nombre: z.string().min(2, "Mínimo 2 caracteres"),
  telefono: z.string().optional().default(""),
  genero: z.string().optional().default(""),
  edad: z.coerce.number().int().min(0, "No puede ser negativo"),
  activo: z.boolean().default(true),
});

const RecolectorEditSchema = z.object({
  nombre: z.string().min(2, "Mínimo 2 caracteres"),
  telefono: z.string().optional().default(""),
  genero: z.string().optional().default(""),
  edad: z.coerce.number().int().min(0, "No puede ser negativo"),
  activo: z.boolean().default(true),
});

const VALORES_INICIALES = {
  usuarioId: "",
  correo: "",
  nombre: "",
  telefono: "",
  genero: "",
  edad: 0,
  activo: true,
};

const GENEROS = [
  { value: "Femenino", label: "Femenino" },
  { value: "Masculino", label: "Masculino" },
  { value: "Otro", label: "Otro" },
  { value: "Prefiere no decir", label: "Prefiere no decir" },
];

export default function RecolectorFormPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEdit = !!id;

  const { values, errors, setField, validate, reset } = useFormState({
    initialValues: VALORES_INICIALES,
    schema: isEdit ? RecolectorEditSchema : RecolectorCreateSchema,
  });

  const [loadingDoc, setLoadingDoc] = useState(isEdit);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState(null);

  useEffect(() => {
    if (!isEdit) return;
    let cancel = false;
    (async () => {
      try {
        const r = await getRecolector(id);
        if (cancel || !r) {
          if (!cancel) {
            alert("No encontramos el recolector.");
            navigate("/admin/recolectores");
          }
          return;
        }
        reset({
          usuarioId: r.usuarioId, // visible pero no editable
          correo: "", // no lo cargamos en edit, se gestiona en cuenta
          nombre: r.nombre,
          telefono: r.telefono,
          genero: r.genero,
          edad: r.edad,
          activo: r.activo,
        });
      } catch (e) {
        console.error(e);
        if (!cancel) {
          alert("Error al cargar.");
          navigate("/admin/recolectores");
        }
      } finally {
        if (!cancel) setLoadingDoc(false);
      }
    })();
    return () => {
      cancel = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const onSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;
    setSaving(true);
    setSaveError(null);
    try {
      if (isEdit) {
        const { usuarioId, correo, ...editable } = values;
        await actualizarRecolector(id, editable);
      } else {
        // 1) Verificar que el UID no tenga ya un doc en usuarios
        const existe = await getUsuario(values.usuarioId);
        if (existe) {
          setSaveError(
            "Ese UID ya está asignado a otro usuario. Verificá en Authentication.",
          );
          setSaving(false);
          return;
        }
        // 2) Crear recolector
        const newId = await crearRecolector({
          usuarioId: values.usuarioId,
          nombre: values.nombre,
          telefono: values.telefono,
          genero: values.genero,
          edad: values.edad,
          activo: values.activo,
        });
        // 3) Crear doc en usuarios/{UID} con rol recolector
        await crearUsuario(values.usuarioId, {
          nombre: values.nombre,
          correo: values.correo,
          rol: "recolector",
          recolectorId: newId,
          empresaId: null,
          activo: values.activo,
        });
      }
      navigate("/admin/recolectores");
    } catch (err) {
      console.error("[recolector-form]", err);
      setSaveError(err.message || "No pudimos guardar.");
    } finally {
      setSaving(false);
    }
  };

  if (loadingDoc)
    return <FormShell title="Cargando…" backTo="/admin/recolectores" />;

  return (
    <FormShell
      title={isEdit ? "Editar recolector" : "Nuevo recolector"}
      subtitle={
        isEdit
          ? "Modificá los datos del recolector"
          : "Asocia un usuario de Authentication con su perfil de recolector"
      }
      backTo="/admin/recolectores"
    >
      <form onSubmit={onSubmit} className="form" noValidate>
        {!isEdit && (
          <FormSection
            title="Cuenta de acceso"
            hint="ANTES de continuar: creá el usuario en Firebase Console → Authentication → Add user. Después copiá el UID generado y pegalo acá."
          >
            <FormField
              label="UID de Authentication"
              name="usuarioId"
              required
              monospace
              value={values.usuarioId}
              onChange={(v) => setField("usuarioId", v.trim())}
              error={errors.usuarioId}
              placeholder="Ej: 7Hb3kZpQwXuYj8a1NfRtMcG2eL5d"
              hint="Pegalo desde Firebase Console → Authentication"
            />
            <FormField
              label="Correo (mismo que usaste en Authentication)"
              name="correo"
              type="email"
              required
              value={values.correo}
              onChange={(v) => setField("correo", v)}
              error={errors.correo}
              placeholder="recolector@fundares.org"
            />
          </FormSection>
        )}

        {isEdit && values.usuarioId && (
          <FormSection title="UID asociado">
            <FormField
              label="UID de Authentication (no editable)"
              name="usuarioId"
              monospace
              disabled
              value={values.usuarioId}
              onChange={() => {}}
              hint="Este UID está vinculado a Firebase Authentication y no se puede modificar."
            />
          </FormSection>
        )}

        <FormSection title="Datos personales">
          <FormRow>
            <FormField
              label="Nombre completo"
              name="nombre"
              required
              value={values.nombre}
              onChange={(v) => setField("nombre", v)}
              error={errors.nombre}
              placeholder="Karla Cárdenas"
            />
            <FormField
              label="Teléfono"
              name="telefono"
              value={values.telefono}
              onChange={(v) => setField("telefono", v)}
              placeholder="+591 70000000"
            />
          </FormRow>
          <FormRow>
            <FormField
              label="Género"
              name="genero"
              type="select"
              options={GENEROS}
              value={values.genero}
              onChange={(v) => setField("genero", v)}
              error={errors.genero}
            />
            <FormField
              label="Edad"
              name="edad"
              type="number"
              min="0"
              required
              value={values.edad}
              onChange={(v) => setField("edad", v)}
              error={errors.edad}
            />
          </FormRow>
        </FormSection>

        <FormSection title="Estado">
          <FormField
            type="checkbox"
            name="activo"
            label="Recolector activo"
            hint="Si está desmarcado, no puede registrar nuevas entregas"
            value={values.activo}
            onChange={(v) => setField("activo", v)}
          />
        </FormSection>

        {saveError && <div className="form-error-banner">{saveError}</div>}

        <FormActions
          onCancel={() => navigate("/admin/recolectores")}
          submitLabel={isEdit ? "Guardar cambios" : "Crear recolector"}
          loading={saving}
        />
      </form>
    </FormShell>
  );
}
