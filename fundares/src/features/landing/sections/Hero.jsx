import { useRef } from 'react';
import { gsap, ScrollTrigger } from '../../../lib/gsap';
import useIsomorphicLayoutEffect from '../../../hooks/useIsomorphicLayoutEffect';
import usePrefersReducedMotion from '../../../hooks/usePrefersReducedMotion';
import useMediaQuery from '../../../hooks/useMediaQuery';
import useLeaves from '../../../hooks/useLeaves';
import Logo from '../../../components/brand/Logo';
import Isotipo from '../../../components/brand/Isotipo';
import LeafField from '../../../components/effects/LeafField';
import { HERO_PHOTO } from '../../../data/placeholders';
import './Hero.css';

/**
 * HERO. Dos animaciones:
 *  1) Intro al cargar: isotipo → logo (dominante, con blur/scale) → tag
 *     → sub → cue → hojas (back.out, stagger random).
 *  2) Pin scroll-driven (dock): al hacer scroll las hojas se agrupan y
 *     se deslizan hacia arriba, la foto hace parallax, el overlay
 *     oscurece y el contenido se acopla y desvanece.
 */
export default function Hero() {
  const root = useRef(null);
  const reduce = usePrefersReducedMotion();
  const isMobile = useMediaQuery('(max-width: 700px)');
  const leaves = useLeaves(isMobile ? 9 : 15);

  useIsomorphicLayoutEffect(() => {
    const ctx = gsap.context((self) => {
      const q = self.selector;
      const leafEls = q('.leaf');

      if (!reduce) {
        // 1) Intro
        gsap
          .timeline({ defaults: { ease: 'power3.out' }, delay: 0.35 })
          .from('.hero__iso', { autoAlpha: 0, scale: 0.5, y: 18, filter: 'blur(8px)', duration: 0.9 })
          .from('.hero__logo', { autoAlpha: 0, scale: 1.14, yPercent: 6, filter: 'blur(14px)', duration: 1.05 }, '-=.45')
          .from('.hero__tag', { autoAlpha: 0, y: 16, duration: 0.7 }, '-=.55')
          .from('.hero__sub', { autoAlpha: 0, y: 16, duration: 0.7 }, '-=.5')
          .from('.hero__cue', { autoAlpha: 0, duration: 0.6 }, '-=.35')
          .from(leafEls, {
            autoAlpha: 0,
            scale: 0,
            rotate: '-=40',
            transformOrigin: '50% 50%',
            ease: 'back.out(1.7)',
            stagger: { each: 0.045, from: 'random' },
            duration: 0.7,
          }, '-=1');

        // 2) Dock (pin + scrub): hojas se agrupan y suben, contenido se acopla
        const dock = gsap.timeline({
          scrollTrigger: {
            trigger: '.hero',
            start: 'top top',
            end: '+=115%',
            scrub: 1,
            pin: true,
            anticipatePin: 1,
          },
        });
        dock
          .to(leafEls, {
            x: (i, el) => +el.dataset.dx,
            y: (i, el) => +el.dataset.dy,
            rotate: 0,
            scale: 0.42,
            ease: 'power2.inOut',
            duration: 0.5,
          }, 0)
          .to('.hero__photo', { yPercent: 12, scale: 1.08, ease: 'none', duration: 1 }, 0)
          .to('.hero__overlay', { opacity: 0.96, duration: 1 }, 0)
          .to('.hero__content', { scale: 0.6, yPercent: -14, autoAlpha: 0, ease: 'power2.in', duration: 0.5 }, 0.15)
          .to(leafEls, {
            y: '-=300',
            autoAlpha: 0,
            stagger: { each: 0.02, from: 'center' },
            ease: 'power2.in',
            duration: 0.5,
          }, 0.5);
      }
    }, root);

    return () => ctx.revert();
  }, [reduce, leaves]);

  return (
    <header className="hero" id="hero" ref={root}>
      <div className="hero__media">
        <img
          className="hero__photo"
          src={HERO_PHOTO}
          alt=""
          onLoad={() => ScrollTrigger.refresh()}
          onError={(e) => {
            e.currentTarget.style.display = 'none';
          }}
        />
        <div className="hero__overlay" />
        <div className="hero__grain" />
      </div>

      <LeafField leaves={leaves} />

      <div className="hero__content">
        <Isotipo className="hero__iso" />
        <div className="hero__logo">
          <Logo />
        </div>
        <p className="hero__tag">Reciclaje · Energía · Sostenibilidad</p>
        <p className="hero__sub">
          La plataforma que mide el impacto real del reciclaje de las empresas
          de Santa Cruz — y premia a quienes reciclan mejor.
        </p>
      </div>

      <div className="hero__cue">
        <div className="mouse" />
        <span>Scroll</span>
      </div>
    </header>
  );
}
