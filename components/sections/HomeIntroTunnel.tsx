'use client';

import { useRef, useSyncExternalStore, type CSSProperties } from 'react';
import { useTranslations } from 'next-intl';
import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import { HERO_REEL_VIDEO, HERO_REEL_POSTER } from '@/lib/assets';

const WALL_TEXT = Array(12).fill('AGENS').join(' ') + ' ';

/**
 * Variantes del túnel en evaluación; se eligen con `?hero=` en la dirección.
 * - tagline (por defecto): AGENS y la frase de la agencia, todo en blanco
 * - white: sólo AGENS en blanco
 * - red: sólo AGENS en rojo
 * - glow: AGENS en blanco con el resplandor rojo de "Trabajos seleccionados"
 * Cuando se elija una, se borran las demás y este selector.
 */
const VARIANTS = ['tagline', 'white', 'red', 'glow'] as const;
type Variant = (typeof VARIANTS)[number];

function subscribeToNothing() {
  return () => {};
}

function readVariant(): Variant {
  const value = new URLSearchParams(window.location.search).get('hero');
  return VARIANTS.find((variant) => variant === value) ?? 'tagline';
}

function readDefaultVariant(): Variant {
  return 'tagline';
}

/** Cada pared lleva tres filas que alternan trazo pesado y trazo fino. */
const WALLS = [
  { side: 'top', rows: ['bold', 'thin', 'bold'] },
  { side: 'bottom', rows: ['thin', 'bold', 'thin'] },
  { side: 'left', rows: ['bold', 'thin', 'bold'] },
  { side: 'right', rows: ['thin', 'bold', 'thin'] },
] as const;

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
 * Apertura de la home: un túnel de tipografía "AGENS" que el scroll atraviesa
 * hasta que el reel, al fondo, queda en un marco redondeado debajo del header.
 */
export function HomeIntroTunnel() {
  const t = useTranslations('Hero');
  const tHome = useTranslations('HomePage');
  const variant = useSyncExternalStore(subscribeToNothing, readVariant, readDefaultVariant);
  const tagline = Array(6).fill(tHome('tagline').replace(/^\/+/, '')).join(' — ') + ' — ';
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
  const hintOpacity = useTransform(scrollYProgress, [0, 0.25], [1, 0], { clamp: true });

  const scrollToWorks = () => {
    document
      .getElementById('trabajos-seleccionados')
      ?.scrollIntoView({ behavior: 'smooth' });
  };

  if (reduceMotion) {
    return (
      <section id="hero" className="tunnel-end-static relative -mt-[129px] h-screen w-full overflow-hidden bg-black" aria-label="Hero">
        <ReelVideo />
      </section>
    );
  }

  return (
    <section ref={sectionRef} id="hero" className="relative -mt-[129px] h-[280vh] w-full" aria-label="Hero">
      <div className="tunnel-stage sticky top-0 h-screen overflow-hidden bg-black" data-variant={variant}>
        <motion.div className="tunnel-room" style={{ '--tunnel-progress': progress, '--tunnel-frame': frame } as CSSProperties}>
          <div className="tunnel-end">
            <ReelVideo />
          </div>

          {WALLS.map((wall) => (
            <div key={wall.side} className={`tunnel-wall tunnel-wall-${wall.side}`} aria-hidden="true">
              <div className="absolute inset-0 flex flex-col justify-around">
                {wall.rows.map((weight, index) => {
                  const showTagline = weight === 'thin' && variant === 'tagline';

                  return (
                    <span
                      key={index}
                      className={`tunnel-row ${weight === 'thin' ? 'font-extralight' : ''} ${
                        showTagline ? 'tunnel-row-tagline' : ''
                      } ${index % 2 === 1 ? 'tunnel-row-reverse' : ''}`}
                    >
                      {showTagline ? tagline : WALL_TEXT}
                    </span>
                  );
                })}
              </div>
            </div>
          ))}
        </motion.div>

        <motion.button
          type="button"
          onClick={scrollToWorks}
          style={{ opacity: hintOpacity }}
          className="absolute bottom-8 left-1/2 z-10 flex -translate-x-1/2 cursor-pointer flex-col items-center gap-2 bg-transparent md:bottom-[40px]"
          aria-label={t('scrollDown')}
        >
          <span className="rounded-full bg-black px-3 py-1.5 font-sans text-[14px] font-normal uppercase text-white md:text-[16px]">
            {t('scrollDown')}
          </span>
          <svg
            width="14"
            height="46"
            viewBox="0 0 14 46"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            aria-hidden="true"
          >
            <path
              d="M7 0V44M1 38L7 44L13 38"
              stroke="white"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </motion.button>
      </div>
    </section>
  );
}
