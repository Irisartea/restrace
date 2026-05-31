import logo from '../../assets/logos/fundares-logotipo.png';

/** Logotipo "fundares" (versión transparente lista para fondos claros y de marca). */
export default function Logo({ className = '', alt = 'Fundares' }) {
  return <img src={logo} alt={alt} className={className} />;
}
