'use client';

import { useCallback, useEffect, useRef, useState, type CSSProperties } from 'react';
import { AnimatePresence, motion, useInView, useReducedMotion, type Variants } from 'framer-motion';
import Image, { getImageProps } from 'next/image';
import { useLocale, useTranslations } from 'next-intl';
import { Link } from '@/i18n/navigation';
import { ReelPlayer } from '@/components/ui/ReelPlayer';
import { ScrollReveal } from '@/components/ui/ScrollReveal';
import { enterLandscapeFullscreen, exitLandscapeFullscreen } from '@/lib/landscape-fullscreen';
import { usePortraitPhone } from '@/lib/use-portrait-phone';
import { accentColorOrDefault } from '@/lib/utils';
import type { FeaturedWork } from '@/lib/sanity/types';

const EASE = [0.2, 0.8, 0.2, 1] as const;

// Las portadas son banners 10:3 y el cuadro las recorta: se piden más anchas para que no se pixelen
const POSTER_SIZES = '(max-width: 768px) 260vw, 150vw';

type Direction = 1 | -1;

const frameVariants: Variants = {
  enter: (direction: Direction) => ({
    x: direction === 1 ? '16%' : '-16%',
    rotateY: direction === 1 ? -32 : 32,
    scale: 0.72,
    opacity: 0,
    transformPerspective: 1400,
  }),
  center: { x: 0, rotateY: 0, scale: 1, opacity: 1, transformPerspective: 1400 },
  exit: (direction: Direction) => ({
    x: direction === 1 ? '-16%' : '16%',
    rotateY: direction === 1 ? 32 : -32,
    scale: 0.72,
    opacity: 0,
    transformPerspective: 1400,
  }),
};

const fadeVariants: Variants = {
  enter: { opacity: 0 },
  center: { opacity: 1 },
  exit: { opacity: 0 },
};

const brandVariants: Variants = {
  enter: { y: '40%', skewY: 4, opacity: 0 },
  center: { y: 0, skewY: 0, opacity: 1 },
  exit: { y: '40%', skewY: 4, opacity: 0 },
};

function pad(value: number) {
  return String(value).padStart(2, '0');
}

interface Props {
  works: FeaturedWork[];
}

