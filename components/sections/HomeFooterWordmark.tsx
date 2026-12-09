'use client';

import { useRef } from 'react';
import { motion, useInView, useReducedMotion } from 'framer-motion';

/**
 * Marca gigante del pie. Sube una sola vez cuando asoma en pantalla: no depende de llegar al último píxel
 * del scroll, que en teléfonos (barra del navegador) no siempre se alcanza y la dejaba cortada.
 */
export function HomeFooterWordmark() {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.15 });
  const reduceMotion = useReducedMotion();
  const shown = inView || !!reduceMotion;

  return (
    <div ref={ref} className="-mx-4 mt-[6vh] md:-mx-[50px]">
      <motion.svg
        className="-mb-[1.2vw] block w-full max-w-none"
        viewBox="0 0 742 84"
        preserveAspectRatio="none"
        role="img"
        aria-label="AgensAgency"
        initial={false}
        animate={{ y: shown ? 0 : '55%', opacity: shown ? 1 : 0 }}
        transition={{ duration: 0.9, ease: [0.2, 0.8, 0.2, 1] }}
      >
        <text
          x="0"
          y="78"
          textLength="742"
          lengthAdjust="spacingAndGlyphs"
          className="fill-red font-sans text-[100px] tracking-[-5px]"
        >
          <tspan fontWeight="700">AGENS</tspan>
          <tspan fontWeight="200">AGENCY</tspan>
        </text>
      </motion.svg>
    </div>
  );
}
