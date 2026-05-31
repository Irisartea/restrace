import { useEffect } from "react";
import { X } from "lucide-react";

/**
 * Modal slide-in desde la derecha. Ocupa 50% en desktop,
 * pantalla completa en mobile.
 *
 * El contenido viene como markdown (string) y lo renderizamos
 * con un parser MUY mínimo — sin agregar dependencias.
 * Soporta: ###, **negrita**, listas con - y números.
 */
export default function LeccionModal({ leccion, meta, onClose }) {
  const Icon = meta.icon;

  // Cerrar con Escape
  useEffect(() => {
    const onKey = (e) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [onClose]);

  // Lock scroll del body mientras está abierto
  useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, []);

  return (
    <div
      className="leccion-overlay"
      role="dialog"
      aria-modal="true"
      aria-labelledby="leccion-titulo"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div
        className="leccion-panel"
        style={{ "--accent": meta.color, "--accent-grad": meta.grad }}
      >
        <header className="leccion-head">
          <div className="leccion-head-bg" />
          <div className="leccion-head-content">
            <span className="leccion-head-icon">
              <Icon size={28} />
            </span>
            <h2 id="leccion-titulo" className="leccion-titulo">
              {leccion.titulo}
            </h2>
            <p className="leccion-resumen">{leccion.resumen}</p>
          </div>
          <button
            type="button"
            className="leccion-close"
            aria-label="Cerrar"
            onClick={onClose}
          >
            <X size={20} />
          </button>
        </header>

        <div className="leccion-body">
          <Markdown text={leccion.contenido} />
        </div>
      </div>
    </div>
  );
}

/* ============================================================
   Mini parser de markdown — sólo lo que necesitamos.
   ------------------------------------------------------------
   Si en el futuro queremos algo más serio (tablas, code blocks,
   links), usamos `react-markdown`. Por ahora esto evita la dep.
   ============================================================ */
function Markdown({ text }) {
  if (!text) return null;
  const lines = text.split("\n");
  const blocks = [];
  let listBuffer = [];
  let listType = null; // "ul" | "ol"

  const flushList = () => {
    if (listBuffer.length === 0) return;
    const items = listBuffer.map((t, i) => (
      <li key={i} dangerouslySetInnerHTML={{ __html: inline(t) }} />
    ));
    blocks.push(
      listType === "ol" ? (
        <ol key={blocks.length}>{items}</ol>
      ) : (
        <ul key={blocks.length}>{items}</ul>
      ),
    );
    listBuffer = [];
    listType = null;
  };

  for (let i = 0; i < lines.length; i++) {
    const raw = lines[i];
    const line = raw.trim();
    if (!line) {
      flushList();
      continue;
    }

    // Headings
    if (line.startsWith("### ")) {
      flushList();
      blocks.push(
        <h3
          key={blocks.length}
          dangerouslySetInnerHTML={{ __html: inline(line.slice(4)) }}
        />,
      );
      continue;
    }
    if (line.startsWith("## ")) {
      flushList();
      blocks.push(
        <h3
          key={blocks.length}
          dangerouslySetInnerHTML={{ __html: inline(line.slice(3)) }}
        />,
      );
      continue;
    }

    // Bullet list "- ..."
    if (line.startsWith("- ") || line.startsWith("* ")) {
      if (listType === "ol") flushList();
      listType = "ul";
      listBuffer.push(line.slice(2));
      continue;
    }

    // Numbered list "1. ..."
    const numMatch = line.match(/^(\d+)\.\s+(.*)$/);
    if (numMatch) {
      if (listType === "ul") flushList();
      listType = "ol";
      listBuffer.push(numMatch[2]);
      continue;
    }

    // Párrafo normal
    flushList();
    blocks.push(
      <p
        key={blocks.length}
        dangerouslySetInnerHTML={{ __html: inline(line) }}
      />,
    );
  }
  flushList();

  return <div className="leccion-md">{blocks}</div>;
}

/** Inline: **negrita** y `código`. Escapamos HTML primero. */
function inline(s) {
  return escapeHtml(s)
    .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")
    .replace(/`(.+?)`/g, "<code>$1</code>");
}

function escapeHtml(s) {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}
