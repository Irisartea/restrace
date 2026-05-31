import iso from '../../assets/logos/fundares-isotipo.png';

/** Isotipo / símbolo (ciclo persona · agua · árbol · sol). */
export default function Isotipo({ className = '', alt = '' }) {
  return <img src={iso} alt={alt} className={className} />;
}
