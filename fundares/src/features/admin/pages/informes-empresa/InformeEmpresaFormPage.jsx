import { useEffect, useState, useMemo } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { z } from "zod";
import { Calculator, RefreshCw } from "lucide-react";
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
  getReporte,
  crearReporte,
  actualizarReporte,
  getEmpresas,
  getEntregasValidasDeEmpresa,
  getMaterialesMap,
} from "../../../../services/firestore";
import { calcularTotales } from "../../../../services/metricas";
import { fmt } from "../../../../lib/format";

const InformeFormSchema = z.object({
  empresaId: z.string().min(1, "Asigná una empresa"),
  empresaNombre: z.string().min(1),
  titulo: z.string().min(3, "Mínimo 3 caracteres"),
  descripcion: z.string().optional().default(""),
  tipoReporte: z.enum([
    "mensual",
    "trimestral",
    "semestral",
    "anual",
    "especial",
  ]),
  periodo: z.string().optional().default(""),
  mes: z.coerce.number().int().min(0).max(12),
  anio: z.coerce.number().int().min(2020).max(2100),
  totalKg: z.coerce.number().min(0),
  totalEntregas: z.coerce.number().int().min(0),
  totalCo2: z.coerce.number().min(0),
  totalAgua: z.coerce.number().min(0),
  valorEstimado: z.coerce.number().min(0),
  conclusiones: z.string().optional().default(""),
  recomendaciones: z.string().optional().default(""),
  estado: z.enum(["borrador", "publicado", "archivado"]).default("borrador"),
});

const VALORES_INICIALES = {
  empresaId: "",
  empresaNombre: "",
  titulo: "",
  descripcion: "",
  tipoReporte: "mensual",
  periodo: "",
  mes: new Date().getMonth() + 1,
  anio: new Date().getFullYear(),
  totalKg: 0,
  totalEntregas: 0,
  totalCo2: 0,
  totalAgua: 0,
  valorEstimado: 0,
  conclusiones: "",
  recomendaciones: "",
  estado: "borrador",
};

const TIPOS = [
  { value: "mensual", label: "Mensual" },
  { value: "trimestral", label: "Trimestral" },
  { value: "semestral", label: "Semestral" },
  { value: "anual", label: "Anual" },
  { value: "especial", label: "Especial" },
];

const MESES = [
  { value: 0, label: "—" },
  { value: 1, label: "Enero" },
  { value: 2, label: "Febrero" },
  { value: 3, label: "Marzo" },
  { value: 4, label: "Abril" },
  { value: 5, label: "Mayo" },
  { value: 6, label: "Junio" },
  { value: 7, label: "Julio" },
  { value: 8, label: "Agosto" },
  { value: 9, label: "Septiembre" },
  { value: 10, label: "Octubre" },
  { value: 11, label: "Noviembre" },
  { value: 12, label: "Diciembre" },
];

const ESTADOS = [
  { value: "borrador", label: "Borrador" },
  { value: "publicado", label: "Publicado" },
  { value: "archivado", label: "Archivado" },
];

