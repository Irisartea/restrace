import { useEffect, useMemo, useState } from "react";
import { useOutletContext } from "react-router-dom";
import { Trophy, Sparkles, RefreshCw, Info } from "lucide-react";
import { useCollection } from "../../../hooks/useCollection";
import {
  getTodasEntregasValidas,
  getEmpresas,
} from "../../../services/firestore";
import { getAnalisisRanking } from "../../../services/rankingIA";
import { aplicarAgrupaciones } from "../../../lib/groq-ranking";
import { fmt } from "../../../lib/format";

/**
 * Ranking IFIR (kg ÷ empleados):
 *  - Podio top 3 animado
 *  - Toggle General / Por rubro
 *  - Tabla completa con la empresa destacada
 *  - Mensaje IA explicando agrupación de rubros
 *  - Párrafo IA analizando los resultados
 *
 * Métricas calculadas en cliente desde entregas + empresas.
 * Las empresas sin empleados registrados quedan fuera del ranking.
 */
export default function RankingPage() {
  const { empresa } = useOutletContext();
  const [vista, setVista] = useState("general"); // "general" | "rubro"

  /* ----- data ----- */
  const {
    data: entregas,
    loading: lEnt,
    error: eEnt,
  } = useCollection(() => getTodasEntregasValidas(), []);
  const { data: empresas, loading: lEmp } = useCollection(
    () => getEmpresas(),
    [],
  );

  /* ----- cálculo de IFIR por empresa ----- */
  const rankingCrudo = useMemo(() => {
    if (!entregas || !empresas) return null;

    const kgPorEmpresa = new Map();
    for (const e of entregas) {
      kgPorEmpresa.set(
        e.empresaId,
        (kgPorEmpresa.get(e.empresaId) || 0) + e.pesoKg,
      );
    }

    return empresas
      .filter((emp) => emp.cantidadEmpleados > 0)
      .map((emp) => {
        const kg = kgPorEmpresa.get(emp.id) || 0;
        return {
          empresaId: emp.id,
          empresaNombre: emp.nombre,
          rubro: emp.rubro,
          cantidadEmpleados: emp.cantidadEmpleados,
          kg,
          ifir: kg / emp.cantidadEmpleados,
        };
      })
      .filter((r) => r.ifir > 0)
      .sort((a, b) => b.ifir - a.ifir);
  }, [entregas, empresas]);

  /* ----- empresas sin empleados (informativo) ----- */
  const empresasSinEmpleados = useMemo(() => {
    if (!empresas) return [];
    return empresas.filter(
      (e) => !e.cantidadEmpleados || e.cantidadEmpleados <= 0,
    );
  }, [empresas]);

  /* ----- análisis IA ----- */
  const [analisis, setAnalisis] = useState(null);
  const [cargandoIA, setCargandoIA] = useState(false);
  const [errorIA, setErrorIA] = useState(null);

  useEffect(() => {
    if (!rankingCrudo || rankingCrudo.length === 0 || analisis) return;
    let cancel = false;
    (async () => {
      setCargandoIA(true);
      setErrorIA(null);
      try {
        const result = await getAnalisisRanking(rankingCrudo);
        if (!cancel) setAnalisis(result);
      } catch (e) {
        if (!cancel) {
          console.error("[ranking-ia]", e);
          setErrorIA("No pudimos analizar el ranking con IA.");
        }
      } finally {
        if (!cancel) setCargandoIA(false);
      }
    })();
    return () => {
      cancel = true;
    };
  }, [rankingCrudo, analisis]);

  const regenerar = async () => {
    if (!rankingCrudo) return;
    setCargandoIA(true);
    setErrorIA(null);
    try {
      const result = await getAnalisisRanking(rankingCrudo, { force: true });
      setAnalisis(result);
    } catch (e) {
      setErrorIA(e.message || "Error al regenerar");
    } finally {
      setCargandoIA(false);
    }
  };

  /* ----- ranking enriquecido + filtro por vista ----- */
  const ranking = useMemo(() => {
    if (!rankingCrudo) return [];
    const agrupaciones = analisis?.agrupaciones || [];
    const enriquecido = aplicarAgrupaciones(rankingCrudo, agrupaciones);
    const miRubro = enriquecido.find(
      (r) => r.empresaId === empresa.id,
    )?.rubroNormalizado;

    let filtrado = enriquecido;
    if (vista === "rubro" && miRubro) {
      filtrado = enriquecido.filter((r) => r.rubroNormalizado === miRubro);
    }
    return filtrado.map((r, i) => ({ ...r, posicion: i + 1 }));
  }, [rankingCrudo, analisis, vista, empresa.id]);

  const miPosicion = ranking.find((r) => r.empresaId === empresa.id);
  const miRubroNorm = rankingCrudo
    ? aplicarAgrupaciones(rankingCrudo, analisis?.agrupaciones || []).find(
        (r) => r.empresaId === empresa.id,
      )?.rubroNormalizado || empresa.rubro
    : empresa.rubro;

  /* ----- estados especiales ----- */
  if (eEnt) {
    return (
      <div className="emp-page">
        <header className="emp-page-head">
          <div>
            <h1 className="emp-page-title">Ranking</h1>
            <p className="emp-page-sub">
              Comparativa de impacto entre empresas aliadas
            </p>
          </div>
        </header>
        <div className="emp-empty">
          <Trophy size={28} color="var(--muted)" />
          <span className="emp-empty-title">El ranking no está disponible</span>
          <span>
            Esta función requiere permisos extendidos que aún están en
            configuración. Si seguís viendo este mensaje, contactá a Fundares.
          </span>
        </div>
      </div>
    );
  }

  if (lEnt || lEmp || !rankingCrudo) {
    return (
      <div className="emp-page">
        <header className="emp-page-head">
          <div>
            <h1 className="emp-page-title">Ranking</h1>
            <p className="emp-page-sub">Cargando datos…</p>
          </div>
        </header>
      </div>
    );
  }

  return (
    <div className="emp-page">
      <header className="emp-page-head">
        <div>
          <h1 className="emp-page-title">Ranking</h1>
          <p className="emp-page-sub">
            Índice IFIR — kg reciclados por empleado · {ranking.length} empresas
          </p>
        </div>
        <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
          <button
            type="button"
            className="btn btn--ghost"
            onClick={regenerar}
            disabled={cargandoIA}
            title="Volver a analizar con IA"
          >
            <RefreshCw
              size={14}
              style={{
                animation: cargandoIA ? "spin 1s linear infinite" : "none",
              }}
            />
            Actualizar análisis
          </button>
          <div className="emp-pill-toggle" role="tablist">
            <button
              type="button"
              className={vista === "general" ? "is-active" : ""}
              onClick={() => setVista("general")}
            >
              General
            </button>
            <button
              type="button"
              className={vista === "rubro" ? "is-active" : ""}
              onClick={() => setVista("rubro")}
            >
              {miRubroNorm}
            </button>
          </div>
        </div>
      </header>

      {/* Banner agrupación IA */}
      {analisis?.mensajeAgrupacion && (
        <div className="ranking-ai-banner">
          <Sparkles size={16} />
          <span>{analisis.mensajeAgrupacion}</span>
        </div>
      )}

      {/* PODIO */}
      {ranking.length === 0 ? (
        <div className="emp-empty">
          <Trophy size={28} color="var(--muted)" />
          <span className="emp-empty-title">Sin empresas en este ranking</span>
          <span>
            {vista === "rubro"
              ? `Aún no hay otras empresas del rubro ${miRubroNorm} con datos.`
              : "No hay datos suficientes todavía."}
          </span>
        </div>
      ) : (
        <Podio top3={ranking.slice(0, 3)} miEmpresaId={empresa.id} />
      )}

      {/* Análisis IA */}
      {(analisis?.analisisRanking || cargandoIA || errorIA) && (
        <article className="ranking-analisis">
          <header className="emp-card-head">
            <div>
              <span className="emp-card-eyebrow">
                <Sparkles
                  size={11}
                  style={{ verticalAlign: "-1px", marginRight: 4 }}
                />
                Análisis IA
              </span>
              <h2 className="emp-card-title">¿Qué dicen los datos?</h2>
            </div>
          </header>
          {cargandoIA && !analisis ? (
            <p className="emp-card-sub">
              La IA está analizando los resultados…
            </p>
          ) : errorIA ? (
            <p className="emp-card-sub">{errorIA}</p>
          ) : (
            <p className="ranking-analisis-text">{analisis.analisisRanking}</p>
          )}
        </article>
      )}

      {/* Tu posición */}
      {miPosicion && (
        <article className="emp-feature" style={{ padding: "24px 28px" }}>
          <span className="emp-feature-eyebrow">Tu posición</span>
          <div
            style={{
              display: "flex",
              alignItems: "baseline",
              gap: 12,
              marginTop: 8,
            }}
          >
            <span
              style={{
                fontFamily: "var(--display)",
                fontWeight: 600,
                fontSize: "3rem",
                color: "var(--white)",
                lineHeight: 1,
              }}
            >
              #{miPosicion.posicion}
            </span>
            <span style={{ color: "rgba(255,255,255,.75)" }}>
              de {ranking.length} empresas
              {vista === "rubro" && ` en ${miRubroNorm}`}
            </span>
          </div>
          <p className="emp-feature-sub" style={{ marginTop: 12 }}>
            <strong style={{ color: "var(--white)" }}>
              {miPosicion.ifir.toFixed(2)} kg/empleado
            </strong>{" "}
            · {fmt(miPosicion.kg)} kg totales con {miPosicion.cantidadEmpleados}{" "}
            empleados
          </p>
        </article>
      )}

      {/* Tabla completa */}
      {ranking.length > 0 && (
        <article
          className="emp-card"
          style={{ padding: 0, overflow: "hidden" }}
        >
          <table className="emp-table">
            <thead>
              <tr>
                <th style={{ width: 60 }}>Pos.</th>
                <th>Empresa</th>
                <th>Rubro</th>
                <th className="num">Empleados</th>
                <th className="num">Kg totales</th>
                <th className="num">IFIR (kg/emp)</th>
              </tr>
            </thead>
            <tbody>
              {ranking.map((r) => {
                const isSelf = r.empresaId === empresa.id;
                return (
                  <tr key={r.empresaId} className={isSelf ? "is-self" : ""}>
                    <td>
                      <span className="rank">#{r.posicion}</span>
                    </td>
                    <td>
                      <span style={{ fontWeight: isSelf ? 700 : 600 }}>
                        {r.empresaNombre}
                        {isSelf && (
                          <span
                            className="emp-badge emp-badge--ok"
                            style={{ marginLeft: 8 }}
                          >
                            Tu empresa
                          </span>
                        )}
                      </span>
                    </td>
                    <td style={{ color: "var(--muted)" }}>
                      {r.rubroNormalizado || r.rubro}
                    </td>
                    <td className="num">{r.cantidadEmpleados}</td>
                    <td className="num">{fmt(r.kg)}</td>
                    <td className="num">
                      <strong>{r.ifir.toFixed(2)}</strong>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </article>
      )}

      {/* Empresas excluidas */}
      {empresasSinEmpleados.length > 0 && (
        <div className="ranking-info-box">
          <Info size={14} />
          <span>
            <strong>{empresasSinEmpleados.length}</strong> empresa
            {empresasSinEmpleados.length !== 1 ? "s" : ""} no aparece
            {empresasSinEmpleados.length !== 1 ? "n" : ""} en el ranking porque
            no tiene{empresasSinEmpleados.length !== 1 ? "n" : ""} la cantidad
            de empleados registrada.
          </span>
        </div>
      )}

      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}

/* ============================================================
   PODIO — 3 barras animadas
   ============================================================ */
function Podio({ top3, miEmpresaId }) {
  const [animado, setAnimado] = useState(false);

  // Trigger animación al montar
  useEffect(() => {
    const t = setTimeout(() => setAnimado(true), 50);
    return () => clearTimeout(t);
  }, []);

  const maxIfir = Math.max(...top3.map((r) => r.ifir), 1);
  // alturas relativas: 1° = 100%, los demás escalados
  const alturas = top3.map((r) => Math.max(40, (r.ifir / maxIfir) * 100));

  // Orden visual del podio: 2°, 1°, 3° (de izquierda a derecha)
  const ordenVisual = [
    top3[1] && {
      ...top3[1],
      visual: 1,
      altura: alturas[1],
      color: "#9ca3af",
      emoji: "🥈",
    },
    top3[0] && {
      ...top3[0],
      visual: 0,
      altura: alturas[0],
      color: "#f59e0b",
      emoji: "🥇",
    },
    top3[2] && {
      ...top3[2],
      visual: 2,
      altura: alturas[2],
      color: "#a16207",
      emoji: "🥉",
    },
  ].filter(Boolean);

  return (
    <div className="podio-wrap">
      <div className="podio">
        {ordenVisual.map((r, idx) => (
          <PodioBarra
            key={r.empresaId}
            empresa={r}
            posicionReal={r.visual + 1}
            isWinner={r.visual === 0}
            isSelf={r.empresaId === miEmpresaId}
            animado={animado}
            delay={idx * 150}
          />
        ))}
      </div>
    </div>
  );
}

function PodioBarra({
  empresa,
  posicionReal,
  isWinner,
  isSelf,
  animado,
  delay,
}) {
  return (
    <div
      className={`podio-col podio-col--${posicionReal}${isWinner ? " is-winner" : ""}${isSelf ? " is-self" : ""}`}
      style={{
        "--altura": `${empresa.altura}%`,
        "--delay": `${delay}ms`,
      }}
    >
      <div className="podio-info">
        <div className="podio-medalla" aria-hidden>
          {empresa.emoji}
        </div>
        <div className="podio-empresa">{empresa.empresaNombre}</div>
        <div className="podio-rubro">
          {empresa.rubroNormalizado || empresa.rubro}
        </div>
        <div className="podio-ifir">
          <strong>{empresa.ifir.toFixed(2)}</strong>
          <span>kg/empleado</span>
        </div>
      </div>
      <div
        className="podio-barra"
        style={{
          height: animado ? `${empresa.altura}%` : "0%",
          transitionDelay: `${delay}ms`,
        }}
      >
        <div className="podio-barra-top">
          <span className="podio-posicion">#{posicionReal}</span>
        </div>
      </div>
    </div>
  );
}
