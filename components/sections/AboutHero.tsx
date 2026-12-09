'use client';

import { useTranslations } from 'next-intl';
import { ScrollReveal } from '@/components/ui/ScrollReveal';
import { ABOUT_VIDEO } from '@/lib/assets';

/** Apertura de Nosotros: la animación de la agencia a un lado y, al otro, quiénes somos. */
export function AboutHero() {
  const t = useTranslations('AboutPage');

  return (
    <section className="bg-black px-4 pb-[12vh] pt-[6vh] text-off-white md:px-[50px]">
      <div className="grid grid-cols-1 gap-x-[5vw] gap-y-[6vh] lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
        <ScrollReveal offsetY={80} scaleFrom={0.95} className="relative aspect-[4/5] w-full overflow-hidden rounded-[clamp(18px,2.2vw,40px)] bg-[#121212] lg:sticky lg:top-[110px] lg:h-[calc(100vh-150px)] lg:self-start lg:aspect-auto">
          <video
            className="absolute inset-0 h-full w-full object-cover"
            autoPlay
            muted
            loop
            playsInline
            preload="metadata"
            aria-hidden="true"
          >
            <source src={ABOUT_VIDEO} type="video/mp4" />
          </video>
        </ScrollReveal>

        <div>
          <ScrollReveal offsetY={80} delay={0.12}>
            <p className="mb-[3vh] font-sans text-[12px] uppercase text-off-white/55 md:text-[clamp(12px,1.1vw,17px)]">
              [{t('whoWeAreTitle')}]
            </p>
            <h1 className="font-sans text-[clamp(30px,4.2vw,84px)] font-bold uppercase leading-[0.92] tracking-[-0.05em]">
              {t('whoWeAreParagraph2Before')}
              <span className="font-extralight text-red">{t('whoWeAreParagraph2Bold')}</span>
              {t('whoWeAreParagraph2After')}
            </h1>
            <p className="mt-[5vh] max-w-[34ch] font-sans text-[clamp(18px,1.9vw,34px)] leading-[1.2] text-off-white/75">
              {t('whoWeAreParagraph1')}
            </p>
          </ScrollReveal>
        </div>
      </div>
    </section>
  );
}
