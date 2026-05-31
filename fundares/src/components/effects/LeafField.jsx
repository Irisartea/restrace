import './LeafField.css';

/** SVG de una hoja (hoja + nervadura). */
function Leaf({ leaf }) {
  const cls = `leaf${leaf.isTeal ? ' leaf--teal' : ''}${leaf.isWhite ? ' leaf--white' : ''}`;
  return (
    <div
      className={cls}
      data-dx={leaf.dx}
      data-dy={leaf.dy}
      style={{
        left: `${leaf.left}%`,
        top: `${leaf.top}%`,
        width: `${leaf.size}px`,
        opacity: leaf.opacity,
        transform: `rotate(${leaf.rotate}deg)`,
      }}
    >
      <svg viewBox="0 0 64 64">
        <path className="blade" d="M32 4 C52 12 58 36 38 58 C34 62 28 62 24 58 C8 40 14 14 32 4 Z" />
        <path className="vein" d="M32 11 L30 56" />
      </svg>
    </div>
  );
}

/**
 * Renderiza las hojas a partir de la config generada por useLeaves.
 * La animación (entrada + agruparse + deslizarse) la maneja el Hero,
 * porque las hojas viven dentro de su scope GSAP.
 */
export default function LeafField({ leaves }) {
  return (
    <div className="leaves" aria-hidden="true">
      {leaves.map((leaf) => (
        <Leaf key={leaf.id} leaf={leaf} />
      ))}
    </div>
  );
}
