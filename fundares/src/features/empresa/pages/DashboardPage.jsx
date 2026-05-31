import { useMemo } from "react";
import { useOutletContext } from "react-router-dom";
import { Box, Leaf, Droplet, Coins } from "lucide-react";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  PieChart,
  Pie,
  Cell,
} from "recharts";
import { useCollection } from "../../../hooks/useCollection";
import {
  getEntregasValidasDeEmpresa,
  getMaterialesMap,
} from "../../../services/firestore";
import {
  calcularTotales,
  calcularPorMes,
  calcularPorMaterial,
  equivalenciasCO2,
} from "../../../services/metricas";
import { fmt } from "../../../lib/format";

/**
 * Dashboard de empresa. Carga las entregas válidas + materiales,
 * calcula todo en memoria, renderiza.
 *
 * Las queries dependen de empresa.id. El useCollection refetcha
 * solo cuando ese id cambia (que en práctica no cambia para
 * un usuario logueado).
 */
export default function DashboardPage() {
  const { empresa } = useOutletContext();

  const {
    data: entregas,
    loading: lEnt,
    error: eEnt,
  } = useCollection(
    () => getEntregasValidasDeEmpresa(empresa.id),
    [empresa.id],
  );
  const {
    data: materialesMap,
    loading: lMat,
    error: eMat,
  } = useCollection(() => getMaterialesMap(), []);

  const loading = lEnt || lMat;
  const error = eEnt || eMat;

  // Todos los agregados (memoizados, se recalculan solo si cambian las entregas)
  const metricas = useMemo(() => {
    if (!entregas || !materialesMap) return null;
    return {
      totales: calcularTotales(entregas, materialesMap),
      porMes: calcularPorMes(entregas, materialesMap, 12),
      porMaterial: calcularPorMaterial(entregas, materialesMap),
    };
  }, [entregas, materialesMap]);

  if (loading) return <Skeleton />;
  if (error) return <ErrorState message="No pudimos cargar los datos." />;

  const { totales, porMes, porMaterial } = metricas;
  const eq = equivalenciasCO2(totales.co2);
  const hayDatos = totales.entregas > 0;

  return (
    <div className="emp-page">
      <header className="emp-page-head">
        <div>
          <h1 className="emp-page-title">Hola, {empresa.nombre}</h1>
          <p className="emp-page-sub">
            Este es tu impacto ambiental acumulado · {totales.entregas} entregas
          </p>
        </div>
      </header>

      {/* KPIs */}
      <section className="emp-kpi-grid" aria-label="Indicadores principales">
        <Kpi
          icon={Box}
          value={fmt(totales.kg)}
          unit="kg"
          label="Material reciclado"
        />
        <Kpi
          icon={Leaf}
          value={totales.co2.toFixed(1)}
          unit="T"
          label="CO₂ evitado"
        />
        <Kpi
          icon={Droplet}
          value={fmt(Math.round(totales.agua))}
          unit="m³"
          label="Agua ahorrada"
        />
        <Kpi
          icon={Coins}
          value={fmt(Math.round(totales.valor))}
          unit="Bs"
          label="Valor estimado"
        />
      </section>

      {!hayDatos ? (
        <EmptyState />
      ) : (
        <>
          {/* Feature card + Material breakdown */}
          <section className="emp-grid-2">
            <article className="emp-feature">
              <span className="emp-feature-eyebrow">
                Tu impacto en perspectiva
              </span>
              <div className="emp-feature-value">
                {totales.co2.toFixed(1)}
                <span style={{ fontSize: "1.2rem", marginLeft: 6 }}>T CO₂</span>
              </div>
              <p className="emp-feature-sub">
                evitadas gracias al reciclaje de {empresa.nombre}
              </p>
              <div className="emp-feature-grid">
                <div className="emp-feature-stat">
                  <span className="emp-feature-num">≈ {eq.arboles}</span>
                  <span className="emp-feature-cap">
                    árboles plantados / año
                  </span>
                </div>
                <div className="emp-feature-stat">
                  <span className="emp-feature-num">≈ {eq.autosOffYear}</span>
                  <span className="emp-feature-cap">
                    autos sin circular / año
                  </span>
                </div>
                <div className="emp-feature-stat">
                  <span className="emp-feature-num">≈ {eq.vuelosBaCru}</span>
                  <span className="emp-feature-cap">
                    vuelos cortos evitados
                  </span>
                </div>
              </div>
            </article>

            <article className="emp-card">
              <header className="emp-card-head">
                <div>
                  <span className="emp-card-eyebrow">Distribución</span>
                  <h2 className="emp-card-title">Por tipo de material</h2>
                </div>
              </header>
              <DonutMateriales data={porMaterial} />
            </article>
          </section>

          {/* Chart mensual */}
          <article className="emp-card">
            <header className="emp-card-head">
              <div>
                <span className="emp-card-eyebrow">Evolución</span>
                <h2 className="emp-card-title">Kg recolectados por mes</h2>
                <p className="emp-card-sub">Últimos 12 meses</p>
              </div>
            </header>
            <div className="emp-chart">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart
                  data={porMes}
                  margin={{ top: 16, right: 8, left: -8, bottom: 0 }}
                >
                  <defs>
                    <linearGradient id="empKgFill" x1="0" y1="0" x2="0" y2="1">
                      <stop
                        offset="0%"
                        stopColor="#00676A"
                        stopOpacity={0.32}
                      />
                      <stop offset="100%" stopColor="#00676A" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid
                    strokeDasharray="3 3"
                    stroke="var(--line)"
                    vertical={false}
                  />
                  <XAxis
                    dataKey="mes"
                    tickLine={false}
                    axisLine={false}
                    fontSize={12}
                    stroke="var(--muted)"
                  />
                  <YAxis
                    tickLine={false}
                    axisLine={false}
                    fontSize={12}
                    stroke="var(--muted)"
                    tickFormatter={(v) => fmt(v)}
                    width={50}
                  />
                  <Tooltip
                    contentStyle={{
                      background: "#fff",
                      border: "1px solid var(--line)",
                      borderRadius: 12,
                      fontSize: 13,
                    }}
                    formatter={(v) => [`${fmt(v)} kg`, "Recolectado"]}
                    labelFormatter={(label, payload) => {
                      const p = payload?.[0]?.payload;
                      return p ? `${label} ${p.anio}` : label;
                    }}
                    cursor={{
                      stroke: "var(--teal)",
                      strokeWidth: 1,
                      strokeDasharray: "4 4",
                    }}
                  />
                  <Area
                    type="monotone"
                    dataKey="kg"
                    stroke="#00676A"
                    strokeWidth={2.4}
                    fill="url(#empKgFill)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </article>
        </>
      )}
    </div>
  );
}