export function HomeWorksShowcaseClient({ works }: Props) {
  const t = useTranslations('HomePage');
  const locale = useLocale() as 'es' | 'en';
  const reduceMotion = useReducedMotion();

  const sectionRef = useRef<HTMLElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const inView = useInView(sectionRef, { amount: 0.35 });
  // El video recién se pide cuando la vitrina está por entrar, para no competir con el reel del túnel
  const nearView = useInView(sectionRef, { once: true, margin: '0px 0px 800px 0px' });
  const isPortrait = usePortraitPhone();

  const [slide, setSlide] = useState<{ index: number; direction: Direction }>({ index: 0, direction: 1 });
  const [muted, setMuted] = useState(true);
  const [paused, setPaused] = useState(false);
  const [reelOpen, setReelOpen] = useState(false);

  const total = works.length;
  const work = works[slide.index];
  const title = work.title[locale];
  const accent = accentColorOrDefault(work.accentColor);
  // Los nombres largos se achican para no salirse de la pantalla
  const brandSize = `clamp(28px, min(11.5vw, ${(150 / Math.max(work.brand.length, 1)).toFixed(1)}vw), 260px)`;

  const goTo = useCallback(
    (target: number, direction: Direction) => {
      const index = (target + total) % total;
      setSlide((current) => {
        if (current.index === index) {
          return current;
        }
        return { index, direction };
      });
      setMuted(true);
      setPaused(false);
    },
    [total],
  );

  // El video sólo corre mientras la vitrina está en pantalla
  useEffect(() => {
    const video = videoRef.current;
    if (!video) {
      return;
    }
    if (!inView || paused || reelOpen) {
      video.pause();
      return;
    }
    video.play().catch(() => {});
  }, [inView, paused, reelOpen, slide.index, nearView]);

  useEffect(() => {
    if (!inView || reelOpen) {
      return;
    }
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === 'ArrowRight') {
        goTo(slide.index + 1, 1);
      }
      if (event.key === 'ArrowLeft') {
        goTo(slide.index - 1, -1);
      }
    }
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [inView, reelOpen, goTo, slide.index]);

  // Deja lista la portada de los trabajos vecinos para que el cambio no muestre un cuadro vacío
  useEffect(() => {
    [slide.index + 1, slide.index - 1].forEach((neighbor) => {
      const poster = works[(neighbor + total) % total].portadaUrl;
      if (poster) {
        const { props } = getImageProps({ src: poster, alt: '', fill: true, sizes: POSTER_SIZES });
        const image = new window.Image();
        image.sizes = props.sizes ?? '';
        image.srcset = props.srcSet ?? '';
        image.src = props.src;
      }
    });
  }, [slide.index, works, total]);

  function toggleSound() {
    const next = !muted;
    if (videoRef.current) {
      videoRef.current.muted = next;
    }
    setMuted(next);
    if (!next) {
      setPaused(false);
    }
  }

  // El reel se abre por encima de la página; en un teléfono en vertical intenta además pantalla completa horizontal
  function playReel() {
    if (isPortrait) {
      enterLandscapeFullscreen();
    }
    setReelOpen(true);
  }

  const closeReel = useCallback(() => {
    exitLandscapeFullscreen();
    setReelOpen(false);
  }, []);

  return (
    <section
      ref={sectionRef}
      id="trabajos-seleccionados"
      className="relative min-h-screen overflow-hidden bg-black px-4 pb-[6vh] pt-[110px] text-off-white md:px-[50px] md:pt-[130px]"
      style={{ '--accent': accent } as CSSProperties}
      aria-roledescription="carousel"
      aria-label={t('selectedWorks')}
    >
      <ScrollReveal offsetY={140} scaleFrom={0.93} offset={['start 1', 'start 0.35']}>
        <div className="mb-[2vh] flex items-baseline justify-between font-sans text-[12px] uppercase md:text-[clamp(12px,1.1vw,17px)]">
          <span>{t('selectedWorks')}</span>
          <span className="tabular-nums" aria-live="polite">
            <b className="text-[clamp(30px,4vw,64px)] font-bold tracking-[-0.05em] text-[var(--accent)] transition-colors duration-500">
              {pad(slide.index + 1)}
            </b>{' '}
            <span className="opacity-55">/ {pad(total)}</span>
          </span>
        </div>

        <div className="relative">
          <div
            className="pointer-events-none absolute inset-x-[6%] inset-y-[8%] rounded-full bg-[var(--accent)] opacity-50 blur-[110px] transition-colors duration-700"
            aria-hidden="true"
          />

          <button
            type="button"
            onClick={() => goTo(slide.index - 1, -1)}
            aria-label={t('prevWork')}
            className="absolute left-[6px] top-1/2 z-[6] grid aspect-square w-[clamp(40px,3.6vw,58px)] -translate-y-1/2 cursor-pointer place-items-center rounded-full border-[1.5px] border-off-white bg-black/55 transition duration-300 hover:scale-105 hover:border-[var(--accent)] hover:bg-[var(--accent)] hover:text-black md:-left-[22px]"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M15 5l-7 7 7 7" />
            </svg>
          </button>
          <button
            type="button"
            onClick={() => goTo(slide.index + 1, 1)}
            aria-label={t('nextWork')}
            className="absolute right-[6px] top-1/2 z-[6] grid aspect-square w-[clamp(40px,3.6vw,58px)] -translate-y-1/2 cursor-pointer place-items-center rounded-full border-[1.5px] border-off-white bg-black/55 transition duration-300 hover:scale-105 hover:border-[var(--accent)] hover:bg-[var(--accent)] hover:text-black md:-right-[22px]"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M9 5l7 7-7 7" />
            </svg>
          </button>

          <AnimatePresence mode="wait" initial={false} custom={slide.direction}>
            <motion.div
              key={work.slug}
              custom={slide.direction}
              variants={reduceMotion ? fadeVariants : frameVariants}
              initial="enter"
              animate="center"
              exit="exit"
              transition={{ duration: 0.5, ease: EASE }}
              className="relative mx-auto aspect-[4/5] w-full overflow-hidden rounded-[clamp(14px,1.6vw,28px)] bg-[#0d0d0d] md:aspect-[16/8.2] md:max-h-[54vh] landscape:aspect-[16/8.2] landscape:max-h-[70vh] md:landscape:max-h-[54vh]"
            >
              {work.portadaUrl && (
                <Image src={work.portadaUrl} alt="" fill sizes={POSTER_SIZES} className="object-cover" />
              )}

              {work.heroVideoUrl && nearView && (
                <video
                  ref={videoRef}
                  src={work.heroVideoUrl}
                  autoPlay
                  muted={muted}
                  loop
                  playsInline
                  preload="auto"
                  className="absolute inset-0 h-full w-full object-cover"
                />
              )}

              {work.heroVideoUrl && (
                <button
                  type="button"
                  onClick={playReel}
                  className="absolute left-1/2 top-1/2 z-[5] flex -translate-x-1/2 -translate-y-1/2 cursor-pointer items-center gap-3 rounded-full bg-black/60 px-[30px] py-4 font-sans text-[clamp(15px,1.5vw,22px)] text-white backdrop-blur-[14px] transition duration-300 hover:scale-105 hover:bg-[var(--accent)] hover:text-black"
                >
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                    <path d="M7 4v16l13-8L7 4z" />
                  </svg>
                  {t('playReel')}
                </button>
              )}

              {work.heroVideoUrl && (
                <div className="absolute right-3 top-3 z-[4] flex gap-2 md:right-[18px] md:top-[18px]">
                  <button
                    type="button"
                    onClick={() => setPaused((current) => !current)}
                    className="cursor-pointer rounded-full border-[1.5px] border-off-white/80 bg-black/45 px-[18px] py-[9px] font-sans text-[13px] font-medium tracking-[-0.01em] text-off-white backdrop-blur-[6px] transition duration-300 hover:scale-105"
                  >
                    {paused ? t('playVideo') : t('pauseVideo')}
                  </button>
                  <button
                    type="button"
                    onClick={toggleSound}
                    className="cursor-pointer rounded-full bg-off-white px-[18px] py-[9px] font-sans text-[13px] font-medium tracking-[-0.01em] text-black transition duration-300 hover:scale-105 hover:bg-[var(--accent)]"
                  >
                    {muted ? t('soundOn') : t('soundOff')}
                  </button>
                </div>
              )}

            </motion.div>
          </AnimatePresence>
        </div>

        <div className="pointer-events-none relative z-[5] mt-[clamp(-90px,-6.2vw,-34px)]">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={work.slug}
              variants={reduceMotion ? fadeVariants : brandVariants}
              initial="enter"
              animate="center"
              exit="exit"
              transition={{ duration: 0.45, ease: EASE }}
              className="whitespace-nowrap font-sans font-bold uppercase leading-[0.82] tracking-[-0.06em] text-[var(--accent)]"
              style={{ fontSize: brandSize }}
            >
              {work.brand}
            </motion.div>
          </AnimatePresence>

          <div className="pointer-events-auto mt-[2.2vh] flex items-end justify-between gap-5">
            <div>
              <h3 className="font-sans text-[clamp(18px,2.2vw,36px)] font-normal tracking-[-0.02em]">{title}</h3>
              {work.date && (
                <small className="mt-1.5 block font-sans text-[clamp(11px,1vw,15px)] uppercase opacity-60">
                  {work.date}
                </small>
              )}
            </div>
            <Link
              href={{ pathname: '/trabajos/[id]', params: { id: work.slug } }}
              className="whitespace-nowrap border-b-[1.5px] border-current pb-[3px] font-sans text-[clamp(12px,1.1vw,17px)] uppercase transition-opacity hover:opacity-60"
            >
              {t('viewProject')} →
            </Link>
          </div>
        </div>

        <div className="mt-[2.5vh] flex gap-1.5">
          {works.map((item, i) => (
            <button
              key={item.slug}
              type="button"
              onClick={() => goTo(i, i > slide.index ? 1 : -1)}
              aria-label={t('goToWork', { number: i + 1, brand: item.brand })}
              aria-current={i === slide.index}
              className="group relative h-4 flex-1 cursor-pointer"
            >
              <span
                className={
                  i === slide.index
                    ? 'absolute inset-x-0 top-[6px] h-1 bg-[var(--accent)] transition-all duration-300'
                    : 'absolute inset-x-0 top-[7px] h-0.5 bg-off-white opacity-25 transition-all duration-300 group-hover:opacity-60'
                }
              />
            </button>
          ))}
        </div>
      </ScrollReveal>
      {reelOpen && work.heroVideoUrl && (
        <ReelPlayer src={work.heroVideoUrl} poster={work.portadaUrl} title={`${work.brand} — ${title}`} onClose={closeReel} />
      )}
    </section>
  );
}
