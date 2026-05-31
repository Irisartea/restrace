import { useMemo, useState } from "react";
import { useOutletContext } from "react-router-dom";
import {
  Building2,
  Package,
  Calendar,
  Filter,
  Box,
  Leaf,
  Droplet,
  Coins,
} from "lucide-react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from "recharts";
import { useCollection } from "../../../hooks/useCollection";
import {
  getEntregasValidasDeEmpresa,
  getMaterialesMap,
  getSucursalesDeEmpresa,
  getMateriales,
} from "../../../services/firestore";
import {
  calcularTotales,
  calcularPorSucursal,
} from "../../../services/metricas";
import { fmt } from "../../../lib/format";

/* ============================================================
   Opciones del filtro de fecha.
   Usamos millis para no recalcular Date() en cada render.
   "Todo" = sin filtro temporal.
   ============================================================ */
const HOY = () => new Date();
const DIA_MS = 86_400_000;

const RANGOS = [
  {
    id: "mes",
    label: "Este mes",
    desde: () => {
      const d = HOY();
      return new Date(d.getFullYear(), d.getMonth(), 1);
    },
  },
  {
    id: "3meses",
    label: "Últimos 3 meses",
    desde: () => new Date(Date.now() - 90 * DIA_MS),
  },
  {
    id: "6meses",
    label: "Últimos 6 meses",
    desde: () => new Date(Date.now() - 180 * DIA_MS),
  },
  {
    id: "todo",
    label: "Todo el período",
    desde: () => null,
  },
];

/**
 * Reportes: análisis en vivo de entregas de la empresa con
 * filtros combinables (sucursal × material × rango temporal).
 *
 * Los filtros se aplican en cliente porque ya tenemos todas
 * las entregas en memoria. Si el volumen crece mucho (> 5k
 * entregas por empresa), conviene mover parte del filtrado
 * a queries Firestore con índices compuestos.
 */
