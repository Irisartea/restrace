import { useRef } from 'react';
import { gsap } from '../lib/gsap';
import useIsomorphicLayoutEffect from './useIsomorphicLayoutEffect';

/**
 * Crea un gsap.context() acotado (scoped) a un elemento y lo limpia
 * automáticamente al desmontar (ctx.revert()). Devuelve el ref que
 * debes colgar del contenedor de la sección.
 *
 *   const root = useGsapContext((self) => {
 *     const q = self.selector;            // selector acotado al scope
 *     gsap.from(q('.titulo'), { y: 40, autoAlpha: 0 });
 *   });
 *   return <section ref={root}>...</section>;
 */
export default function useGsapContext(setup, deps = []) {
  const scope = useRef(null);

  useIsomorphicLayoutEffect(() => {
    const ctx = gsap.context((self) => setup(self), scope);
    return () => ctx.revert();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);

  return scope;
}
