import { useState, useRef } from "react";
import { gsap, ScrollTrigger } from "../../lib/gsap";
import useIsomorphicLayoutEffect from "../../hooks/useIsomorphicLayoutEffect";
import usePrefersReducedMotion from "../../hooks/usePrefersReducedMotion";
import Logo from "../brand/Logo";
import Button from "../ui/Button";
import "./Navbar.css";

const LINKS = [
  { href: "#ranking", label: "Ranking" },
  { href: "#impacto", label: "Impacto" },
  { href: "#afiliate", label: "Afíliate" },
];

/**
 * Barra de navegación. Se vuelve sólida cuando el hero sale de vista
 * (ScrollTrigger sobre #hero) y anima la entrada de sus items al cargar.
 */
export default function Navbar({ onLogin }) {
  const [solid, setSolid] = useState(false);
  const rightRef = useRef(null);
  const reduce = usePrefersReducedMotion();

  // Sólido al pasar el hero
  useIsomorphicLayoutEffect(() => {
    const hero = document.querySelector("#hero");
    if (!hero) return;
    const st = ScrollTrigger.create({
      trigger: hero,
      start: "bottom 60%",
      onEnter: () => setSolid(true),
      onLeaveBack: () => setSolid(false),
    });
    return () => st.kill();
  }, []);

  // Entrada de los items (mismo tempo que la intro del hero)
  useIsomorphicLayoutEffect(() => {
    if (reduce || !rightRef.current) return;
    const ctx = gsap.context(() => {
      gsap.from(".nav__right > *", {
        autoAlpha: 0,
        y: -12,
        stagger: 0.08,
        duration: 0.5,
        ease: "power3.out",
        delay: 0.35,
      });
    }, rightRef);
    return () => ctx.revert();
  }, [reduce]);

  return (
    <nav className={`nav${solid ? " nav--solid" : ""}`}>
      <a className="nav__logo" href="#hero" aria-label="Fundares · inicio">
        <Logo />
      </a>
      <div className="nav__right" ref={rightRef}>
        {LINKS.map((l) => (
          <a key={l.href} className="nav__link nav__link--hide" href={l.href}>
            {l.label}
          </a>
        ))}
        <Button variant="ghost" onClick={onLogin}>
          Iniciar sesión
        </Button>
      </div>
    </nav>
  );
}
