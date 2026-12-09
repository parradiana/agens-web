'use client';

import { useRef, type CSSProperties } from 'react';
import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import { HERO_REEL_VIDEO, HERO_REEL_POSTER } from '@/lib/assets';

const WORDMARK_REPEATS = 6;

/** Cada pared lleva dos filas quietas de la marca AGENSAGENCY (como el logo), la segunda desfasada. */
const WALLS = ['top', 'bottom', 'left', 'right'] as const;
const ROWS = ['', 'tunnel-row-offset'] as const;

// Perspectiva y profundidad del túnel en vh (mismos valores que en globals.css)
const PERSPECTIVE = 70;
const DEPTH = 130;

function WordmarkRow({ className }: { className: string }) {
  return (
    <span className={`tunnel-row ${className}`}>
      {Array.from({ length: WORDMARK_REPEATS }, (_, index) => (
        <span key={index}>
          AGENS<span className="font-extralight">AGENCY</span>{' '}
        </span>
      ))}
    </span>
  );
}

function ReelVideo() {
  return (
    <video
      className="tunnel-reel block h-full w-full object-cover"
      autoPlay
      muted
      loop
      playsInline
      preload="auto"
      poster={HERO_REEL_POSTER}
      aria-hidden="true"
    >
      <source src={HERO_REEL_VIDEO} type="video/mp4" />
    </video>
  );
}

/**
 * Apertura de la home: un túnel con la marca AGENSAGENCY en rojo que el scroll atraviesa
 * hasta que el reel, al fondo, queda en un marco redondeado debajo del header.
 */
export function HomeIntroTunnel() {
  const sectionRef = useRef<HTMLElement>(null);
  const reduceMotion = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start start', 'end end'],
  });
  // El túnel termina de abrirse antes del final, así el reel queda un momento quieto en su marco
  const progress = useTransform(scrollYProgress, [0, 0.85], [0, 1], { clamp: true });
  // El margen alrededor del reel aparece al final, cuando las paredes ya salieron de cuadro
  const frame = useTransform(scrollYProgress, [0.82, 1], [0, 1], { clamp: true });
  // El reel se ve chico al fondo: el radio se agranda en la misma proporción para que la esquina
  // redondeada se note durante todo el recorrido y llegue al radio final sin saltos
  const radiusScale = useTransform(progress, (value) => 1 + (DEPTH / PERSPECTIVE) * (1 - value));

  if (reduceMotion) {
    return (
      <section id="hero" className="tunnel-end-static relative -mt-[129px] h-screen w-full overflow-hidden bg-black" aria-label="Hero">
        <ReelVideo />
      </section>
    );
  }

  return (
    <section ref={sectionRef} id="hero" className="relative -mt-[129px] h-[280vh] w-full" aria-label="Hero">
      <div className="tunnel-stage sticky top-0 h-screen overflow-hidden bg-black">
        <motion.div className="tunnel-room" style={{ '--tunnel-progress': progress, '--tunnel-frame': frame, '--tunnel-radius-scale': radiusScale } as CSSProperties}>
          <div className="tunnel-end">
            <ReelVideo />
          </div>

          {WALLS.map((side) => (
            <div key={side} className={`tunnel-wall tunnel-wall-${side}`} aria-hidden="true">
              <div className="absolute inset-0 flex flex-col justify-around">
                {ROWS.map((rowClass) => (
                  <WordmarkRow key={rowClass} className={rowClass} />
                ))}
              </div>
            </div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}