/* ----------- subcomponentes ----------- */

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

const COLORS = [
  "#00676A",
  "#5DA44F",
  "#024c4e",
  "#9fce97",
  "#9aa9a3",
  "#7da66f",
];

function DonutMateriales({ data }) {
  if (!data || data.length === 0) {
    return <p className="emp-card-sub">Aún sin datos de materiales.</p>;
  }
  const total = data.reduce((s, d) => s + d.kg, 0);
  const top = data.slice(0, 6);
  return (
    <div
      style={{
        display: "grid",
        gridTemplateColumns: "1fr 1fr",
        gap: 16,
        alignItems: "center",
      }}
    >
      <ResponsiveContainer width="100%" height={220}>
        <PieChart>
          <Pie
            data={top}
            innerRadius={56}
            outerRadius={86}
            paddingAngle={3}
            dataKey="kg"
            stroke="none"
          >
            {top.map((_, i) => (
              <Cell key={i} fill={COLORS[i % COLORS.length]} />
            ))}
          </Pie>
          <Tooltip
            contentStyle={{
              background: "#fff",
              border: "1px solid var(--line)",
              borderRadius: 12,
              fontSize: 13,
            }}
            formatter={(v) => [`${fmt(v)} kg`, ""]}
          />
        </PieChart>
      </ResponsiveContainer>
      <ul
        style={{
          listStyle: "none",
          padding: 0,
          margin: 0,
          display: "flex",
          flexDirection: "column",
          gap: 8,
        }}
      >
        {top.map((d, i) => {
          const pct = total > 0 ? ((d.kg / total) * 100).toFixed(0) : 0;
          return (
            <li
              key={d.materialId}
              style={{
                display: "grid",
                gridTemplateColumns: "12px 1fr auto",
                gap: 10,
                alignItems: "center",
                fontSize: ".88rem",
              }}
            >
              <span
                style={{
                  width: 10,
                  height: 10,
                  borderRadius: 3,
                  background: COLORS[i % COLORS.length],
                }}
              />
              <span style={{ color: "var(--ink)", fontWeight: 500 }}>
                {d.materialNombre}
              </span>
              <span style={{ color: "var(--muted)", fontWeight: 700 }}>
                {pct}%
              </span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

function Skeleton() {
  return (
    <div className="emp-page">
      <p className="emp-card-sub">Cargando datos…</p>
    </div>
  );
}
function ErrorState({ message }) {
  return (
    <div className="emp-empty">
      <span className="emp-empty-title">Algo salió mal</span>
      <span>{message}</span>
    </div>
  );
}
function EmptyState() {
  return (
    <div className="emp-empty">
      <span className="emp-empty-title">Aún sin entregas registradas</span>
      <span>
        Cuando tu recolector asignado registre la primera entrega, verás todo tu
        impacto en este panel.
      </span>
    </div>
  );
}
