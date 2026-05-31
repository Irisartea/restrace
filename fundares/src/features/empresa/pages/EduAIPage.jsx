import { useEffect, useMemo, useState } from "react";
import { useOutletContext } from "react-router-dom";
import {
  Sparkles,
  Lightbulb,
  PlayCircle,
  RefreshCw,
  BarChart2,
  Zap,
  AlertTriangle,
  BookOpen,
  Users,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { useCollection } from "../../../hooks/useCollection";
import {
  getEntregasValidasDeEmpresa,
  getMaterialesMap,
  getVideosEducativos,
  getSucursalesDeEmpresa,
} from "../../../services/firestore";
import {
  calcularTotales,
  calcularPorMaterial,
  calcularPorSucursal,
  equivalenciasCO2,
} from "../../../services/metricas";
import {
  getLeccionesEmpresa,
  regenerarLecciones,
} from "../../../services/eduAI";
import LeccionModal from "../../../components/empresa/LeccionModal";

/* Metadata por tipo de lección — icono + color */
const LECCION_META = {
  kpis: {
    icon: BarChart2,
    color: "#00676A",
    grad: "linear-gradient(135deg, #00676A, #5DA44F)",
  },
  quickwins: {
    icon: Zap,
    color: "#E89B2C",
    grad: "linear-gradient(135deg, #E89B2C, #f5b755)",
  },
  errores: {
    icon: AlertTriangle,
    color: "#c54141",
    grad: "linear-gradient(135deg, #c54141, #e07171)",
  },
  glosario: {
    icon: BookOpen,
    color: "#024c4e",
    grad: "linear-gradient(135deg, #024c4e, #00676A)",
  },
  capacitacion: {
    icon: Users,
    color: "#5DA44F",
    grad: "linear-gradient(135deg, #5DA44F, #9fce97)",
  },
};

export default function EduAIPage() {
  const { empresa } = useOutletContext();

  /* ----- data fetching ----- */
  const { data: entregas } = useCollection(
    () => getEntregasValidasDeEmpresa(empresa.id),
    [empresa.id],
  );
  const { data: materialesMap } = useCollection(() => getMaterialesMap(), []);
  const { data: sucursales } = useCollection(
    () => getSucursalesDeEmpresa(empresa.id),
    [empresa.id],
  );
  const { data: videos, loading: lVid } = useCollection(
    () => getVideosEducativos({ rubro: empresa.rubro }),
    [empresa.rubro],
  );

  /* ----- contexto IA ----- */
  const ctxIA = useMemo(() => {
    if (!entregas || !materialesMap || !sucursales) return null;
    const metricas = calcularTotales(entregas, materialesMap);
    return {
      empresa,
      metricas,
      porMaterial: calcularPorMaterial(entregas, materialesMap),
      porSucursal: calcularPorSucursal(entregas, materialesMap),
      eq: equivalenciasCO2(metricas.co2),
    };
  }, [empresa, entregas, materialesMap, sucursales]);

  /* ----- estado ----- */
  const [lecciones, setLecciones] = useState(null);
  const [tips, setTips] = useState([]);
  const [generadoEn, setGeneradoEn] = useState(null);
  const [cargandoLec, setCargandoLec] = useState(false);
  const [errorLec, setErrorLec] = useState(null);
  const [leccionAbierta, setLeccionAbierta] = useState(null);

  /* ----- carga inicial ----- */
  useEffect(() => {
    if (!ctxIA || lecciones !== null) return;
    let cancel = false;
    (async () => {
      setCargandoLec(true);
      setErrorLec(null);
      try {
        const result = await getLeccionesEmpresa(empresa.id, ctxIA);
        if (cancel) return;
        setLecciones(result.lecciones);
        setTips(result.tips || []);
        setGeneradoEn(result.generadoEn);
      } catch (e) {
        if (cancel) return;
        console.error("[edu-ai] error:", e);
        setErrorLec(e.message || "No pudimos generar las lecciones.");
      } finally {
        if (!cancel) setCargandoLec(false);
      }
    })();
    return () => {
      cancel = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ctxIA, empresa.id]);

  const regenerar = async () => {
    if (!ctxIA || cargandoLec) return;
    setCargandoLec(true);
    setErrorLec(null);
    try {
      const result = await regenerarLecciones(empresa.id, ctxIA);
      setLecciones(result.lecciones);
      setTips(result.tips || []);
      setGeneradoEn(result.generadoEn);
    } catch (e) {
      console.error(e);
      setErrorLec(e.message || "No pudimos actualizar las lecciones.");
    } finally {
      setCargandoLec(false);
    }
  };

  return (
    <div className="emp-page">
      {/* HEADER */}
      <header className="emp-page-head">
        <div>
          <h1 className="emp-page-title">
            <Sparkles
              size={22}
              style={{
                verticalAlign: "-3px",
                marginRight: 6,
                color: "var(--teal)",
              }}
            />
            Edu AI
          </h1>
          <p className="emp-page-sub">
            Aprende a reciclar mejor en {empresa.nombre} · contenido
            personalizado por IA
          </p>
        </div>
        <button
          type="button"
          className="btn btn--ghost"
          onClick={regenerar}
          disabled={cargandoLec || !ctxIA}
          title="Regenerar contenido con datos actuales"
        >
          <RefreshCw
            size={14}
            style={{
              animation: cargandoLec ? "spin 1s linear infinite" : "none",
            }}
          />
          {cargandoLec ? "Generando…" : "Actualizar"}
        </button>
      </header>

      {/* SECCIÓN 1 — LECCIONES */}
      <section className="edu-section">
        <header className="edu-section-head">
          <div>
            <span className="edu-eyebrow">
              <BookOpen size={11} /> Lecciones personalizadas
            </span>
            <h2 className="edu-section-title">Aprende sobre tu reciclaje</h2>
            <p className="edu-section-sub">
              {generadoEn
                ? `Generado el ${formatearFecha(generadoEn)} · tocá una lección para abrirla`
                : "Tocá una lección para abrirla"}
            </p>
          </div>
        </header>

        {errorLec ? (
          <div className="emp-empty">
            <span className="emp-empty-title">
              No pudimos generar las lecciones
            </span>
            <span>{errorLec}</span>
            <button
              className="btn btn--primary"
              style={{ marginTop: 14 }}
              onClick={regenerar}
            >
              Reintentar
            </button>
          </div>
        ) : cargandoLec && !lecciones ? (
          <div className="edu-loading">
            <Sparkles size={28} className="edu-loading-icon" />
            <span className="edu-loading-title">
              Analizando tu información…
            </span>
            <span className="edu-loading-sub">
              La IA está estudiando los datos de {empresa.nombre}. Esto toma
              unos segundos.
            </span>
          </div>
        ) : lecciones ? (
          <Carrusel>
            {lecciones.map((l, i) => (
              <CardLeccion
                key={i}
                index={i}
                leccion={l}
                onClick={() => setLeccionAbierta(l)}
              />
            ))}
          </Carrusel>
        ) : null}
      </section>

      {/* SECCIÓN 2 — TIPS DE ACCIÓN (ahora generados por IA) */}
      {tips.length > 0 && (
        <section className="edu-section">
          <header className="edu-section-head">
            <div>
              <span className="edu-eyebrow">
                <Zap size={11} /> Acciones para hoy
              </span>
              <h2 className="edu-section-title">Hacé esto ya</h2>
              <p className="edu-section-sub">
                Tareas operativas concretas para implementar en {empresa.nombre}{" "}
                hoy o mañana
              </p>
            </div>
          </header>
          <div className="emp-tips">
            {tips.map((tip, i) => (
              <TipAccion key={i} tip={tip} />
            ))}
          </div>
        </section>
      )}

      {/* SECCIÓN 3 — VIDEOS */}
      <section className="edu-section">
        <header className="edu-section-head">
          <div>
            <span className="edu-eyebrow">
              <PlayCircle size={11} /> Contenido en video
            </span>
            <h2 className="edu-section-title">Aprende con videos</h2>
            <p className="edu-section-sub">
              Capacitaciones cortas para tu equipo
            </p>
          </div>
        </header>

        {lVid ? (
          <p className="emp-card-sub">Cargando videos…</p>
        ) : !videos || videos.length === 0 ? (
          <div className="emp-empty">
            <PlayCircle size={28} color="var(--teal)" />
            <span className="emp-empty-title">
              Pronto agregaremos contenido
            </span>
            <span>
              Fundares está curando una biblioteca para empresas como la tuya.
            </span>
          </div>
        ) : (
          <div className="emp-videos">
            {videos.map((v) => (
              <VideoCard key={v.id} video={v} />
            ))}
          </div>
        )}
      </section>

      {/* MODAL */}
      {leccionAbierta && (
        <LeccionModal
          leccion={leccionAbierta}
          meta={LECCION_META[leccionAbierta.tipo] || LECCION_META.kpis}
          onClose={() => setLeccionAbierta(null)}
        />
      )}

      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}

/* ============================================================
   Carrusel deslizable
   ============================================================ */
function Carrusel({ children }) {
  const [refEl, setRefEl] = useState(null);
  const scrollBy = (dir) => {
    if (!refEl) return;
    refEl.scrollBy({ left: dir * 340, behavior: "smooth" });
  };

  return (
    <div className="edu-carrusel-wrap">
      <button
        type="button"
        className="edu-arrow edu-arrow--left"
        aria-label="Anterior"
        onClick={() => scrollBy(-1)}
      >
        <ChevronLeft size={20} />
      </button>
      <div className="edu-carrusel" ref={setRefEl}>
        {children}
      </div>
      <button
        type="button"
        className="edu-arrow edu-arrow--right"
        aria-label="Siguiente"
        onClick={() => scrollBy(1)}
      >
        <ChevronRight size={20} />
      </button>
    </div>
  );
}

/* ============================================================
   Card de lección
   ============================================================ */
function CardLeccion({ index, leccion, onClick }) {
  const meta = LECCION_META[leccion.tipo] || LECCION_META.kpis;
  const Icon = meta.icon;
  return (
    <button
      type="button"
      className="edu-card"
      onClick={onClick}
      style={{ "--accent": meta.color, "--accent-grad": meta.grad }}
    >
      <div className="edu-card-bg" />
      <div className="edu-card-num">{String(index + 1).padStart(2, "0")}</div>
      <div className="edu-card-icon">
        <Icon size={22} />
      </div>
      <h3 className="edu-card-title">{leccion.titulo}</h3>
      <p className="edu-card-resumen">{leccion.resumen}</p>
      <span className="edu-card-cta">
        Leer lección
        <ChevronRight size={14} />
      </span>
    </button>
  );
}

/* ============================================================
   Tip de acción — más compacto que el viejo, con icono Zap
   ============================================================ */
function TipAccion({ tip }) {
  return (
    <article className="emp-tip emp-tip--accion">
      <span className="emp-tip-icon">
        <Zap size={18} />
      </span>
      <h3 className="emp-tip-title">{tip.titulo}</h3>
      <p className="emp-tip-content">{tip.contenido}</p>
    </article>
  );
}

/* ----- Video card ----- */
function VideoCard({ video }) {
  const thumb =
    video.miniaturaUrl ||
    `https://img.youtube.com/vi/${video.youtubeId}/hqdefault.jpg`;
  const url = `https://www.youtube.com/watch?v=${video.youtubeId}`;
  return (
    <a
      className="emp-video"
      href={url}
      target="_blank"
      rel="noopener noreferrer"
    >
      <div
        className="emp-video-thumb"
        style={{ backgroundImage: `url(${thumb})` }}
      >
        <div className="emp-video-play">
          <PlayCircle size={48} strokeWidth={1.5} />
        </div>
      </div>
      <div className="emp-video-body">
        <div className="emp-video-title">{video.titulo}</div>
        {video.descripcion && (
          <div className="emp-video-desc">{video.descripcion}</div>
        )}
      </div>
    </a>
  );
}

function formatearFecha(d) {
  if (!(d instanceof Date)) return "";
  return d.toLocaleDateString("es-BO", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}
