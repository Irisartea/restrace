import { useState, useRef } from 'react';
import { gsap, ScrollTrigger } from '../../lib/gsap';
import useIsomorphicLayoutEffect from '../../hooks/useIsomorphicLayoutEffect';
import Isotipo from '../brand/Isotipo';
import './Preloader.css';

/**
 * Cubre la pantalla mientras carga la página y se desvanece cuando
 * dispara `window.load` (o de inmediato si ya cargó). Al terminar
 * refresca ScrollTrigger y llama onDone().
 */
export default function Preloader({ onDone }) {
  const ref = useRef(null);
  const [gone, setGone] = useState(false);

  useIsomorphicLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;

    const fadeOut = () => {
      gsap.to(el, {
        autoAlpha: 0,
        duration: 0.6,
        delay: 0.2,
        onComplete: () => {
          setGone(true);
          ScrollTrigger.refresh();
          onDone?.();
        },
      });
    };

    if (document.readyState === 'complete') {
      fadeOut();
    } else {
      window.addEventListener('load', fadeOut, { once: true });
      return () => window.removeEventListener('load', fadeOut);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (gone) return null;

  return (
    <div className="preloader" ref={ref}>
      <div className="preloader__inner">
        <Isotipo className="preloader__iso" />
        <div className="preloader__ring" />
      </div>
    </div>
  );
}
