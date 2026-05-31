import { useMemo } from 'react';

/**
 * Genera (una sola vez) la configuración de las hojas del hero:
 * posición, tamaño, rotación, opacidad, variante de color y el
 * desplazamiento objetivo (dx/dy) hacia el que se "agrupan" al
 * hacer scroll. La generación es estable mientras `count` no cambie.
 */
export default function useLeaves(count) {
  return useMemo(
    () =>
      Array.from({ length: count }, (_, i) => {
        const left = Math.random() * 100;
        const top = Math.random() * 100;
        const size = 24 + Math.random() * 46;
        return {
          id: i,
          left,
          top,
          size,
          rotate: -50 + Math.random() * 100,
          opacity: +(0.4 + Math.random() * 0.5).toFixed(2),
          isTeal: Math.random() < 0.28,
          isWhite: Math.random() < 0.18,
          // hacia dónde viaja la hoja cuando se agrupan
          dx: +((50 - left) * 4.0).toFixed(0),
          dy: +((42 - top) * 2.6).toFixed(0),
        };
      }),
    [count]
  );
}
