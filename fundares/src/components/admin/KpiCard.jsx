import { TrendingUp, TrendingDown } from "lucide-react";

/**
 * Tarjeta de KPI con encabezado (icono + trend), número
 * grande, label inferior y, opcionalmente, sparkline.
 *
 * Tonos disponibles:
 *  - "default"  → tarjeta blanca con borde fino
 *  - "warning"  → fondo crema para llamar la atención (ej. pendientes)
 *  - "dark"     → fondo gradiente teal oscuro, para una KPI estrella
 *  - "soft"     → fondo salvia, para métricas de impacto
 */
export default function KpiCard({
  label,
  value,
  unit,
  trend,
  trendLabel,
  icon: Icon,
  tone = "default",
  sparkline,
  children,
}) {
  const trendDir = trend == null ? null : trend >= 0 ? "up" : "down";

  return (
    <article className={`kpi kpi--${tone}`}>
      <header className="kpi-head">
        {Icon ? (
          <span className="kpi-icon" aria-hidden>
            <Icon size={18} />
          </span>
        ) : (
          <span />
        )}
        {trend != null && (
          <span className={`kpi-trend kpi-trend--${trendDir}`}>
            {trendDir === "up" ? (
              <TrendingUp size={12} aria-hidden />
            ) : (
              <TrendingDown size={12} aria-hidden />
            )}
            <span>
              {trend > 0 ? "+" : ""}
              {trend}%
            </span>
            {trendLabel ? (
              <span className="kpi-trend-label">{trendLabel}</span>
            ) : null}
          </span>
        )}
      </header>

      <div className="kpi-value">
        <span className="kpi-number">{value}</span>
        {unit ? <span className="kpi-unit">{unit}</span> : null}
      </div>
      <span className="kpi-label">{label}</span>

      {sparkline?.length ? <Sparkline data={sparkline} tone={tone} /> : null}
      {children}
    </article>
  );
}

function Sparkline({ data, tone }) {
  const w = data.length * 7;
  const h = 28;
  const max = Math.max(...data, 1);
  const fill = tone === "dark" ? "var(--verde-300)" : "var(--verde-600)";

  return (
    <svg
      className="kpi-spark"
      viewBox={`0 0 ${w} ${h}`}
      preserveAspectRatio="none"
      aria-hidden
    >
      {data.map((v, i) => {
        const barH = Math.max(2, (v / max) * (h - 2));
        return (
          <rect
            key={i}
            x={i * 7}
            y={h - barH}
            width="4"
            height={barH}
            rx="1.5"
            fill={fill}
            opacity={i === data.length - 1 ? 1 : 0.5 + (i / data.length) * 0.4}
          />
        );
      })}
    </svg>
  );
}
