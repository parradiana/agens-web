'use client';

import { useEffect, useRef } from 'react';
import { usePathname } from 'next/navigation';
import Lenis from 'lenis';
import 'lenis/dist/lenis.css';

/**
 * Scroll suavizado en todo el sitio. Solo se activa con mouse o trackpad: en pantallas táctiles
 * el scroll nativo ya es fluido y las secciones fijas se llevan mejor con él.
 * Se pausa mientras un modal bloquea el scroll del body.
 */
export function SmoothScroll() {
  const pathname = usePathname();
  const lenisRef = useRef<Lenis | null>(null);

  useEffect(() => {
    const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (!finePointer || reduceMotion) {
      return;
    }

    const lenis = new Lenis({ autoRaf: true, anchors: true, lerp: 0.1 });
    lenisRef.current = lenis;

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
      lenisRef.current = null;
    };
  }, []);

  // Al cambiar de página el scroll suavizado conserva su posición anterior y arrastra la página nueva
  // de vuelta hacia abajo: se lo lleva arriba de una, salvo que el enlace apunte a un ancla.
  useEffect(() => {
    if (window.location.hash) {
      return;
    }
    lenisRef.current?.scrollTo(0, { immediate: true, force: true });
  }, [pathname]);

  return null;
}
