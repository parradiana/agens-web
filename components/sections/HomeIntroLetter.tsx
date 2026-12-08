'use client';

import { useEffect, useRef } from 'react';
import {
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
  type MotionStyle,
  type MotionValue,
} from 'framer-motion';
import { HERO_REEL_VIDEO, HERO_REEL_POSTER } from '@/lib/assets';

/** Contornos del isotipo "A" de Agens (viewBox 1579.5 × 1608.25): borde exterior y triángulo interior. */
const LOGO_WIDTH = 1579.5;
const LOGO_HEIGHT = 1608.25;
const LOGO_CONTOURS: { vertices: [number, number][]; samples: number }[] = [
  {
    vertices: [
      [812.11, 0],
      [227.47, 0],
      [494.55, 576.98],
      [0, 1448.51],
      [892.62, 1448.51],
      [971.85, 1608.25],
      [1579.5, 1608.25],
    ],
    samples: 150,
  },
  {
    vertices: [
      [442.8, 1016.58],
      [570.59, 766.11],
      [698.38, 1016.58],
    ],
    samples: 36,
  },
];

const RED = '#D4170A';
/** Escala con la que el reel arranca, chico, detrás del isotipo. */
const REEL_START_SCALE = 0.16;
/** Duración (ms) del armado inicial: las líneas arrancan desordenadas y forman la A. */
const INTRO_DURATION = 2200;

interface LogoPoint {
  contour: number;
  /** Posición dentro del isotipo, normalizada 0–1 */
  homeX: number;
  homeY: number;
  /** Posición desordenada, normalizada 0–1 respecto de la pantalla */
  scatterX: number;
  scatterY: number;
  phase: number;
  chaos: number;
}

/** Generador determinista: el desorden es el mismo en cada carga. */
function createRandom(seed: number) {
  let state = seed;

  return () => {
    state = (state * 1664525 + 1013904223) % 4294967296;

    return state / 4294967296;
  };
}

/** Reparte puntos a distancia pareja a lo largo de cada contorno cerrado. */
function buildPoints(): LogoPoint[] {
  const random = createRandom(7);
  const points: LogoPoint[] = [];

  LOGO_CONTOURS.forEach(({ vertices, samples }, contour) => {
    const lengths = vertices.map(([x, y], index) => {
      const [nextX, nextY] = vertices[(index + 1) % vertices.length];

      return Math.hypot(nextX - x, nextY - y);
    });
    const total = lengths.reduce((sum, length) => sum + length, 0);

    // Cada lado arranca exacto en su vértice, así las esquinas del isotipo quedan filosas
    vertices.forEach(([x, y], edge) => {
      const [nextX, nextY] = vertices[(edge + 1) % vertices.length];
      const edgeSamples = Math.max(Math.round((samples * lengths[edge]) / total), 1);

      for (let sample = 0; sample < edgeSamples; sample += 1) {
        const ratio = sample / edgeSamples;

        points.push({
          contour,
          homeX: (x + (nextX - x) * ratio) / LOGO_WIDTH,
          homeY: (y + (nextY - y) * ratio) / LOGO_HEIGHT,
          scatterX: random() * 1.3 - 0.15,
          scatterY: random() * 1.3 - 0.15,
          phase: random() * Math.PI * 2,
          chaos: 1,
        });
      }
    });
  });

  return points;
}

function easeInOut(value: number) {
  return value < 0.5 ? 2 * value * value : 1 - Math.pow(-2 * value + 2, 2) / 2;
}

/**
 * Dibuja el isotipo como una línea de puntos unidos: desordenados forman una maraña,
 * ordenados forman la A. El mouse desarma la zona por la que pasa y el scroll la desarma entera.
 */
