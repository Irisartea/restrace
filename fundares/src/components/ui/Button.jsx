import './Button.css';

/**
 * Botón píldora de marca. Renderiza <a> si recibe `href`, si no <button>.
 *   variant: 'solid' (default) | 'ghost'
 */
export default function Button({
  children,
  href,
  variant = 'solid',
  className = '',
  ...rest
}) {
  const cls = `pill ${variant === 'ghost' ? 'pill--ghost' : ''} ${className}`.trim();
  if (href) {
    return (
      <a href={href} className={cls} {...rest}>
        {children}
      </a>
    );
  }
  return (
    <button className={cls} {...rest}>
      {children}
    </button>
  );
}