export default function ReportesPage() {
  const { empresa } = useOutletContext();

  /* ----- estado de filtros ----- */
  const [sucursalId, setSucursalId] = useState(""); // "" = todas
  const [materialId, setMaterialId] = useState(""); // "" = todos
  const [rangoId, setRangoId] = useState("3meses");

  /* ----- data fetching ----- */
  const { data: entregas, loading: lEnt } = useCollection(
    () => getEntregasValidasDeEmpresa(empresa.id),
    [empresa.id],
  );
  const { data: materialesMap, loading: lMm } = useCollection(
    () => getMaterialesMap(),
    [],
  );
  const { data: materiales, loading: lMat } = useCollection(
    () => getMateriales(),
    [],
  );
  const { data: sucursales, loading: lSuc } = useCollection(
    () => getSucursalesDeEmpresa(empresa.id),
    [empresa.id],
  );

  const loading = lEnt || lMm || lMat || lSuc;

  /* ----- entregas filtradas ----- */
  const entregasFiltradas = useMemo(() => {
    if (!entregas) return [];
    const rango = RANGOS.find((r) => r.id === rangoId);
    const desde = rango?.desde();
    return entregas.filter((e) => {
      if (sucursalId && e.sucursalId !== sucursalId) return false;
      if (materialId && e.materialId !== materialId) return false;
      if (desde && e.fechaEntrega < desde) return false;
      return true;
    });
  }, [entregas, sucursalId, materialId, rangoId]);

  /* ----- agregados que reaccionan al filtro ----- */
  const stats = useMemo(() => {
    if (!materialesMap) return null;
    return {
      totales: calcularTotales(entregasFiltradas, materialesMap),
      porSucursal: calcularPorSucursal(entregasFiltradas, materialesMap),
    };
  }, [entregasFiltradas, materialesMap]);

  /* ----- info de filtros activos para la UI ----- */
  const filtroActivo =
    sucursalId !== "" || materialId !== "" || rangoId !== "todo";

  const limpiarFiltros = () => {
    setSucursalId("");
    setMaterialId("");
    setRangoId("todo");
  };

  return (
    <div className="emp-page">
      <header className="emp-page-head">
        <div>
          <h1 className="emp-page-title">Reportes</h1>
          <p className="emp-page-sub">
            Análisis en vivo de las recolecciones de {empresa.nombre}
          </p>
        </div>
      </header>

      {/* FILTROS */}
      <article className="emp-card emp-filters">
        <div className="emp-filter">
          <label htmlFor="f-sucursal">
            <Building2 size={13} /> Sucursal
          </label>
          <select
            id="f-sucursal"
            value={sucursalId}
            onChange={(e) => setSucursalId(e.target.value)}
            disabled={loading}
          >
            <option value="">Todas las sucursales</option>
            {sucursales?.map((s) => (
              <option key={s.id} value={s.id}>
                {s.nombreSucursal}
              </option>
            ))}
          </select>
        </div>

        <div className="emp-filter">
          <label htmlFor="f-material">
            <Package size={13} /> Material
          </label>
          <select
            id="f-material"
            value={materialId}
            onChange={(e) => setMaterialId(e.target.value)}
            disabled={loading}
          >
            <option value="">Todos los materiales</option>
            {materiales?.map((m) => (
              <option key={m.id} value={m.id}>
                {m.nombre}
              </option>
            ))}
          </select>
        </div>

        <div className="emp-filter">
          <label htmlFor="f-rango">
            <Calendar size={13} /> Período
          </label>
          <select
            id="f-rango"
            value={rangoId}
            onChange={(e) => setRangoId(e.target.value)}
          >
            {RANGOS.map((r) => (
              <option key={r.id} value={r.id}>
                {r.label}
              </option>
            ))}
          </select>
        </div>

        {filtroActivo && (
          <button
            type="button"
            className="emp-filter-clear"
            onClick={limpiarFiltros}
          >
            <Filter size={12} /> Limpiar filtros
          </button>
        )}
      </article>

      {loading || !stats ? (
        <p className="emp-card-sub">Cargando datos…</p>
      ) : entregasFiltradas.length === 0 ? (
        <div className="emp-empty">
          <span className="emp-empty-title">
            Sin resultados para este filtro
          </span>
          <span>
            {filtroActivo
              ? "Probá ajustar los filtros o ampliá el rango temporal."
              : "Aún no hay entregas registradas para tu empresa."}
          </span>
        </div>
      ) : (
        <>
          {/* KPIs filtradas */}
          <section className="emp-kpi-grid">
            <Kpi
              icon={Box}
              value={fmt(stats.totales.kg)}
              unit="kg"
              label="Material reciclado"
            />
            <Kpi
              icon={Leaf}
              value={stats.totales.co2.toFixed(2)}
              unit="T"
              label="CO₂ evitado"
            />
            <Kpi
              icon={Droplet}
              value={fmt(Math.round(stats.totales.agua))}
              unit="m³"
              label="Agua ahorrada"
            />
            <Kpi
              icon={Coins}
              value={fmt(Math.round(stats.totales.valor))}
              unit="Bs"
              label="Valor estimado"
            />
          </section>

          {/* Resumen de filtros + count */}
          <div className="emp-filter-summary">
            <strong>{entregasFiltradas.length}</strong> entregas
            {sucursalId && (
              <>
                {" "}
                · sucursal{" "}
                <strong>
                  {sucursales?.find((s) => s.id === sucursalId)?.nombreSucursal}
                </strong>
              </>
            )}
            {materialId && (
              <>
                {" "}
                · material{" "}
                <strong>
                  {materiales?.find((m) => m.id === materialId)?.nombre}
                </strong>
              </>
            )}
            <> · {RANGOS.find((r) => r.id === rangoId)?.label.toLowerCase()}</>
          </div>

          {/* Chart por sucursal */}
          {!sucursalId && stats.porSucursal.length > 1 && (
            <article className="emp-card">
              <header className="emp-card-head">
                <div>
                  <span className="emp-card-eyebrow">Por sucursal</span>
                  <h2 className="emp-card-title">Distribución del impacto</h2>
                  <p className="emp-card-sub">
                    Compará qué sucursal está reciclando más en este período
                  </p>
                </div>
              </header>
              <div className="emp-chart" style={{ height: 300 }}>
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={stats.porSucursal.slice(0, 10)}
                    margin={{ top: 16, right: 8, left: -8, bottom: 0 }}
                  >
                    <CartesianGrid
                      strokeDasharray="3 3"
                      stroke="var(--line)"
                      vertical={false}
                    />
                    <XAxis
                      dataKey="sucursalNombre"
                      tickLine={false}
                      axisLine={false}
                      fontSize={11}
                      stroke="var(--muted)"
                      interval={0}
                      angle={-15}
                      textAnchor="end"
                      height={60}
                    />
                    <YAxis
                      tickLine={false}
                      axisLine={false}
                      fontSize={12}
                      stroke="var(--muted)"
                      tickFormatter={(v) => fmt(v)}
                    />
                    <Tooltip
                      contentStyle={{
                        background: "#fff",
                        border: "1px solid var(--line)",
                        borderRadius: 12,
                        fontSize: 13,
                      }}
                      formatter={(v) => [`${fmt(v)} kg`, "Reciclado"]}
                    />
                    <Bar dataKey="kg" fill="#00676A" radius={[8, 8, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </article>
          )}

          {/* Tabla por sucursal */}
          <article
            className="emp-card"
            style={{ padding: 0, overflow: "hidden" }}
          >
            <header
              className="emp-card-head"
              style={{ padding: "22px 24px 0" }}
            >
              <div>
                <span className="emp-card-eyebrow">Detalle</span>
                <h2 className="emp-card-title">
                  {sucursalId ? "Datos de la sucursal" : "Impacto por sucursal"}
                </h2>
              </div>
            </header>
            <div
              className="emp-table-wrap"
              style={{
                border: 0,
                borderRadius: 0,
                boxShadow: "none",
                marginTop: 14,
              }}
            >
              <table className="emp-table">
                <thead>
                  <tr>
                    <th>Sucursal</th>
                    <th className="num">Entregas</th>
                    <th className="num">Kg</th>
                    <th className="num">CO₂ (T)</th>
                    <th className="num">Agua (m³)</th>
                    <th className="num">Valor (Bs)</th>
                  </tr>
                </thead>
                <tbody>
                  {stats.porSucursal.map((s) => (
                    <tr key={s.sucursalId}>
                      <td>
                        <div
                          style={{
                            display: "flex",
                            alignItems: "center",
                            gap: 10,
                          }}
                        >
                          <span
                            style={{
                              width: 32,
                              height: 32,
                              borderRadius: 10,
                              background: "var(--salvia-100)",
                              color: "var(--teal)",
                              display: "grid",
                              placeItems: "center",
                            }}
                          >
                            <Building2 size={15} />
                          </span>
                          <span style={{ fontWeight: 600 }}>
                            {s.sucursalNombre}
                          </span>
                        </div>
                      </td>
                      <td className="num">{s.entregas}</td>
                      <td className="num">{fmt(s.kg)}</td>
                      <td className="num">{s.co2.toFixed(2)}</td>
                      <td className="num">{fmt(Math.round(s.agua))}</td>
                      <td className="num">{fmt(Math.round(s.valor))}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </article>
        </>
      )}
    </div>
  );
}

/* ----- KPI compacta (idéntica a Dashboard, repetida acá para no acoplar páginas) ----- */
function Kpi({ icon: Icon, value, unit, label }) {
  return (
    <article className="emp-kpi">
      <span className="emp-kpi-icon">
        <Icon size={18} />
      </span>
      <span className="emp-kpi-value">
        {value}
        {unit && <span className="emp-kpi-unit">{unit}</span>}
      </span>
      <span className="emp-kpi-label">{label}</span>
    </article>
  );
}
