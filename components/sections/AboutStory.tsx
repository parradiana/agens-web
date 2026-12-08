'use client';

import { useTranslations } from 'next-intl';
import { ScrollReveal } from '@/components/ui/ScrollReveal';

/** Cierre de Nosotros: la historia de la agencia en grande, después de los premios y antes del contacto. */
export function AboutStory() {
  const t = useTranslations('AboutPage');

  return (
    <section id="nuestra-historia" className="scroll-mt-[120px] bg-black px-4 pb-[14vh] pt-[12vh] text-off-white md:px-[50px]">
      <ScrollReveal className="border-t border-off-white/25 pt-[4vh]" offsetY={70}>
        <p className="font-sans text-[12px] uppercase text-off-white/55 md:text-[clamp(12px,1.1vw,17px)]">
          [{t('ourStoryTitle')}]
        </p>
      </ScrollReveal>
      <ScrollReveal offsetY={120} offset={['start 1', 'start 0.45']}>
        <p className="mt-[5vh] max-w-[30ch] font-sans text-[clamp(26px,3.7vw,72px)] font-bold uppercase leading-[0.92] tracking-[-0.05em]">
          {t('ourStoryParagraph1')}
        </p>
      </ScrollReveal>
      <ScrollReveal className="mt-[6vh] flex justify-end" offsetY={90} delay={0.1}>
        <p className="max-w-[30ch] font-sans text-[clamp(18px,1.9vw,34px)] leading-[1.2] text-off-white/75">
          {t('ourStoryParagraph2')}
        </p>
      </ScrollReveal>
    </section>
  );
}
