import { useEffect, useLayoutEffect } from 'react';

/**
 * useLayoutEffect en el cliente, useEffect en SSR (evita el warning
 * de React cuando no hay DOM). Ideal para animaciones GSAP.
 */
const useIsomorphicLayoutEffect =
  typeof window !== 'undefined' ? useLayoutEffect : useEffect;

export default useIsomorphicLayoutEffect;
