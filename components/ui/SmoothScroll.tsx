'use client';

import { useEffect } from 'react';
import Lenis from 'lenis';
import 'lenis/dist/lenis.css';

/**
 * Scroll suavizado en todo el sitio. Solo se activa con mouse o trackpad: en pantallas táctiles
 * el scroll nativo ya es fluido y las secciones fijas se llevan mejor con él.
 * Se pausa mientras un modal bloquea el scroll del body.
 */
export function SmoothScroll() {
  useEffect(() => {
    const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (!finePointer || reduceMotion) {
      return;
    }

    const lenis = new Lenis({ autoRaf: true, anchors: true, lerp: 0.1 });

    const syncWithBodyLock = () => {
      if (document.body.style.overflow === 'hidden') {
        lenis.stop();
      } else {
        lenis.start();
      }
    };

    const observer = new MutationObserver(syncWithBodyLock);
    observer.observe(document.body, { attributes: true, attributeFilter: ['style'] });

    return () => {
      observer.disconnect();
      lenis.destroy();
    };
  }, []);

  return null;
}
