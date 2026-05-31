import { gsap } from '../../../lib/gsap';
import useGsapContext from '../../../hooks/useGsapContext';
import usePrefersReducedMotion from '../../../hooks/usePrefersReducedMotion';
import Button from '../../../components/ui/Button';
import './Footer.css';

/** Cierre de marca + CTA de afiliación + datos de contacto. */
export default function Footer() {
  const reduce = usePrefersReducedMotion();

  const root = useGsapContext((self) => {
    if (reduce) return;
    gsap.from(self.selector('[data-reveal]'), {
      scrollTrigger: { trigger: root.current, start: 'top 86%' },
      y: 24,
      autoAlpha: 0,
      duration: 0.8,
      stagger: 0.08,
      ease: 'power3.out',
    });
  }, [reduce]);

  return (
    <footer className="foot" id="afiliate" ref={root}>
      <div className="foot__leaf" />
      <div className="wrap">
        <h2 data-reveal>
          Construyamos un futuro<br />
          más <span className="g">verde y próspero</span>.
        </h2>
        <Button href="#login" data-reveal>Afiliá tu empresa</Button>
        <div className="meta">
          <span data-reveal>Web<b>fundaresantacruz.org</b></span>
          <span data-reveal>Dirección<b>Torre CAINCO, piso 5 · Santa Cruz</b></span>
          <span data-reveal>WhatsApp<b>+591 69105680</b></span>
        </div>
      </div>
    </footer>
  );
}
