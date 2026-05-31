import { useEffect, useState, useMemo } from "react";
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
import { useCollection } from "../../../../hooks/useCollection";
import {
  getEmpresas,
  crearUsuario,
  actualizarUsuario,
  getUsuario,
} from "../../../../services/firestore";

const CuentaCreateSchema = z.object({
  uid: z.string().min(20, "El UID parece muy corto"),
  nombre: z.string().min(2, "Mínimo 2 caracteres"),
  correo: z.string().email("Email inválido"),
  empresaId: z.string().min(1, "Asigná una empresa"),
  activo: z.boolean().default(true),
});

const CuentaEditSchema = z.object({
  nombre: z.string().min(2, "Mínimo 2 caracteres"),
  correo: z.string().email("Email inválido"),
  empresaId: z.string().min(1, "Asigná una empresa"),
  activo: z.boolean().default(true),
});

const VALORES_INICIALES = {
  uid: "",
  nombre: "",
  correo: "",
  empresaId: "",
  activo: true,
};

export default function CuentaEmpresaFormPage() {
  const { uid: paramUid } = useParams();
  const navigate = useNavigate();
  const isEdit = !!paramUid;

  const { values, errors, setField, validate, reset } = useFormState({
    initialValues: VALORES_INICIALES,
    schema: isEdit ? CuentaEditSchema : CuentaCreateSchema,
  });

  const [loadingDoc, setLoadingDoc] = useState(isEdit);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState(null);

  // Cargar empresas para el dropdown
  const { data: empresas, loading: lEmp } = useCollection(
    () => getEmpresas(),
    [],
  );
  const empresaOptions = useMemo(
    () =>
      (empresas || [])
        .filter((e) => e.activa)
        .map((e) => ({ value: e.id, label: e.nombre })),
    [empresas],
  );

  // Cargar usuario si es edit
  useEffect(() => {
    if (!isEdit) return;
    let cancel = false;
    (async () => {
      try {
        const u = await getUsuario(paramUid);
        if (cancel || !u) {
          if (!cancel) {
            alert("No encontramos la cuenta.");
            navigate("/admin/cuentas-empresa");
          }
          return;
        }
        if (u.rol !== "empresa") {
          alert("Esta cuenta no es de tipo empresa.");
          navigate("/admin/cuentas-empresa");
          return;
        }
        reset({
          uid: u.id,
          nombre: u.nombre,
          correo: u.correo,
          empresaId: u.empresaId || "",
          activo: u.activo,
        });
      } catch (e) {
        console.error(e);
        if (!cancel) {
          alert("Error al cargar.");
          navigate("/admin/cuentas-empresa");
        }
      } finally {
        if (!cancel) setLoadingDoc(false);
      }
    })();
    return () => {
      cancel = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [paramUid]);

  const onSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;
    setSaving(true);
    setSaveError(null);
    try {
      if (isEdit) {
        await actualizarUsuario(paramUid, {
          nombre: values.nombre,
          correo: values.correo,
          empresaId: values.empresaId,
          activo: values.activo,
        });
      } else {
        // Verificar que no exista ya un doc con ese UID
        const existe = await getUsuario(values.uid);
        if (existe) {
          setSaveError(
            "Ya existe un usuario con ese UID. Verificá en Authentication.",
          );
          setSaving(false);
          return;
        }
        await crearUsuario(values.uid, {
          nombre: values.nombre,
          correo: values.correo,
          rol: "empresa",
          empresaId: values.empresaId,
          recolectorId: null,
          activo: values.activo,
        });
      }
      navigate("/admin/cuentas-empresa");
    } catch (err) {
      console.error("[cuenta-empresa]", err);
      setSaveError(err.message || "No pudimos guardar.");
    } finally {
      setSaving(false);
    }
  };

  if (loadingDoc || lEmp)
    return <FormShell title="Cargando…" backTo="/admin/cuentas-empresa" />;

  return (
    <FormShell
      title={isEdit ? "Editar cuenta empresa" : "Nueva cuenta empresa"}
      subtitle={
        isEdit
          ? "Modificá los datos de la cuenta"
          : "Asocia un usuario de Authentication con su empresa"
      }
      backTo="/admin/cuentas-empresa"
    >
      <form onSubmit={onSubmit} className="form" noValidate>
        {!isEdit && (
          <FormSection
            title="Cuenta de acceso"
            hint="ANTES de continuar: creá el usuario en Firebase Console → Authentication → Add user. Después copiá el UID y pegalo acá."
          >
            <FormField
              label="UID de Authentication"
              name="uid"
              required
              monospace
              value={values.uid}
              onChange={(v) => setField("uid", v.trim())}
              error={errors.uid}
              placeholder="Ej: 7Hb3kZpQwXuYj8a1NfRtMcG2eL5d"
              hint="Pegalo desde Firebase Console → Authentication"
            />
          </FormSection>
        )}

        {isEdit && (
          <FormSection title="UID asociado">
            <FormField
              label="UID de Authentication (no editable)"
              name="uid"
              monospace
              disabled
              value={values.uid}
              onChange={() => {}}
              hint="Vinculado a Firebase Authentication, no se puede modificar."
            />
          </FormSection>
        )}

        <FormSection title="Datos de la cuenta">
          <FormRow>
            <FormField
              label="Nombre del usuario"
              name="nombre"
              required
              value={values.nombre}
              onChange={(v) => setField("nombre", v)}
              error={errors.nombre}
              placeholder="Encargado de Sostenibilidad"
            />
            <FormField
              label="Correo"
              name="correo"
              type="email"
              required
              value={values.correo}
              onChange={(v) => setField("correo", v)}
              error={errors.correo}
              placeholder="sostenibilidad@empresa.com"
              hint="Mismo que usaste en Authentication"
            />
          </FormRow>
          <FormField
            label="Empresa asignada"
            name="empresaId"
            type="select"
            required
            options={empresaOptions}
            value={values.empresaId}
            onChange={(v) => setField("empresaId", v)}
            error={errors.empresaId}
            placeholder="— Elegí una empresa —"
            hint="Esta cuenta verá solo los datos de esta empresa"
          />
        </FormSection>

        <FormSection title="Estado">
          <FormField
            type="checkbox"
            name="activo"
            label="Cuenta activa"
            hint="Si está desmarcada, el usuario no podrá ingresar al portal"
            value={values.activo}
            onChange={(v) => setField("activo", v)}
          />
        </FormSection>

        {saveError && <div className="form-error-banner">{saveError}</div>}

        <FormActions
          onCancel={() => navigate("/admin/cuentas-empresa")}
          submitLabel={isEdit ? "Guardar cambios" : "Crear cuenta"}
          loading={saving}
        />
      </form>
    </FormShell>
  );
}
