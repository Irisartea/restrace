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
  getMaterial,
  crearMaterial,
  actualizarMaterial,
} from "../../../../services/firestore";

const MaterialFormSchema = z.object({
  nombre: z.string().min(2, "Mínimo 2 caracteres"),
  unidad: z.string().min(1, "Indicá la unidad"),
  factorCo2: z.coerce.number().min(0, "No puede ser negativo"),
  factorAgua: z.coerce.number().min(0, "No puede ser negativo"),
  precioKg: z.coerce.number().min(0, "No puede ser negativo"),
  activo: z.boolean().default(true),
});

const VALORES_INICIALES = {
  nombre: "",
  unidad: "kg",
  factorCo2: 0,
  factorAgua: 0,
  precioKg: 0,
  activo: true,
};

const UNIDADES = [
  { value: "kg", label: "Kilogramos (kg)" },
  { value: "g", label: "Gramos (g)" },
  { value: "tn", label: "Toneladas (tn)" },
  { value: "lb", label: "Libras (lb)" },
];

export default function MaterialFormPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEdit = !!id;

  const { values, errors, setField, validate, reset } = useFormState({
    initialValues: VALORES_INICIALES,
    schema: MaterialFormSchema,
  });

  const [loadingDoc, setLoadingDoc] = useState(isEdit);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState(null);

  useEffect(() => {
    if (!isEdit) return;
    let cancel = false;
    (async () => {
      try {
        const m = await getMaterial(id);
        if (cancel || !m) {
          if (!cancel) {
            alert("No encontramos el material.");
            navigate("/admin/materiales");
          }
          return;
        }
        reset({
          nombre: m.nombre,
          unidad: m.unidad,
          factorCo2: m.factorCo2,
          factorAgua: m.factorAgua,
          precioKg: m.precioKg,
          activo: m.activo,
        });
      } catch (e) {
        console.error(e);
        if (!cancel) {
          alert("Error al cargar.");
          navigate("/admin/materiales");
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
      if (isEdit) await actualizarMaterial(id, values);
      else await crearMaterial(values);
      navigate("/admin/materiales");
    } catch (err) {
      setSaveError(err.message || "No pudimos guardar.");
    } finally {
      setSaving(false);
    }
  };

  if (loadingDoc)
    return <FormShell title="Cargando…" backTo="/admin/materiales" />;

  return (
    <FormShell
      title={isEdit ? "Editar material" : "Nuevo material"}
      subtitle="Tipo de residuo reciclable y sus factores ambientales"
      backTo="/admin/materiales"
    >
      <form onSubmit={onSubmit} className="form" noValidate>
        <FormSection title="Identificación">
          <FormRow>
            <FormField
              label="Nombre del material"
              name="nombre"
              required
              value={values.nombre}
              onChange={(v) => setField("nombre", v)}
              error={errors.nombre}
              placeholder="Plástico PET, Cartón corrugado…"
            />
            <FormField
              label="Unidad de medida"
              name="unidad"
              type="select"
              required
              options={UNIDADES}
              value={values.unidad}
              onChange={(v) => setField("unidad", v)}
              error={errors.unidad}
            />
          </FormRow>
        </FormSection>

        <FormSection
          title="Factores de impacto"
          hint="Multiplicadores usados para calcular el impacto ambiental por kg recolectado"
        >
          <FormRow>
            <FormField
              label="Factor CO₂ (kg CO₂ evitado por kg)"
              name="factorCo2"
              type="number"
              step="0.01"
              min="0"
              value={values.factorCo2}
              onChange={(v) => setField("factorCo2", v)}
              error={errors.factorCo2}
              hint="Ej: PET = 2.1, Cartón = 0.9, Aluminio = 8.2"
            />
            <FormField
              label="Factor Agua (litros ahorrados por kg)"
              name="factorAgua"
              type="number"
              step="0.1"
              min="0"
              value={values.factorAgua}
              onChange={(v) => setField("factorAgua", v)}
              error={errors.factorAgua}
            />
          </FormRow>
          <FormField
            label="Precio referencial por kg (Bs)"
            name="precioKg"
            type="number"
            step="0.01"
            min="0"
            value={values.precioKg}
            onChange={(v) => setField("precioKg", v)}
            error={errors.precioKg}
            hint="Usado para estimar valor monetario del reciclaje"
          />
        </FormSection>

        <FormSection title="Estado">
          <FormField
            type="checkbox"
            name="activo"
            label="Material activo"
            hint="Si está desmarcado, no aparece para registrar nuevas entregas"
            value={values.activo}
            onChange={(v) => setField("activo", v)}
          />
        </FormSection>

        {saveError && <div className="form-error-banner">{saveError}</div>}

        <FormActions
          onCancel={() => navigate("/admin/materiales")}
          submitLabel={isEdit ? "Guardar cambios" : "Crear material"}
          loading={saving}
        />
      </form>
    </FormShell>
  );
}
