'use client';

import { useRef, useState } from 'react';
import Image from 'next/image';
import { AnimatePresence, motion, useMotionValueEvent, useReducedMotion, useScroll } from 'framer-motion';
import { useTranslations } from 'next-intl';
import { bucketUrl } from '@/lib/assets';

type Medal = 'gp' | 'gold' | 'silver' | 'bronze';

interface Award {
  /** Clave de los textos en `HomePage.awards.items` */
  key: 'diente' | 'effieGold' | 'effieSilver' | 'effieBronze';
  /** Clave de los textos en `HomePage.awards.festivals` */
  festival: 'diente' | 'effie';
  brand: string;
  logo: string;
  medals: Medal[];
  /** Portada de la campaña premiada; sin portada el cuadro va en rojo con el logo de la marca */
  cover?: string;
}

const AWARDS: Award[] = [
  {
    key: 'diente',
    festival: 'diente',
    brand: 'Philco',
    logo: bucketUrl('logos-clientes/client-philco.png'),
    medals: ['gp', 'gold', 'silver'],
  },
  {
    key: 'effieGold',
    festival: 'effie',
    brand: 'Philco',
    logo: bucketUrl('logos-clientes/client-philco.png'),
    medals: ['gold'],
    cover: bucketUrl('philco-heladera/portada-philco-heladera.webp'),
  },
  {
    key: 'effieSilver',
    festival: 'effie',
    brand: 'Philco',
    logo: bucketUrl('logos-clientes/client-philco.png'),
    medals: ['silver'],
    cover: bucketUrl('philco-winter/portada-philco-winter.webp'),
  },
  {
    key: 'effieBronze',
    festival: 'effie',
    brand: 'Cabify',
    logo: bucketUrl('logos-clientes/client-cabify.png'),
    medals: ['bronze'],
    cover: bucketUrl('cabify-macaya/portada-cabify-macaya.webp'),
  },
];

const EASE = [0.2, 0.8, 0.2, 1] as const;

// Las medallas usan la paleta del sitio: rojo, blanco y grises
const MEDAL_CLASSES: Record<Medal, string> = {
  gp: 'bg-red',
  gold: 'bg-off-white',
  silver: 'bg-off-white/45',
  bronze: 'border border-off-white/60',
};

function pad(value: number) {
  return String(value).padStart(2, '0');
}

function AwardFrame({ award, sizes }: { award: Award; sizes: string }) {
  return (
    <div className={`relative grid h-full w-full place-items-center ${award.cover ? 'bg-[#121212]' : 'bg-red'}`}>
      {award.cover && (
        <Image src={award.cover} alt="" fill sizes={sizes} className="object-cover opacity-80 grayscale" />
      )}
      <Image
        src={award.logo}
        alt={award.brand}
        width={280}
        height={140}
        className={`h-[clamp(30px,4vw,72px)] w-auto object-contain brightness-0 drop-shadow-[0_2px_18px_rgba(0,0,0,0.6)] invert ${
          award.cover ? 'absolute left-[7%] top-[5%] h-[clamp(20px,2vw,36px)]' : 'relative'
        }`}
      />
    </div>
  );
}

function AwardDetails({ award, index }: { award: Award; index: number }) {
  const t = useTranslations('HomePage.awards');

  return (
    <>
      <p className="border-b border-off-white/25 pb-3 font-sans text-[12px] uppercase text-off-white/55">
        [ {pad(index + 1)} ]
      </p>
      <h3 className="mt-[2.4vh] font-sans text-[clamp(30px,2.8vw,52px)] font-bold uppercase leading-[0.9] tracking-[-0.05em]">
        {t(`items.${award.key}.prize`)}
      </h3>
      <p className="mt-2 font-sans text-[12px] uppercase text-off-white/55">{t(`items.${award.key}.category`)}</p>
      <p className="mt-[2.4vh] font-sans text-[clamp(15px,1.25vw,22px)]">{t(`items.${award.key}.campaign`)}</p>
      <p className="mt-1 font-sans text-[12px] text-off-white/55">{award.brand}</p>
      <ul className="mt-[2.4vh] flex flex-col gap-1.5">
        {award.medals.map((medal) => (
          <li key={medal} className="flex items-center gap-2 font-sans text-[12px] font-bold uppercase">
            <span className={`block h-2 w-2 ${MEDAL_CLASSES[medal]}`} aria-hidden="true" />
            {t(`medals.${medal}`)} x1
          </li>
        ))}
      </ul>
    </>
  );
}

function FestivalSummary({ festival }: { festival: Award['festival'] }) {
  const t = useTranslations('HomePage.awards');

  return (
    <>
      <p className="border-b border-off-white/25 pb-3 font-sans text-[12px] uppercase text-off-white/55">
        {t(`festivals.${festival}.edition`)}
      </p>
      <p className="mt-[2.4vh] font-sans text-[12px] font-bold uppercase">{t(`festivals.${festival}.total`)}</p>
      <p className="mt-1.5 font-sans text-[12px] uppercase text-off-white/55">{t(`festivals.${festival}.detail`)}</p>
      <p className="mt-1.5 font-sans text-[12px] uppercase text-off-white/55">{t(`festivals.${festival}.extra`)}</p>
    </>
  );
}

/**
 * Premios de la home. En escritorio la sección queda fija y el scroll pasa de un premio al siguiente,
 * con el nombre del festival gigante al pie. En celular (o con movimiento reducido) es una lista.
 */
