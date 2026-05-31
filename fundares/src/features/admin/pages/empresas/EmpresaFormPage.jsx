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
  getEmpresa,
  crearEmpresa,
  actualizarEmpresa,
} from "../../../../services/firestore";

const EmpresaFormSchema = z.object({
  nombre: z.string().min(2, "Mínimo 2 caracteres"),
  rubro: z.string().min(2, "Indicá el rubro"),
  ciudad: z.string().min(2, "Indicá la ciudad"),
  direccionPrincipal: z.string().optional().default(""),
  contactoNombre: z.string().optional().default(""),
  contactoCorreo: z
    .string()
    .email("Email inválido")
    .optional()
    .or(z.literal("")),
  contactoTelefono: z.string().optional().default(""),
  cantidadEmpleados: z.coerce.number().int().min(0, "No puede ser negativo"),
  activa: z.boolean().default(true),
});

const VALORES_INICIALES = {
  nombre: "",
  rubro: "",
  ciudad: "",
  direccionPrincipal: "",
  contactoNombre: "",
  contactoCorreo: "",
  contactoTelefono: "",
  cantidadEmpleados: 0,
  activa: true,
};

export default function EmpresaFormPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEdit = !!id;

  const { values, errors, setField, validate, reset } = useFormState({
    initialValues: VALORES_INICIALES,
    schema: EmpresaFormSchema,
  });

  const [loadingDoc, setLoadingDoc] = useState(isEdit);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState(null);

  // Cargar empresa si es edición
  useEffect(() => {
    if (!isEdit) return;
    let cancel = false;
    (async () => {
      try {
        const empresa = await getEmpresa(id);
        if (cancel || !empresa) {
          if (!cancel) {
            alert("No encontramos esa empresa.");
            navigate("/admin/empresas");
          }
          return;
        }
        reset({
          nombre: empresa.nombre,
          rubro: empresa.rubro,
          ciudad: empresa.ciudad,
          direccionPrincipal: empresa.direccionPrincipal,
          contactoNombre: empresa.contactoNombre,
          contactoCorreo: empresa.contactoCorreo,
          contactoTelefono: empresa.contactoTelefono,
          cantidadEmpleados: empresa.cantidadEmpleados,
          activa: empresa.activa,
        });
      } catch (e) {
        console.error("[empresa-form]", e);
        if (!cancel) {
          alert("No pudimos cargar la empresa.");
          navigate("/admin/empresas");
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
        await actualizarEmpresa(id, values);
      } else {
        await crearEmpresa(values);
      }
      navigate("/admin/empresas");
    } catch (err) {
      console.error("[empresa-form] save:", err);
      setSaveError(err.message || "No pudimos guardar la empresa.");
    } finally {
      setSaving(false);
    }
  };

  if (loadingDoc) {
    return <FormShell title="Cargando…" backTo="/admin/empresas" />;
  }

  return (
    <FormShell
      title={isEdit ? "Editar empresa" : "Nueva empresa"}
      subtitle={
        isEdit
          ? "Modificá los datos de la empresa"
          : "Datos de la nueva empresa aliada"
      }
      backTo="/admin/empresas"
    >
      <form onSubmit={onSubmit} className="form" noValidate>
        <FormSection title="Datos principales">
          <FormRow>
            <FormField
              label="Nombre"
              name="nombre"
              required
              value={values.nombre}
              onChange={(v) => setField("nombre", v)}
              error={errors.nombre}
              placeholder="Banco Sol S.A."
            />
            <FormField
              label="Rubro"
              name="rubro"
              required
              value={values.rubro}
              onChange={(v) => setField("rubro", v)}
              error={errors.rubro}
              placeholder="Banca, Alimentos, Manufactura…"
              hint="Texto libre. La IA agrupa rubros similares en el ranking."
            />
          </FormRow>
          <FormRow>
            <FormField
              label="Ciudad"
              name="ciudad"
              required
              value={values.ciudad}
              onChange={(v) => setField("ciudad", v)}
              error={errors.ciudad}
              placeholder="Santa Cruz"
            />
            <FormField
              label="Cantidad de empleados"
              name="cantidadEmpleados"
              type="number"
              min="0"
              required
              value={values.cantidadEmpleados}
              onChange={(v) => setField("cantidadEmpleados", v)}
              error={errors.cantidadEmpleados}
              hint="Usado para calcular el IFIR (kg ÷ empleados)"
            />
          </FormRow>
          <FormField
            label="Dirección principal"
            name="direccionPrincipal"
            value={values.direccionPrincipal}
            onChange={(v) => setField("direccionPrincipal", v)}
            placeholder="Av. Banzer #2300"
          />
        </FormSection>

        <FormSection
          title="Contacto"
          hint="Persona responsable de Fundares en la empresa"
        >
          <FormRow>
            <FormField
              label="Nombre del contacto"
              name="contactoNombre"
              value={values.contactoNombre}
              onChange={(v) => setField("contactoNombre", v)}
            />
            <FormField
              label="Teléfono"
              name="contactoTelefono"
              value={values.contactoTelefono}
              onChange={(v) => setField("contactoTelefono", v)}
              placeholder="+591 70000000"
            />
          </FormRow>
          <FormField
            label="Correo del contacto"
            name="contactoCorreo"
            type="email"
            value={values.contactoCorreo}
            onChange={(v) => setField("contactoCorreo", v)}
            error={errors.contactoCorreo}
            placeholder="responsable@empresa.com"
          />
        </FormSection>

        <FormSection title="Estado">
          <FormField
            type="checkbox"
            name="activa"
            label="Empresa activa"
            hint="Si está desmarcada, la empresa no aparece en listados activos"
            value={values.activa}
            onChange={(v) => setField("activa", v)}
          />
        </FormSection>

        {saveError && <div className="form-error-banner">{saveError}</div>}

        <FormActions
          onCancel={() => navigate("/admin/empresas")}
          submitLabel={isEdit ? "Guardar cambios" : "Crear empresa"}
          loading={saving}
        />
      </form>
    </FormShell>
  );
}
