'use client';

import { useRef, type ReactNode } from 'react';
import { motion, useReducedMotion, useScroll, useSpring, useTransform } from 'framer-motion';

type ScrollOffset = NonNullable<Parameters<typeof useScroll>[0]>['offset'];

interface ScrollRevealProps {
  children: ReactNode;
  className?: string;
  /** Para enlaces con ancla */
  id?: string;
  /** Desplazamiento vertical inicial, en px */
  offsetY?: number;
  /** Escala inicial */
  scaleFrom?: number;
  /** Giro inicial, en grados */
  rotateFrom?: number;
  /** Fracción del recorrido (0–1) que espera antes de empezar: sirve para escalonar elementos vecinos */
  delay?: number;
  /** Tramo de scroll que recorre la entrada. Por defecto, desde que asoma hasta el 62% de la pantalla */
  offset?: ScrollOffset;
}

const DEFAULT_OFFSET: ScrollOffset = ['start 1', 'start 0.62'];
const SPRING = { stiffness: 110, damping: 24, mass: 0.35 };

/**
 * Entrada ligada al scroll: el contenido sube, aparece y se acomoda a medida que se scrollea,
 * en vez de dispararse una sola vez. Un resorte suaviza el movimiento.
 */
export function ScrollReveal({
  children,
  className,
  id,
  offsetY = 90,
  scaleFrom = 1,
  rotateFrom = 0,
  delay = 0,
  offset = DEFAULT_OFFSET,
}: ScrollRevealProps) {
  const ref = useRef<HTMLDivElement>(null);
  const reduceMotion = useReducedMotion();

  const { scrollYProgress } = useScroll({ target: ref, offset });
  const progress = useSpring(useTransform(scrollYProgress, [delay, 1], [0, 1], { clamp: true }), SPRING);

  const y = useTransform(progress, [0, 1], [offsetY, 0]);
  const opacity = useTransform(progress, [0, 0.7], [0, 1]);
  const scale = useTransform(progress, [0, 1], [scaleFrom, 1]);
  const rotate = useTransform(progress, [0, 1], [rotateFrom, 0]);

  if (reduceMotion) {
    return (
      <div ref={ref} className={className}>
        {children}
      </div>
    );
  }

  return (
    <motion.div ref={ref} id={id} className={className} style={{ y, opacity, scale, rotate }}>
      {children}
    </motion.div>
  );
}
