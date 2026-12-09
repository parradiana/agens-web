'use client';

import { useRef, useState } from 'react';
import Image from 'next/image';
import { AnimatePresence, motion, useMotionValueEvent, useReducedMotion, useScroll } from 'framer-motion';
import { useTranslations } from 'next-intl';
import { AwardIcon } from '@/components/ui/AwardIcon';
import { CoverImage } from '@/components/ui/CoverImage';
import { MedalTally, useMedalSummary } from '@/components/ui/MedalTally';
import { FESTIVALS, MEDAL_ORDER, countMedals, festivalTotals, type Festival } from '@/lib/awards';

const EASE = [0.2, 0.8, 0.2, 1] as const;

function pad(value: number) {
  return String(value).padStart(2, '0');
}

function FestivalFrame({ festival, sizes }: { festival: Festival; sizes: string }) {
  return (
    <div className={`relative grid h-full w-full place-items-center ${festival.cover ? 'bg-[#121212]' : 'bg-red'}`}>
      {festival.cover && (
        <CoverImage src={festival.cover} alt="" fill sizes={sizes} className="object-cover opacity-80 grayscale" />
      )}
      <Image
        src={festival.logo}
        alt={festival.logoBrand}
        width={280}
        height={140}
        className={`w-auto object-contain brightness-0 drop-shadow-[0_2px_18px_rgba(0,0,0,0.6)] invert ${
          festival.cover ? 'absolute left-[7%] top-[5%] h-[clamp(20px,2vw,36px)]' : 'relative h-[clamp(30px,4vw,72px)]'
        }`}
      />
    </div>
  );
}

function FestivalSummary({ festival }: { festival: Festival }) {
  const t = useTranslations('HomePage.awards');
  const summarize = useMedalSummary();
  const totals = festivalTotals(festival);

  return (
    <>
      {festival.icon && <AwardIcon src={festival.icon} className="mb-[2.4vh] h-[clamp(72px,13vh,150px)] w-[clamp(72px,13vh,150px)]" />}
      <p className="border-b border-off-white/25 pb-3 font-sans text-[12px] uppercase text-off-white/55">
        {festival.edition}
      </p>
      <p className="mt-[2.2vh] font-sans text-[12px] font-bold uppercase">{t('total', { count: countMedals(totals) })}</p>
      <p className="mt-1.5 font-sans text-[12px] uppercase text-off-white/55">{summarize(totals)}</p>
      {festival.ranking && (
        <p className="mt-1.5 font-sans text-[12px] uppercase text-off-white/55">
          {t('ranking', { position: festival.ranking })}
        </p>
      )}
    </>
  );
}

