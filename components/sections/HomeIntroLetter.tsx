'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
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
const LOGO_CONTOURS: { vertices: [number, number][] }[] = [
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
  },
  {
    vertices: [
      [442.8, 1016.58],
      [570.59, 766.11],
      [698.38, 1016.58],
    ],
  },
];

const RED = '#D4170A';
/** Escala con la que el reel arranca, chico, detrás del isotipo. */
const REEL_START_SCALE = 0.16;
/** Espesor del volumen, en unidades del viewBox del isotipo. */
const LOGO_DEPTH = 300;
/** Velocidad de giro en reposo y con el cursor encima (radianes por segundo). */
const SPIN_IDLE = 0.45;
const SPIN_HOVER = 3.2;
/** Duración (s) de la entrada: el isotipo llega girando y creciendo. */
const INTRO_DURATION = 1.6;

function easeOut(value: number) {
  return 1 - Math.pow(1 - value, 3);
}

/**
 * El isotipo como un volumen rojo que gira solo. Se inclina hacia el cursor, una luz lo sigue
 * y, al pasarle por encima, acelera el giro. Con el scroll se viene encima de la cámara.
 */
function LogoVolume({ scrollProgress, onReady }: { scrollProgress: MotionValue<number>; onReady: () => void }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;

    if (!canvas) {
      return;
    }

    let disposed = false;
    let cleanup = () => {};

    // La librería 3D se carga aparte, así no pesa en el resto del sitio
    import('three').then((THREE) => {
      if (disposed) {
        return;
      }

      const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 100);
      const cameraDistance = 10;

      camera.position.z = cameraDistance;

      // Contornos del SVG (el eje Y del SVG crece hacia abajo, acá hacia arriba)
      const [outer, inner] = LOGO_CONTOURS.map(({ vertices }) =>
        vertices.map(([x, y]) => new THREE.Vector2(x, LOGO_HEIGHT - y)),
      );
      const shape = new THREE.Shape(outer);

      shape.holes.push(new THREE.Path(inner));

      const geometry = new THREE.ExtrudeGeometry(shape, {
        depth: LOGO_DEPTH,
        bevelEnabled: true,
        bevelThickness: 14,
        bevelSize: 10,
        bevelSegments: 3,
      });

      geometry.center();

      const material = new THREE.MeshStandardMaterial({ color: RED, metalness: 0.15, roughness: 0.42 });
      const mesh = new THREE.Mesh(geometry, material);
      const pivot = new THREE.Group();

      pivot.add(mesh);
      scene.add(pivot);

      const cursorLight = new THREE.PointLight(0xffffff, 60, 0, 2);
      const keyLight = new THREE.DirectionalLight(0xffffff, 2.4);

      keyLight.position.set(-3, 4, 6);
      cursorLight.position.set(0, 0, 4);
      scene.add(new THREE.AmbientLight(0xffffff, 0.55), keyLight, cursorLight);

      const raycaster = new THREE.Raycaster();
      const pointer = new THREE.Vector2(0, 0);
      const clock = new THREE.Clock();
      let hasPointer = false;
      let baseScale = 1;
      let spin = 0;
      let spinSpeed = SPIN_IDLE;
      let hoverScale = 1;
      let tiltX = 0;
      let tiltY = 0;
      let frame = 0;

      const resize = () => {
        const width = canvas.clientWidth;
        const height = canvas.clientHeight;

        renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
        renderer.setSize(width, height, false);
        camera.aspect = width / height;
        camera.updateProjectionMatrix();

        // El isotipo ocupa hasta el 56% del alto o el 60% del ancho, lo que quede más chico
        const visibleHeight = 2 * cameraDistance * Math.tan((camera.fov * Math.PI) / 360);
        const visibleWidth = visibleHeight * camera.aspect;

        baseScale = Math.min((visibleHeight * 0.56) / LOGO_HEIGHT, (visibleWidth * 0.6) / LOGO_WIDTH);
      };

      const onPointerMove = (event: PointerEvent) => {
        pointer.set((event.clientX / window.innerWidth) * 2 - 1, -(event.clientY / window.innerHeight) * 2 + 1);
        hasPointer = true;
      };

      const draw = () => {
        frame = requestAnimationFrame(draw);

        const delta = Math.min(clock.getDelta(), 0.05);
        const scroll = scrollProgress.get();

        if (scroll >= 0.62) {
          return;
        }

        let hovered = false;

        if (hasPointer) {
          raycaster.setFromCamera(pointer, camera);
          hovered = raycaster.intersectObject(mesh).length > 0;
        }

        // Sobre el isotipo el giro se acelera y el volumen crece apenas; al salir vuelve solo a su ritmo
        spinSpeed += ((hovered ? SPIN_HOVER : SPIN_IDLE) - spinSpeed) * Math.min(delta * 3, 1);
        hoverScale += ((hovered ? 1.08 : 1) - hoverScale) * Math.min(delta * 5, 1);
        spin += spinSpeed * delta;

        tiltX += (-pointer.y * 0.32 - tiltX) * Math.min(delta * 4, 1);
        tiltY += (pointer.x * 0.45 - tiltY) * Math.min(delta * 4, 1);

        const intro = easeOut(Math.min(clock.elapsedTime / INTRO_DURATION, 1));
        const scrollPush = Math.min(Math.max(scroll / 0.6, 0), 1);

        pivot.rotation.set(tiltX, spin + tiltY + (1 - intro) * -2.4 + scrollPush * 1.6, 0);
        pivot.scale.setScalar(baseScale * hoverScale * (0.55 + 0.45 * intro) * (1 + scrollPush * 2.6));
        pivot.position.y = -0.25;
        cursorLight.position.set(pointer.x * 5, pointer.y * 3, 4);

        renderer.render(scene, camera);
      };

      resize();
      onReady();
      window.addEventListener('resize', resize);
      window.addEventListener('pointermove', onPointerMove, { passive: true });
      frame = requestAnimationFrame(draw);

      cleanup = () => {
        cancelAnimationFrame(frame);
        window.removeEventListener('resize', resize);
        window.removeEventListener('pointermove', onPointerMove);
        geometry.dispose();
        material.dispose();
        renderer.dispose();
      };
    });

    return () => {
      disposed = true;
      cleanup();
    };
  }, [scrollProgress, onReady]);

  return <canvas ref={canvasRef} className="block h-full w-full" aria-hidden="true" />;
}

