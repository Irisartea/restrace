import Counter from "../../../components/ui/Counter";
import { initials } from "../../../lib/format";

/**
 * Columna del podio del Top 3. Presentacional: recibe la entrada, su
 * posición real (place) y la altura relativa (height -> var --h).
 */
export default function PodiumColumn({ entry, place, height }) {
  return (
    <div className={`col col--${place}`} style={{ "--h": height }}>
      <div className="col__chip">
        <div className="name">{entry.nombre}</div>
        <div className="rubro">{entry.rubro}</div>
        <div className="ifir">
          <Counter value={entry.indiceFundares} decimals={1} />{" "}
          <small>kg/empleado</small>
        </div>
      </div>

      <div className="col__avatar">{initials(entry.nombre)}</div>

      <div className="col__fill">
        <span className="col__grade">{entry.grade}</span>
        {place === 1 && <div className="col__crown">👑</div>}
        <div className="col__rank">{place}</div>
      </div>
    </div>
  );
}
