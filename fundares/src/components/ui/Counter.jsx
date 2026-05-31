import { useRef } from 'react';
import { gsap } from '../../lib/gsap';
import useIsomorphicLayoutEffect from '../../hooks/useIsomorphicLayoutEffect';
import usePrefersReducedMotion from '../../hooks/usePrefersReducedMotion';

/**
 * Número que cuenta desde 0 hasta `value` cuando entra en viewport.
 * Respeta prefers-reduced-motion (muestra el valor final directo).
 *   <Counter value={9.6} decimals={1} />
 */
export default function Counter({ value, decimals = 0 }) {
  const ref = useRef(null);
  const reduce = usePrefersReducedMotion();

  useIsomorphicLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;

    if (reduce) {
      el.textContent = Number(value).toFixed(decimals);
      return;
    }

    const ctx = gsap.context(() => {
      const obj = { v: 0 };
      gsap.to(obj, {
        v: value,
        duration: 1.1,
        ease: 'power2.out',
        scrollTrigger: { trigger: el, start: 'top 90%', once: true },
        onUpdate: () => {
          el.textContent = obj.v.toFixed(decimals);
        },
      });
    });
    return () => ctx.revert();
  }, [value, decimals, reduce]);

  return <span ref={ref}>{reduce ? Number(value).toFixed(decimals) : '0'}</span>;
}