export default function InformeEmpresaFormPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEdit = !!id;

  const { values, errors, setField, setMany, validate, reset } = useFormState({
    initialValues: VALORES_INICIALES,
    schema: InformeFormSchema,
  });

  const [loadingDoc, setLoadingDoc] = useState(isEdit);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState(null);
  const [calculating, setCalculating] = useState(false);

  const { data: empresas, loading: lEmp } = useCollection(
    () => getEmpresas(),
    [],
  );
  const empresaOptions = useMemo(
    () => (empresas || []).map((e) => ({ value: e.id, label: e.nombre })),
    [empresas],
  );

  // Cargar reporte si es edit
  useEffect(() => {
    if (!isEdit) return;
    let cancel = false;
    (async () => {
      try {
        const r = await getReporte(id);
        if (cancel || !r) {
          if (!cancel) {
            alert("No encontramos el informe.");
            navigate("/admin/informes-empresa");
          }
          return;
        }
        reset({
          empresaId: r.empresaId,
          empresaNombre: r.empresaNombre,
          titulo: r.titulo,
          descripcion: r.descripcion,
          tipoReporte: r.tipoReporte,
          periodo: r.periodo,
          mes: r.mes,
          anio: r.anio,
          totalKg: r.totalKg,
          totalEntregas: r.totalEntregas,
          totalCo2: r.totalCo2,
          totalAgua: r.totalAgua,
          valorEstimado: r.valorEstimado,
          conclusiones: r.conclusiones,
          recomendaciones: r.recomendaciones,
          estado: r.estado,
        });
      } catch (e) {
        console.error(e);
        if (!cancel) {
          alert("Error al cargar.");
          navigate("/admin/informes-empresa");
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

  // Mantener empresaNombre sincronizado con empresaId
  useEffect(() => {
    if (!values.empresaId || !empresas) return;
    const emp = empresas.find((e) => e.id === values.empresaId);
    if (emp && emp.nombre !== values.empresaNombre) {
      setField("empresaNombre", emp.nombre);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [values.empresaId, empresas]);

  /**
   * Calcula los totales automáticamente desde las entregas reales
   * de la empresa en el período seleccionado.
   */
  const calcularDesdeEntregas = async () => {
    if (!values.empresaId) {
      alert("Primero elegí una empresa.");
      return;
    }
    if (!values.anio) {
      alert("Indicá el año.");
      return;
    }
    setCalculating(true);
    try {
      const [entregas, materialesMap] = await Promise.all([
        getEntregasValidasDeEmpresa(values.empresaId),
        getMaterialesMap(),
      ]);

      // Filtrar por período según tipo
      let filtradas = entregas;
      if (values.tipoReporte === "mensual" && values.mes > 0) {
        filtradas = entregas.filter((e) => {
          const d = e.fechaEntrega;
          return (
            d &&
            d.getFullYear() === values.anio &&
            d.getMonth() + 1 === values.mes
          );
        });
      } else if (values.tipoReporte === "anual") {
        filtradas = entregas.filter((e) => {
          const d = e.fechaEntrega;
          return d && d.getFullYear() === values.anio;
        });
      } else if (values.tipoReporte === "trimestral" && values.mes > 0) {
        // mes = mes final del trimestre. Trimestre = mes-2, mes-1, mes
        const desde = values.mes - 2;
        filtradas = entregas.filter((e) => {
          const d = e.fechaEntrega;
          if (!d || d.getFullYear() !== values.anio) return false;
          const m = d.getMonth() + 1;
          return m >= desde && m <= values.mes;
        });
      } else if (values.tipoReporte === "semestral" && values.mes > 0) {
        const desde = values.mes - 5;
        filtradas = entregas.filter((e) => {
          const d = e.fechaEntrega;
          if (!d || d.getFullYear() !== values.anio) return false;
          const m = d.getMonth() + 1;
          return m >= desde && m <= values.mes;
        });
      }
      // "especial" → no filtra, usa todas

      const totales = calcularTotales(filtradas, materialesMap);
      setMany({
        totalKg: Math.round(totales.kg * 10) / 10,
        totalEntregas: totales.entregas,
        totalCo2: Math.round(totales.co2 * 100) / 100,
        totalAgua: Math.round(totales.agua),
        valorEstimado: Math.round(totales.valor),
      });
    } catch (e) {
      console.error("[calcular-totales]", e);
      alert("No pudimos calcular. Revisá la consola.");
    } finally {
      setCalculating(false);
    }
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;
    setSaving(true);
    setSaveError(null);
    try {
      if (isEdit) await actualizarReporte(id, values);
      else await crearReporte(values);
      navigate("/admin/informes-empresa");
    } catch (err) {
      console.error(err);
      setSaveError(err.message || "No pudimos guardar.");
    } finally {
      setSaving(false);
    }
  };

  if (loadingDoc || lEmp)
    return <FormShell title="Cargando…" backTo="/admin/informes-empresa" />;

  return (
    <FormShell
      title={isEdit ? "Editar informe" : "Nuevo informe"}
      subtitle="Reporte ambiental formal para una empresa aliada"
      backTo="/admin/informes-empresa"
    >
      <form onSubmit={onSubmit} className="form" noValidate>
        <FormSection title="Datos del informe">
          <FormRow>
            <FormField
              label="Empresa"
              name="empresaId"
              type="select"
              required
              options={empresaOptions}
              value={values.empresaId}
              onChange={(v) => setField("empresaId", v)}
              error={errors.empresaId}
              placeholder="— Elegí una empresa —"
            />
            <FormField
              label="Tipo de informe"
              name="tipoReporte"
              type="select"
              required
              options={TIPOS}
              value={values.tipoReporte}
              onChange={(v) => setField("tipoReporte", v)}
            />
          </FormRow>
          <FormField
            label="Título"
            name="titulo"
            required
            value={values.titulo}
            onChange={(v) => setField("titulo", v)}
            error={errors.titulo}
            placeholder="Reporte mensual de impacto · Octubre 2026"
          />
          <FormField
            label="Descripción"
            name="descripcion"
            type="textarea"
            rows={2}
            value={values.descripcion}
            onChange={(v) => setField("descripcion", v)}
            placeholder="Resumen ejecutivo de lo que cubre este informe"
          />
        </FormSection>

        <FormSection
          title="Período"
          hint="Determina qué entregas se incluyen al calcular los totales"
        >
          <FormRow>
            <FormField
              label="Año"
              name="anio"
              type="number"
              min="2020"
              max="2100"
              required
              value={values.anio}
              onChange={(v) => setField("anio", v)}
              error={errors.anio}
            />
            <FormField
              label="Mes (o mes final del período)"
              name="mes"
              type="select"
              options={MESES}
              value={values.mes}
              onChange={(v) => setField("mes", parseInt(v, 10) || 0)}
              hint="Para trimestral/semestral, usar el último mes del rango"
            />
          </FormRow>
          <FormField
            label="Etiqueta del período (texto libre)"
            name="periodo"
            value={values.periodo}
            onChange={(v) => setField("periodo", v)}
            placeholder="Ej: Octubre 2026, Q4 2026, S2 2026"
          />
        </FormSection>

        <FormSection
          title="Totales"
          hint="Apretá 'Calcular desde entregas' para llenarlos automáticamente con los datos reales del período"
        >
          <button
            type="button"
            className="btn btn--ghost"
            onClick={calcularDesdeEntregas}
            disabled={calculating || !values.empresaId}
            style={{ marginBottom: 16 }}
          >
            {calculating ? (
              <RefreshCw
                size={14}
                style={{ animation: "spin 1s linear infinite" }}
              />
            ) : (
              <Calculator size={14} />
            )}
            {calculating ? "Calculando…" : "Calcular desde entregas"}
          </button>

          <FormRow>
            <FormField
              label="Total kg"
              name="totalKg"
              type="number"
              step="0.1"
              min="0"
              value={values.totalKg}
              onChange={(v) => setField("totalKg", v)}
              error={errors.totalKg}
            />
            <FormField
              label="Total entregas"
              name="totalEntregas"
              type="number"
              min="0"
              value={values.totalEntregas}
              onChange={(v) => setField("totalEntregas", v)}
              error={errors.totalEntregas}
            />
          </FormRow>
          <FormRow>
            <FormField
              label="Total CO₂ (T)"
              name="totalCo2"
              type="number"
              step="0.01"
              min="0"
              value={values.totalCo2}
              onChange={(v) => setField("totalCo2", v)}
            />
            <FormField
              label="Total agua (m³)"
              name="totalAgua"
              type="number"
              step="1"
              min="0"
              value={values.totalAgua}
              onChange={(v) => setField("totalAgua", v)}
            />
            <FormField
              label="Valor estimado (Bs)"
              name="valorEstimado"
              type="number"
              step="1"
              min="0"
              value={values.valorEstimado}
              onChange={(v) => setField("valorEstimado", v)}
            />
          </FormRow>
        </FormSection>

        <FormSection title="Análisis (opcional)">
          <FormField
            label="Conclusiones"
            name="conclusiones"
            type="textarea"
            rows={5}
            value={values.conclusiones}
            onChange={(v) => setField("conclusiones", v)}
            placeholder="Resumen de hallazgos clave. Markdown permitido."
          />
          <FormField
            label="Recomendaciones"
            name="recomendaciones"
            type="textarea"
            rows={5}
            value={values.recomendaciones}
            onChange={(v) => setField("recomendaciones", v)}
            placeholder="Acciones sugeridas para la empresa. Markdown permitido."
          />
        </FormSection>

        <FormSection title="Publicación">
          <FormField
            label="Estado"
            name="estado"
            type="select"
            options={ESTADOS}
            value={values.estado}
            onChange={(v) => setField("estado", v)}
            hint="Solo los informes 'publicados' se muestran a la empresa"
          />
        </FormSection>

        {saveError && <div className="form-error-banner">{saveError}</div>}

        <FormActions
          onCancel={() => navigate("/admin/informes-empresa")}
          submitLabel={isEdit ? "Guardar cambios" : "Crear informe"}
          loading={saving}
        />

        <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
      </form>
    </FormShell>
  );
}
