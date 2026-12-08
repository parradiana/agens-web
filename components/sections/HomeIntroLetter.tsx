'use client';

import { useEffect, useRef } from 'react';
import {
  motion,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
  type MotionStyle,
} from 'framer-motion';
import { HERO_REEL_VIDEO, HERO_REEL_POSTER } from '@/lib/assets';

/** Cantidad de capas apiladas que forman el canto de la letra y separación entre ellas (px). */
const LAYERS = 34;
const LAYER_GAP = 5;

/** Escala con la que el reel arranca, chico, detrás de la letra. */
const REEL_START_SCALE = 0.16;

const SPRING = { stiffness: 60, damping: 18, mass: 0.6 };

function ReelVideo() {
  return (
    <video
      className="block h-full w-full object-cover"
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
 * Apertura de la home: la "A" de Agens como un volumen rojo que gira con el mouse.
 * Al scrollear, la letra se viene encima y el reel crece desde el centro hasta su marco redondeado.
 */
export function HomeIntroLetter() {
  const sectionRef = useRef<HTMLElement>(null);
  const reduceMotion = useReducedMotion();

  const pointerX = useMotionValue(0);
  const pointerY = useMotionValue(0);
  const rotateY = useSpring(useTransform(pointerX, [-1, 1], [-32, 32]), SPRING);
  const rotateX = useSpring(useTransform(pointerY, [-1, 1], [14, -14]), SPRING);

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start start', 'end end'],
  });
  const letterScale = useTransform(scrollYProgress, [0, 0.6], [1, 7], { clamp: true });
  const letterOpacity = useTransform(scrollYProgress, [0.25, 0.55], [1, 0], { clamp: true });
  const reelScale = useTransform(scrollYProgress, [0.12, 0.85], [REEL_START_SCALE, 1], { clamp: true });
  const reelOpacity = useTransform(scrollYProgress, [0.1, 0.3], [0, 1], { clamp: true });
  // El radio se compensa con la escala para que la esquina se vea igual durante todo el recorrido
  const radiusScale = useTransform(reelScale, (value) => 1 / value);

  useEffect(() => {
    if (reduceMotion) {
      return;
    }

    const onPointerMove = (event: PointerEvent) => {
      pointerX.set((event.clientX / window.innerWidth) * 2 - 1);
      pointerY.set((event.clientY / window.innerHeight) * 2 - 1);
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });

    return () => {
      window.removeEventListener('pointermove', onPointerMove);
    };
  }, [pointerX, pointerY, reduceMotion]);

  if (reduceMotion) {
    return (
      <section id="hero" className="relative -mt-[129px] h-screen w-full bg-black" aria-label="Hero">
        <div className="letter-reel-frame">
          <div className="letter-reel">
            <ReelVideo />
          </div>
        </div>
      </section>
    );
  }

  return (
    <section ref={sectionRef} id="hero" className="relative -mt-[129px] h-[260vh] w-full" aria-label="Hero">
      <div className="letter-stage sticky top-0 h-screen overflow-hidden bg-black">
        <div className="letter-reel-frame">
          <motion.div
            className="letter-reel"
            style={{ scale: reelScale, opacity: reelOpacity, '--reel-radius-scale': radiusScale } as MotionStyle}
          >
            <ReelVideo />
          </motion.div>
        </div>

        <motion.div
          className="pointer-events-none absolute inset-0 grid place-items-center"
          style={{ scale: letterScale, opacity: letterOpacity }}
          aria-hidden="true"
        >
          <div className="letter-sway">
            <motion.div className="letter-volume" style={{ rotateX, rotateY }}>
              {Array.from({ length: LAYERS }, (_, index) => (
                <span
                  key={index}
                  className={index === 0 ? 'letter-face' : 'letter-side'}
                  style={{ transform: `translateZ(${-index * LAYER_GAP}px)` }}
                >
                  A
                </span>
              ))}
            </motion.div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
