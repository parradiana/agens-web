'use client';

import Image from 'next/image';
import { useTranslations } from 'next-intl';
import { Link } from '@/i18n/navigation';
import { CoverImage } from '@/components/ui/CoverImage';
import { AwardIcon } from '@/components/ui/AwardIcon';
import { ScrollReveal } from '@/components/ui/ScrollReveal';
import { MedalTally, useMedalSummary } from '@/components/ui/MedalTally';
import { FESTIVALS, countMedals, festivalTotals } from '@/lib/awards';

// Cada tarjeta lleva un color de marco de la paleta del sitio
const CARD_CLASSES = ['bg-off-white text-black', 'bg-red text-black', 'bg-[#1e1e1e] text-off-white'] as const;
// Al entrar, cada tarjeta llega levemente girada hacia su lado y se endereza con el scroll
const CARD_TILT = [-5, 0, 5] as const;

/**
 * Premios como tarjetas: una por festival, con marco de color, la portada de la campaña más premiada
 * y el nombre del festival bien grande.
 */
export function HomeAwardsCards() {
  const t = useTranslations('HomePage.awards');
  const summarize = useMedalSummary();

  return (
    <section id="premios" className="bg-black px-4 pb-[10vh] pt-[14vh] text-off-white md:px-[50px]">
      <ScrollReveal className="mb-[6vh] flex flex-wrap items-end justify-between gap-6">
        <div>
          <p className="mb-[2vh] font-sans text-[12px] uppercase text-off-white/55 md:text-[clamp(12px,1.1vw,17px)]">
            {t('label')}
          </p>
          <h2 className="font-sans text-[clamp(30px,3.6vw,66px)] font-bold uppercase leading-[0.9] tracking-[-0.05em]">
            {t('heading')}
          </h2>
        </div>
        <Link
          href={{ pathname: '/nosotros', hash: 'premios' }}
          className="border-b border-current pb-1 font-sans text-[clamp(13px,1.2vw,18px)] uppercase transition-colors duration-300 hover:text-red"
        >
          {t('viewAll')} →
        </Link>
      </ScrollReveal>

      <div className="grid grid-cols-1 gap-[clamp(14px,1.6vw,28px)] md:grid-cols-3">
        {FESTIVALS.map((festival, index) => {
          const totals = festivalTotals(festival);
          const lead = festival.campaigns[0];

          return (
            <ScrollReveal
              key={festival.key}
              // Las tres tarjetas comparten los mismos renglones: líneas y textos quedan a la misma altura
              className="row-span-5 grid grid-rows-subgrid gap-y-0"
              offsetY={180}
              scaleFrom={0.9}
              rotateFrom={CARD_TILT[index % CARD_TILT.length]}
              delay={index * 0.16}
              offset={['start 1', 'start 0.45']}
            >
              <article
                className={`group relative row-span-5 grid grid-rows-subgrid gap-y-0 rounded-[clamp(18px,2vw,34px)] p-[clamp(12px,1.2vw,22px)] transition-transform duration-500 ease-out hover:-translate-y-3 ${CARD_CLASSES[index % CARD_CLASSES.length]}`}
              >
                <Link
                  href={{ pathname: '/nosotros', hash: 'premios' }}
                  aria-label={`${festival.name} — ${t('viewAll')}`}
                  className="absolute inset-0 z-[2] rounded-[inherit]"
                />
                <div className="relative grid aspect-[16/10] place-items-center overflow-hidden rounded-[clamp(12px,1.3vw,22px)] bg-black">
                  {festival.cover && (
                    <CoverImage
                      src={festival.cover}
                      alt=""
                      fill
                      sizes="(max-width: 768px) 210vw, 70vw"
                      className="object-cover opacity-90 transition duration-700 ease-out group-hover:scale-[1.12]"
                    />
                  )}
                  <Image
                    src={festival.logo}
                    alt={festival.logoBrand}
                    width={280}
                    height={140}
                    className={`w-auto object-contain brightness-0 drop-shadow-[0_2px_18px_rgba(0,0,0,0.6)] invert ${
                      festival.cover ? 'absolute left-[6%] top-[7%] h-[clamp(18px,1.8vw,32px)]' : 'relative h-[clamp(30px,3.4vw,60px)]'
                    }`}
                  />
                </div>

                <h3 className="mt-[clamp(14px,1.4vw,24px)] origin-left font-sans text-[clamp(56px,7.4vw,140px)] font-bold uppercase leading-[0.8] tracking-[-0.06em] transition-transform duration-500 ease-out group-hover:scale-[1.04]">
                  {festival.name}
                </h3>
                <p className="mt-[1.4vh] font-sans text-[clamp(13px,1.15vw,20px)] font-bold uppercase leading-[1.1] tracking-[-0.02em]">
                  {t('total', { count: countMedals(totals) })} · {summarize(totals)}
                </p>
                <p className="mt-1 font-sans text-[12px] uppercase opacity-70">
                  {festival.ranking ? t('ranking', { position: festival.ranking }) : ''}
                </p>

                <div className="mt-[1.6vh] flex items-end justify-between gap-4 border-t border-current/30 pt-[1.6vh]">
                  <div className="self-start">
                    <p className="mt-[1.6vh] font-sans text-[11px] uppercase opacity-70">{t('highlight')}</p>
                    <p className="mt-1 font-sans text-[clamp(15px,1.25vw,22px)]">
                      {lead.name} <span className="opacity-70">· {lead.brand}</span>
                    </p>
                    <MedalTally medals={lead.medals} className="mt-[1.2vh]" />
                  </div>
                  {festival.icon && (
                    <AwardIcon
                      src={festival.icon}
                      className="h-[clamp(64px,6.6vw,124px)] w-[clamp(60px,6.2vw,116px)] shrink-0 origin-bottom transition-transform duration-500 ease-out group-hover:-rotate-6 group-hover:scale-110"
                    />
                  )}
                </div>
              </article>
            </ScrollReveal>
          );
        })}
      </div>
    </section>
  );
}