function FestivalDetails({ festival, index }: { festival: Festival; index: number }) {
  const t = useTranslations('HomePage.awards');
  const summarize = useMedalSummary();
  const [lead, ...others] = festival.campaigns;
  const topMedal = MEDAL_ORDER.find((medal) => lead.medals[medal]) ?? 'gold';

  return (
    <>
      <p className="border-b border-off-white/25 pb-3 font-sans text-[12px] uppercase text-off-white/55">
        [ {pad(index + 1)} ]
      </p>
      <h3 className="mt-[2.2vh] font-sans text-[clamp(28px,2.6vw,48px)] font-bold uppercase leading-[0.9] tracking-[-0.05em]">
        {t(`medals.${topMedal}`)}
      </h3>
      <p className="mt-[1.6vh] font-sans text-[clamp(15px,1.25vw,22px)]">{lead.name}</p>
      <p className="mt-1 font-sans text-[12px] text-off-white/55">{lead.brand}</p>
      <MedalTally medals={lead.medals} className="mt-[1.8vh]" />

      {others.length > 0 && (
        <ul className="mt-[2.4vh] border-t border-off-white/25">
          {others.map((campaign) => (
            <li
              key={campaign.name}
              className="flex items-baseline justify-between gap-4 border-b border-off-white/15 py-[0.7vh] font-sans text-[12px]"
            >
              <span>
                {campaign.name} <span className="text-off-white/55">· {campaign.brand}</span>
              </span>
              <span className="shrink-0 uppercase text-off-white/55">{summarize(campaign.medals)}</span>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}

/**
 * Premios en detalle (página Nosotros). En escritorio la sección queda fija y el scroll pasa de un festival al siguiente,
 * con su nombre gigante al pie. En celular (o con movimiento reducido) es una lista.
 */
export function AwardsSequence() {
  const t = useTranslations('HomePage.awards');
  const reduceMotion = useReducedMotion();
  const sectionRef = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);

  const { scrollYProgress } = useScroll({ target: sectionRef, offset: ['start start', 'end end'] });
  useMotionValueEvent(scrollYProgress, 'change', (value) => {
    setActive(Math.min(FESTIVALS.length - 1, Math.max(0, Math.floor(value * FESTIVALS.length))));
  });

  const festival = FESTIVALS[active];

  const heading = (
    <>
      <p className="mb-[1.6vh] font-sans text-[12px] uppercase text-off-white/55">{t('label')}</p>
      <h2 className="max-w-[15ch] font-sans text-[clamp(28px,2.6vw,48px)] font-bold uppercase leading-[0.95] tracking-[-0.05em]">
        {t('heading')}
      </h2>
    </>
  );

  return (
    <section id="premios" className="bg-black text-off-white">
      {/* Lista: celular y movimiento reducido */}
      <div className={`px-4 pb-[8vh] pt-[12vh] ${reduceMotion ? 'md:px-[50px]' : 'md:hidden'}`}>
        {heading}
        {FESTIVALS.map((item, index) => (
          <article key={item.key} className="mt-[8vh]">
            <p className="mb-[3vh] font-sans text-[clamp(64px,22vw,200px)] font-bold uppercase leading-[0.8] tracking-[-0.06em] text-red">
              {item.name}
            </p>
            <FestivalSummary festival={item} />
            <div className="my-[4vh] aspect-[4/3] overflow-hidden rounded-[clamp(14px,1.6vw,28px)] md:max-w-[640px]">
              <FestivalFrame festival={item} sizes="(max-width: 768px) 260vw, 1700px" />
            </div>
            <FestivalDetails festival={item} index={index} />
          </article>
        ))}
      </div>

      {/* Escritorio: sección fija que avanza con el scroll */}
      {!reduceMotion && (
        <div ref={sectionRef} className="relative hidden md:block" style={{ height: `${FESTIVALS.length * 100}vh` }}>
          <div className="sticky top-0 h-screen overflow-hidden">
            {/* Nombre del festival, gigante y entero, al pie */}
            <div className="absolute inset-x-0 bottom-0 overflow-hidden text-center" aria-hidden="true">
              <AnimatePresence mode="wait" initial={false}>
                <motion.p
                  key={festival.key}
                  initial={{ y: '100%' }}
                  animate={{ y: 0 }}
                  exit={{ y: '-100%' }}
                  transition={{ duration: 0.55, ease: EASE }}
                  className="whitespace-nowrap font-sans text-[min(27vw,36vh)] font-bold uppercase leading-[0.74] tracking-[-0.05em] text-red"
                >
                  {festival.name}
                </motion.p>
              </AnimatePresence>
            </div>

            <div className="relative grid h-full grid-cols-[minmax(0,1fr)_minmax(0,30vw)_minmax(0,1fr)] gap-x-[3.6vw] px-[50px] pt-[96px]">
              <div className="flex h-[calc(100vh-96px-30vh)] flex-col justify-center">
                {heading}
                <div className="mt-[6vh]">
                  <AnimatePresence mode="wait" initial={false}>
                    <motion.div
                      key={festival.key}
                      initial={{ opacity: 0, y: 14 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -14 }}
                      transition={{ duration: 0.35, ease: EASE }}
                    >
                      {/* Solo el trofeo: el nombre gigante y la columna derecha ya dicen el festival y sus premios */}
                      {festival.icon && (
                        <AwardIcon src={festival.icon} className="h-[clamp(90px,17vh,190px)] w-[clamp(90px,17vh,190px)]" />
                      )}
                    </motion.div>
                  </AnimatePresence>
                </div>
              </div>

              <div className="relative h-[calc(100vh-96px-21vh)]">
                <div className="relative h-full overflow-hidden rounded-[clamp(20px,2.2vw,40px)] bg-[#121212]">
                  <AnimatePresence initial={false}>
                    <motion.div
                      key={festival.key}
                      className="absolute inset-0"
                      initial={{ clipPath: 'inset(100% 0% 0% 0%)' }}
                      animate={{ clipPath: 'inset(0% 0% 0% 0%)' }}
                      exit={{ opacity: 0.99 }}
                      transition={{ duration: 0.8, ease: EASE }}
                    >
                      <FestivalFrame festival={festival} sizes="170vw" />
                    </motion.div>
                  </AnimatePresence>
                </div>
                <p
                  className="absolute -right-[2.2vw] top-0 font-sans text-[12px] font-bold [writing-mode:vertical-rl]"
                  aria-hidden="true"
                >
                  {pad(active + 1)} — {pad(FESTIVALS.length)}
                </p>
              </div>

              <div className="flex h-[calc(100vh-96px-30vh)] flex-col justify-center">
                <AnimatePresence mode="wait" initial={false}>
                  <motion.div
                    key={festival.key}
                    initial={{ opacity: 0, y: 18 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -18 }}
                    transition={{ duration: 0.35, ease: EASE }}
                  >
                    <FestivalDetails festival={festival} index={active} />
                  </motion.div>
                </AnimatePresence>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
