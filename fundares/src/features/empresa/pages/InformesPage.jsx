import { useOutletContext } from "react-router-dom";
import { FileText, Clock } from "lucide-react";

/**
 * Informes: lista de documentos formales (PDFs, informes
 * semestrales, etc.) generados por Fundares para la empresa.
 *
 * Por ahora es un placeholder informativo. Cuando se defina
 * el flujo (Storage, links externos, etc.), reemplazamos
 * esta página por la lista real desde `reportes/{id}`.
 */
export default function InformesPage() {
  const { empresa } = useOutletContext();

  return (
    <div className="emp-page">
      <header className="emp-page-head">
        <div>
          <h1 className="emp-page-title">Informes</h1>
          <p className="emp-page-sub">
            Documentos formales y reportes oficiales para {empresa.nombre}
          </p>
        </div>
      </header>

      <article
        className="emp-card"
        style={{ padding: "48px 32px", textAlign: "center" }}
      >
        <div
          style={{
            width: 72,
            height: 72,
            borderRadius: "50%",
            margin: "0 auto 18px",
            display: "grid",
            placeItems: "center",
            background:
              "linear-gradient(135deg, rgba(0,103,106,.08), rgba(93,164,79,.12))",
            color: "var(--teal)",
          }}
        >
          <FileText size={32} strokeWidth={1.6} />
        </div>

        <h2
          style={{
            fontFamily: "var(--display)",
            fontWeight: 600,
            fontSize: "1.4rem",
            color: "var(--ink)",
            margin: "0 0 10px",
          }}
        >
          Próximamente
        </h2>

        <p
          style={{
            color: "var(--muted)",
            maxWidth: 480,
            margin: "0 auto 6px",
            lineHeight: 1.55,
          }}
        >
          Acá vas a encontrar tus informes semestrales, anuales y reportes
          regulatorios listos para descargar en PDF.
        </p>
        <p
          style={{
            color: "var(--muted)",
            maxWidth: 480,
            margin: "0 auto",
            lineHeight: 1.55,
            fontSize: ".88rem",
          }}
        >
          Fundares está terminando de definir el formato y flujo de generación.
          Te avisaremos cuando esté disponible.
        </p>

        <div
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: 6,
            marginTop: 24,
            padding: "8px 16px",
            background: "var(--salvia-100)",
            border: "1px solid var(--salvia-200)",
            borderRadius: 999,
            color: "var(--verde-600)",
            fontSize: ".82rem",
            fontWeight: 700,
          }}
        >
          <Clock size={13} /> En desarrollo
        </div>
      </article>
    </div>
  );
}
