import { useState, useRef } from "react";
import { gsap, ScrollTrigger } from "../../../lib/gsap";
import useIsomorphicLayoutEffect from "../../../hooks/useIsomorphicLayoutEffect";
import usePrefersReducedMotion from "../../../hooks/usePrefersReducedMotion";
import { RANKINGS } from "../../../data/rankings.mock";
import {
  RANKING_SCOPES,
  getRankingForScope,
  getPodiumOrder,
} from "../../../data/rubros";
import PodiumColumn from "../components/PodiumColumn";
import "./TopThree.css";

/**
 * Ranking Fundares (sección única). Un selector elige el alcance
 * (Top General o un rubro) y el Top 3 se redibuja como barras que
 * "suben" rápido. Al cambiar el selector, las barras vuelven a subir.
 */
export default function TopThree() {
  const reduce = usePrefersReducedMotion();
  const rootRef = useRef(null);
  const [scope, setScope] = useState("general");

  const top3 = getRankingForScope(RANKINGS, scope);
  const podium = getPodiumOrder(top3);

  // Entrada (una vez): encabezado + selector
  useIsomorphicLayoutEffect(() => {
    if (reduce) return;
    const ctx = gsap.context(() => {
      gsap.from(".rank__head > *", {
        scrollTrigger: {
          trigger: rootRef.current,
          start: "top 80%",
          once: true,
        },
        y: 28,
        autoAlpha: 0,
        stagger: 0.1,
        duration: 0.6,
        ease: "power3.out",
      });
    }, rootRef);
    return () => ctx.revert();
  }, [reduce]);

  // Subida de las barras: la 1ª vez al entrar en viewport, y cada vez
  // que cambia el alcance (si ya está a la vista, sube de inmediato).
  useIsomorphicLayoutEffect(() => {
    if (reduce) return;
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ paused: true });
      tl.from(".col__fill", {
        scaleY: 0,
        transformOrigin: "bottom",
        stagger: 0.09,
        duration: 0.5,
        ease: "power4.out",
      })
        .from(
          ".col__rank",
          { autoAlpha: 0, y: 24, stagger: 0.09, duration: 0.35 },
          "<.15",
        )
        .from(
          ".col__avatar",
          {
            autoAlpha: 0,
            scale: 0.4,
            stagger: 0.09,
            ease: "back.out(2)",
            duration: 0.4,
          },
          "<",
        )
        .from(
          ".col__chip",
          { autoAlpha: 0, y: 14, stagger: 0.09, duration: 0.35 },
          "<.05",
        )
        .to(
          ".col--1 .col__crown",
          { autoAlpha: 1, y: 0, duration: 0.3, ease: "back.out(2)" },
          "-=.1",
        );

      const rect = rootRef.current.getBoundingClientRect();
      const inView = rect.top < window.innerHeight * 0.7 && rect.bottom > 0;
      if (inView) {
        tl.play();
      } else {
        ScrollTrigger.create({
          trigger: rootRef.current,
          start: "top 70%",
          once: true,
          onEnter: () => tl.play(),
        });
      }
    }, rootRef);
    return () => ctx.revert();
  }, [scope, reduce]);

  return (
    <section className="section rank-bg" id="ranking" ref={rootRef}>
      <div className="blob blob--1" />
      <div className="blob blob--2" />
      <div className="wrap">
        <div className="rank__head sec-head">
          <span className="eyebrow">Ranking Fundares</span>
          <h2>
            Las <span className="tealword">tres más intensas</span> en reciclaje
          </h2>
          <p>
            Elegí el alcance: el Top 3 general o por rubro, medido por IFIR.
          </p>
        </div>

        <div
          className="rank__filter"
          role="tablist"
          aria-label="Alcance del ranking"
        >
          {RANKING_SCOPES.map((s) => (
            <button
              key={s.value}
              type="button"
              role="tab"
              aria-selected={scope === s.value}
              className={`rank__chip${scope === s.value ? " is-active" : ""}`}
              onClick={() => setScope(s.value)}
            >
              {s.label}
            </button>
          ))}
        </div>

        {/* key={scope} fuerza el remontaje para que las barras reinicien la subida */}
        <div className="podium" key={scope}>
          {podium.map((entry) => (
            <PodiumColumn
              key={entry.idEmpresa}
              entry={entry}
              place={entry.place}
              height={entry.height}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