export function HomeAwards() {
  const t = useTranslations('HomePage.awards');
  const reduceMotion = useReducedMotion();
  const sectionRef = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);

  const { scrollYProgress } = useScroll({ target: sectionRef, offset: ['start start', 'end end'] });
  useMotionValueEvent(scrollYProgress, 'change', (value) => {
    setActive(Math.min(AWARDS.length - 1, Math.max(0, Math.floor(value * AWARDS.length))));
  });

  const award = AWARDS[active];

  const heading = (
    <>
      <p className="mb-[1.6vh] font-sans text-[12px] uppercase text-off-white/55">{t('label')}</p>
      <h2 className="max-w-[15ch] font-sans text-[clamp(30px,2.8vw,52px)] font-bold uppercase leading-[0.95] tracking-[-0.05em]">
        {t('heading')}
      </h2>
    </>
  );

  return (
    <section id="premios" className="bg-black text-off-white">
      {/* Lista: celular y movimiento reducido */}
      <div className={`px-4 pb-[8vh] pt-[12vh] ${reduceMotion ? 'md:px-[50px]' : 'md:hidden'}`}>
        {heading}
        {AWARDS.map((item, index) => (
          <article key={item.key} className="mt-[7vh]">
            {(index === 0 || AWARDS[index - 1].festival !== item.festival) && (
              <div className="mb-[4vh]">
                <p className="mb-[3vh] font-sans text-[clamp(64px,22vw,200px)] font-bold uppercase leading-[0.8] tracking-[-0.06em] text-red">
                  {t(`festivals.${item.festival}.name`)}
                </p>
                <FestivalSummary festival={item.festival} />
              </div>
            )}
            <div className="mb-[3vh] aspect-[4/3] overflow-hidden rounded-[clamp(14px,1.6vw,28px)] md:max-w-[640px]">
              <AwardFrame award={item} sizes="(max-width: 768px) 100vw, 640px" />
            </div>
            <AwardDetails award={item} index={index} />
          </article>
        ))}
      </div>

      {/* Escritorio: sección fija que avanza con el scroll */}
      {!reduceMotion && (
        <div ref={sectionRef} className="relative hidden md:block" style={{ height: `${AWARDS.length * 90}vh` }}>
          <div className="sticky top-0 h-screen overflow-hidden">
            {/* Nombre del festival, gigante, al pie */}
            <div className="absolute inset-x-0 top-[74vh] overflow-hidden text-center" aria-hidden="true">
              <AnimatePresence mode="wait" initial={false}>
                <motion.p
                  key={award.festival}
                  initial={{ y: '100%' }}
                  animate={{ y: 0 }}
                  exit={{ y: '-100%' }}
                  transition={{ duration: 0.55, ease: EASE }}
                  className="whitespace-nowrap font-sans text-[27vw] font-bold uppercase leading-[0.78] tracking-[-0.05em] text-red"
                >
                  {t(`festivals.${award.festival}.name`)}
                </motion.p>
              </AnimatePresence>
            </div>

            <div className="relative grid h-full grid-cols-[minmax(0,1fr)_minmax(0,32vw)_minmax(0,1fr)] gap-x-[3.6vw] px-[50px] pt-[125px]">
              <div className="flex h-[58vh] flex-col justify-center">
                {heading}
                <div className="mt-[7vh]">
                  <AnimatePresence mode="wait" initial={false}>
                    <motion.div
                      key={award.festival}
                      initial={{ opacity: 0, y: 14 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -14 }}
                      transition={{ duration: 0.35, ease: EASE }}
                    >
                      <FestivalSummary festival={award.festival} />
                    </motion.div>
                  </AnimatePresence>
                </div>
              </div>

              <div className="relative h-[calc(100vh-125px-14vh)]">
                <div className="relative h-full overflow-hidden rounded-[clamp(20px,2.2vw,40px)] bg-[#121212]">
                  <AnimatePresence initial={false}>
                    <motion.div
                      key={award.key}
                      className="absolute inset-0"
                      initial={{ clipPath: 'inset(100% 0% 0% 0%)' }}
                      animate={{ clipPath: 'inset(0% 0% 0% 0%)' }}
                      exit={{ opacity: 0.99 }}
                      transition={{ duration: 0.8, ease: EASE }}
                    >
                      <AwardFrame award={award} sizes="32vw" />
                    </motion.div>
                  </AnimatePresence>
                </div>
                <p
                  className="absolute -right-[2.2vw] top-0 font-sans text-[12px] font-bold [writing-mode:vertical-rl]"
                  aria-hidden="true"
                >
                  {pad(active + 1)} — {pad(AWARDS.length)}
                </p>
              </div>

              <div className="flex h-[58vh] flex-col justify-end">
                <AnimatePresence mode="wait" initial={false}>
                  <motion.div
                    key={award.key}
                    initial={{ opacity: 0, y: 18 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -18 }}
                    transition={{ duration: 0.35, ease: EASE }}
                  >
                    <AwardDetails award={award} index={active} />
                  </motion.div>
                </AnimatePresence>
              </div>
            </div>

            <p className="absolute bottom-[17vh] right-[50px] font-sans text-[11px] uppercase text-off-white/55" aria-hidden="true">
              {t('scroll')} —
            </p>
          </div>
        </div>
      )}
    </section>
  );
}
