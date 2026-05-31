import { useMemo } from "react";
import { Box, Leaf, Building2, Users, Coins, Droplet } from "lucide-react";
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
  getTodasEntregasValidas,
  getMaterialesMap,
  getEmpresas,
  getRecolectores,
} from "../../../services/firestore";
import {
  calcularTotales,
  calcularPorMes,
  calcularPorMaterial,
  calcularPorEmpresa,
  calcularPorSucursal,
  equivalenciasCO2,
} from "../../../services/metricas";
import KpiCard from "../../../components/admin/KpiCard";
import { fmt } from "../../../lib/format";

const PIE_COLORS = [
  "#00676A",
  "#5DA44F",
  "#024c4e",
  "#9fce97",
  "#9aa9a3",
  "#7da66f",
  "#E89B2C",
];

/**
 * Métricas globales — vista admin del estado completo de la org.
 * Calcula todo en memoria desde entregas + materiales + empresas.
 */
export default function MetricasGlobalesPage() {
  const {
    data: entregas,
    loading: lEnt,
    error: eEnt,
  } = useCollection(() => getTodasEntregasValidas(), []);
  const { data: materialesMap, loading: lMat } = useCollection(
    () => getMaterialesMap(),
    [],
  );
  const { data: empresas, loading: lEmp } = useCollection(
    () => getEmpresas(),
    [],
  );
  const { data: recolectores, loading: lRec } = useCollection(
    () => getRecolectores(),
    [],
  );

  const loading = lEnt || lMat || lEmp || lRec;
  const error = eEnt;

  const stats = useMemo(() => {
    if (!entregas || !materialesMap || !empresas) return null;
    const totales = calcularTotales(entregas, materialesMap);
    return {
      totales,
      porMes: calcularPorMes(entregas, materialesMap, 12),
      porMaterial: calcularPorMaterial(entregas, materialesMap),
      porEmpresa: calcularPorEmpresa(entregas, materialesMap),
      porSucursal: calcularPorSucursal(entregas, materialesMap),
      eq: equivalenciasCO2(totales.co2),
      empresasActivas: empresas.filter((e) => e.activa).length,
      recolectoresActivos: (recolectores || []).filter((r) => r.activo).length,
    };
  }, [entregas, materialesMap, empresas, recolectores]);

  if (loading) {
    return (
      <div className="page">
        <header className="page-head">
          <div>
            <h1 className="page-title">Métricas globales</h1>
            <p className="page-sub">Cargando datos…</p>
          </div>
        </header>
      </div>
    );
  }

  if (error || !stats) {
    return (
      <div className="page">
        <div className="empty">
          <span className="empty-title">No pudimos cargar las métricas</span>
          <span>Verificá que Firestore esté accesible.</span>
        </div>
      </div>
    );
  }

  const {
    totales,
    porMes,
    porMaterial,
    porEmpresa,
    porSucursal,
    eq,
    empresasActivas,
    recolectoresActivos,
  } = stats;

  return (
    <div className="page">
      <header className="page-head">
        <div>
          <h1 className="page-title">Métricas globales</h1>
          <p className="page-sub">
            Resumen operativo de Fundares · {totales.entregas} entregas
          </p>
        </div>
      </header>

      {/* KPIs */}
      <section className="kpi-grid">
        <KpiCard
          label="Total kg recolectados"
          value={fmt(totales.kg)}
          icon={Box}
          sparkline={porMes.slice(-8).map((m) => m.kg)}
        />
        <KpiCard
          label="CO₂ evitado (T)"
          value={totales.co2.toFixed(1)}
          icon={Leaf}
          tone="soft"
        />
        <KpiCard
          label="Empresas activas"
          value={empresasActivas}
          icon={Building2}
        />
        <KpiCard
          label="Recolectores activos"
          value={recolectoresActivos}
          icon={Users}
        />
      </section>

      {totales.entregas === 0 ? (
        <div className="empty">
          <span className="empty-title">Aún no hay entregas registradas</span>
          <span>
            Cuando los recolectores empiecen a registrar, verás los datos acá.
          </span>
        </div>
      ) : (
        <>
          {/* Charts */}
          <section className="dash-grid">
            <article className="card card--chart">
              <header className="card-head">
                <div>
                  <span className="card-eyebrow">Evolución</span>
                  <h2 className="card-title">Kg recolectados por mes</h2>
                </div>
              </header>
              <div className="card-chart">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart
                    data={porMes}
                    margin={{ top: 16, right: 8, left: -8, bottom: 0 }}
                  >
                    <defs>
                      <linearGradient id="kgFill" x1="0" y1="0" x2="0" y2="1">
                        <stop
                          offset="0%"
                          stopColor="#00676A"
                          stopOpacity={0.32}
                        />
                        <stop
                          offset="100%"
                          stopColor="#00676A"
                          stopOpacity={0}
                        />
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
                      formatter={(v) => [`${fmt(v)} kg`, "Reciclado"]}
                      labelFormatter={(l, p) =>
                        p?.[0]?.payload ? `${l} ${p[0].payload.anio}` : l
                      }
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
                      fill="url(#kgFill)"
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </article>

            <article className="card card--chart">
              <header className="card-head">
                <div>
                  <span className="card-eyebrow">Distribución</span>
                  <h2 className="card-title">Por tipo de material</h2>
                </div>
              </header>
              <div className="card-chart card-chart--donut">
                <ResponsiveContainer width="100%" height={240}>
                  <PieChart>
                    <Pie
                      data={porMaterial.slice(0, 6)}
                      innerRadius={60}
                      outerRadius={92}
                      paddingAngle={3}
                      dataKey="kg"
                      stroke="none"
                    >
                      {porMaterial.slice(0, 6).map((_, i) => (
                        <Cell
                          key={i}
                          fill={PIE_COLORS[i % PIE_COLORS.length]}
                        />
                      ))}
                    </Pie>
                    <Tooltip
                      formatter={(v) => [`${fmt(v)} kg`, ""]}
                      contentStyle={{
                        background: "#fff",
                        border: "1px solid var(--line)",
                        borderRadius: 12,
                        fontSize: 13,
                      }}
                    />
                  </PieChart>
                </ResponsiveContainer>
                <ul className="donut-legend">
                  {porMaterial.slice(0, 6).map((d, i) => {
                    const total = porMaterial.reduce((s, x) => s + x.kg, 0);
                    const pct =
                      total > 0 ? ((d.kg / total) * 100).toFixed(0) : 0;
                    return (
                      <li key={d.materialId}>
                        <span
                          className="dot"
                          style={{
                            background: PIE_COLORS[i % PIE_COLORS.length],
                          }}
                        />
                        <span className="legend-name">{d.materialNombre}</span>
                        <span className="legend-val">{pct}%</span>
                      </li>
                    );
                  })}
                </ul>
              </div>
            </article>
          </section>

          {/* Feature impacto + Top empresas */}
          <section className="dash-grid dash-grid--lower">
            <article className="card card--feature">
              <header className="card-head">
                <div>
                  <span className="card-eyebrow card-eyebrow--light">
                    Impacto ambiental acumulado
                  </span>
                  <h2 className="card-title card-title--light">
                    {totales.co2.toFixed(1)} T CO₂
                  </h2>
                  <p className="card-sub card-sub--light">
                    ≈ {eq.arboles} árboles plantados durante un año
                  </p>
                </div>
              </header>
              <div className="feature-foot">
                <div>
                  <span className="feature-num">
                    {fmt(Math.round(totales.agua))}
                  </span>
                  <span className="feature-unit">m³</span>
                  <span className="feature-cap">agua ahorrada</span>
                </div>
                <div>
                  <span className="feature-num">
                    {fmt(Math.round(totales.valor))}
                  </span>
                  <span className="feature-unit">Bs</span>
                  <span className="feature-cap">valor estimado</span>
                </div>
              </div>
            </article>

            <article className="card">
              <header className="card-head">
                <div>
                  <span className="card-eyebrow">Ranking</span>
                  <h2 className="card-title">Top 3 empresas</h2>
                </div>
              </header>
              <ol className="rank-list">
                {porEmpresa.slice(0, 5).map((e, i) => (
                  <li key={e.empresaId}>
                    <span className="rank-pos">
                      {String(i + 1).padStart(2, "0")}
                    </span>
                    <span className="rank-name">{e.empresaNombre}</span>
                    <span className="rank-val">{fmt(e.kg)} kg</span>
                  </li>
                ))}
              </ol>
            </article>
          </section>

          {/* Top sucursales y materiales */}
          <section className="dash-grid dash-grid--lower">
            <article className="card">
              <header className="card-head">
                <div>
                  <span className="card-eyebrow">Ranking</span>
                  <h2 className="card-title">Top 3 sucursales</h2>
                </div>
              </header>
              {porSucursal.length === 0 ? (
                <p className="card-sub">Sin sucursales con datos.</p>
              ) : (
                <ol className="rank-list">
                  {porSucursal.slice(0, 5).map((s, i) => (
                    <li key={s.sucursalId}>
                      <span className="rank-pos">
                        {String(i + 1).padStart(2, "0")}
                      </span>
                      <span className="rank-name">{s.sucursalNombre}</span>
                      <span className="rank-val">{fmt(s.kg)} kg</span>
                    </li>
                  ))}
                </ol>
              )}
            </article>

            <article className="card">
              <header className="card-head">
                <div>
                  <span className="card-eyebrow">Ranking</span>
                  <h2 className="card-title">Top 3 materiales</h2>
                </div>
              </header>
              <ol className="rank-list">
                {porMaterial.slice(0, 5).map((m, i) => (
                  <li key={m.materialId}>
                    <span className="rank-pos">
                      {String(i + 1).padStart(2, "0")}
                    </span>
                    <span className="rank-name">{m.materialNombre}</span>
                    <span className="rank-val">{fmt(m.kg)} kg</span>
                  </li>
                ))}
              </ol>
            </article>
          </section>
        </>
      )}
    </div>
  );
}