/** Trazo del isotipo para el SVG plano que se ve mientras carga el volumen 3D. */
const LOGO_PATH = LOGO_CONTOURS.map(
  ({ vertices }) => `M${vertices.map(([x, y]) => `${x} ${y}`).join('L')}Z`,
).join('');

/** El isotipo plano: viene en el HTML, así la apertura nunca arranca vacía. */
function LogoPlaceholder({ hidden }: { hidden: boolean }) {
  return (
    <svg
      viewBox={`0 0 ${LOGO_WIDTH} ${LOGO_HEIGHT}`}
      className={`absolute left-1/2 top-1/2 h-[40vh] -translate-x-1/2 -translate-y-1/2 transition-opacity duration-500 ${
        hidden ? 'opacity-0' : 'opacity-100'
      }`}
      aria-hidden="true"
    >
      <path d={LOGO_PATH} fill={RED} fillRule="evenodd" />
    </svg>
  );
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
 * Apertura de la home: el isotipo "A" de Agens como un volumen rojo que gira.
 * Al scrollear, el isotipo se viene encima y el reel crece desde el centro hasta su marco redondeado.
 */
export function HomeIntroLetter() {
  const sectionRef = useRef<HTMLElement>(null);
  const reduceMotion = useReducedMotion();
  const [volumeReady, setVolumeReady] = useState(false);
  const handleVolumeReady = useCallback(() => setVolumeReady(true), []);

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
          <LogoPlaceholder hidden={volumeReady} />
          <LogoVolume scrollProgress={scrollYProgress} onReady={handleVolumeReady} />
        </motion.div>
      </div>
    </section>
  );
}
