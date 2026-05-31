import { gsap } from '../../../lib/gsap';
import useGsapContext from '../../../hooks/useGsapContext';
import usePrefersReducedMotion from '../../../hooks/usePrefersReducedMotion';
import './IfirStatement.css';

/**
 * Enunciado de marca: el ranking NO premia volumen sino intensidad (IFIR).
 * Las líneas entran tipo cortina (yPercent dentro de .mask) al hacer scroll.
 */
export default function IfirStatement() {
  const reduce = usePrefersReducedMotion();

  const root = useGsapContext((self) => {
    if (reduce) return;
    gsap.from(self.selector('.reveal__line'), {
      scrollTrigger: { trigger: self.selector('.reveal')[0], start: 'top 68%' },
      yPercent: 118,
      autoAlpha: 0,
      stagger: 0.12,
      duration: 1,
      ease: 'power4.out',
    });
  }, [reduce]);

  return (
    <section className="reveal" id="impacto" ref={root}>
      <div className="wrap">
        <h2>
          <span className="mask"><span className="reveal__line">No premiamos a quien</span></span>
          <span className="mask"><span className="reveal__line">recolecta <span className="accent">más</span> kilos,</span></span>
          <span className="mask"><span className="reveal__line">sino a quien recicla <span className="accent">mejor</span>.</span></span>
        </h2>
        <p className="reveal__line">
          El ranking se ordena por el <b>Índice Fundares de Intensidad de
          Reciclaje (IFIR)</b>: kilos reciclados por empleado en el periodo.
          Así una empresa chica compite de igual a igual con una grande.
        </p>
        <span className="ifir-chip reveal__line">
          IFIR&nbsp;=&nbsp;<b>kg&nbsp;reciclados</b>&nbsp;÷&nbsp;empleados&nbsp;·&nbsp;periodo
        </span>
      </div>
    </section>
  );
}