function LogoCanvas({ scrollProgress }: { scrollProgress: MotionValue<number> }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas?.getContext('2d');

    if (!canvas || !context) {
      return;
    }

    const points = buildPoints();
    const pointer = { x: -1, y: -1, movedAt: 0 };
    const startedAt = performance.now();
    let width = 0;
    let height = 0;
    let frame = 0;

    const resize = () => {
      const ratio = Math.min(window.devicePixelRatio || 1, 2);

      width = canvas.clientWidth;
      height = canvas.clientHeight;
      canvas.width = width * ratio;
      canvas.height = height * ratio;
      context.setTransform(ratio, 0, 0, ratio, 0, 0);
    };

    const onPointerMove = (event: PointerEvent) => {
      pointer.x = event.clientX;
      pointer.y = event.clientY;
      pointer.movedAt = performance.now();
    };

    const draw = (now: number) => {
      frame = requestAnimationFrame(draw);

      const scroll = scrollProgress.get();

      if (scroll >= 0.62) {
        context.clearRect(0, 0, width, height);

        return;
      }

      // El isotipo ocupa el centro, debajo del header
      const logoHeight = Math.min(height * 0.64, (width * 0.8 * LOGO_HEIGHT) / LOGO_WIDTH);
      const logoWidth = (logoHeight * LOGO_WIDTH) / LOGO_HEIGHT;
      const left = (width - logoWidth) / 2;
      const top = (height - logoHeight) / 2 + height * 0.04;

      const intro = 1 - easeInOut(Math.min((now - startedAt) / INTRO_DURATION, 1));
      const scrollChaos = Math.min(Math.max((scroll - 0.03) / 0.4, 0), 1);
      const pointerStrength = Math.max(1 - (now - pointer.movedAt) / 900, 0);
      const pointerRadius = Math.min(width, height) * 0.26;

      let order = 1;

      const positions = points.map((point) => {
        const homeX = left + point.homeX * logoWidth;
        const homeY = top + point.homeY * logoHeight;

        const distance = Math.hypot(homeX - pointer.x, homeY - pointer.y);
        const pointerChaos = pointer.x < 0 ? 0 : Math.max(1 - distance / pointerRadius, 0) * pointerStrength * 0.85;
        const target = Math.max(intro, scrollChaos, pointerChaos);

        point.chaos += (target - point.chaos) * 0.07;
        order = Math.min(order, 1 - point.chaos);

        const drift = now / 2600 + point.phase;
        const scatterX = point.scatterX * width + Math.cos(drift) * 26;
        const scatterY = point.scatterY * height + Math.sin(drift * 1.3) * 26;
        const mix = easeInOut(point.chaos);

        return {
          contour: point.contour,
          x: homeX + (scatterX - homeX) * mix,
          y: homeY + (scatterY - homeY) * mix,
        };
      });

      context.clearRect(0, 0, width, height);

      const path = new Path2D();

      LOGO_CONTOURS.forEach((_, contour) => {
        const contourPoints = positions.filter((position) => position.contour === contour);

        contourPoints.forEach((position, index) => {
          if (index === 0) {
            path.moveTo(position.x, position.y);
          } else {
            path.lineTo(position.x, position.y);
          }
        });
        path.closePath();
      });

      // Recién cuando todos los puntos están en su lugar la A se llena de rojo
      const fill = Math.pow(Math.max(order, 0), 6);

      if (fill > 0.01) {
        context.globalAlpha = fill;
        context.fillStyle = RED;
        context.fill(path, 'evenodd');
      }

      context.globalAlpha = 1;
      context.strokeStyle = RED;
      context.lineWidth = 1.4;
      context.lineJoin = 'round';
      context.stroke(path);

      context.fillStyle = RED;
      context.globalAlpha = 1 - fill;
      positions.forEach((position, index) => {
        if (index % 3 === 0) {
          context.beginPath();
          context.arc(position.x, position.y, 2.6, 0, Math.PI * 2);
          context.fill();
        }
      });
      context.globalAlpha = 1;
    };

    resize();
    window.addEventListener('resize', resize);
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    frame = requestAnimationFrame(draw);

    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', onPointerMove);
    };
  }, [scrollProgress]);

  return <canvas ref={canvasRef} className="block h-full w-full" aria-hidden="true" />;
}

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
 * Apertura de la home: el isotipo "A" de Agens se arma a partir de una maraña de líneas rojas.
 * Al scrollear, las líneas se desarman y el reel crece desde el centro hasta su marco redondeado.
 */
export function HomeIntroLetter() {
  const sectionRef = useRef<HTMLElement>(null);
  const reduceMotion = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start start', 'end end'],
  });
  const logoOpacity = useTransform(scrollYProgress, [0.3, 0.58], [1, 0], { clamp: true });
  const reelScale = useTransform(scrollYProgress, [0.12, 0.85], [REEL_START_SCALE, 1], { clamp: true });
  const reelOpacity = useTransform(scrollYProgress, [0.12, 0.3], [0, 1], { clamp: true });
  // El radio se compensa con la escala para que la esquina se vea igual durante todo el recorrido
  const radiusScale = useTransform(reelScale, (value) => 1 / value);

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
      <div className="sticky top-0 h-screen overflow-hidden bg-black">
        <div className="letter-reel-frame">
          <motion.div
            className="letter-reel"
            style={{ scale: reelScale, opacity: reelOpacity, '--reel-radius-scale': radiusScale } as MotionStyle}
          >
            <ReelVideo />
          </motion.div>
        </div>

        <motion.div className="pointer-events-none absolute inset-0" style={{ opacity: logoOpacity }}>
          <LogoCanvas scrollProgress={scrollYProgress} />
        </motion.div>
      </div>
    </section>
  );
}
