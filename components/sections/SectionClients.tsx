'use client';

import Image from 'next/image';
import { useTranslations } from 'next-intl';
import Marquee from 'react-fast-marquee';
import { ScrollReveal } from '@/components/ui/ScrollReveal';
import { CLIENT_LOGOS } from '@/lib/assets';

export function SectionClients() {
  const t = useTranslations('HomePage');
  // En el texto, _así_ marca la parte que va en trazo fino y rojo
  const [lead, accent = '', tail = ''] = t('clientsHeadline').split('_');

  return (
    <section
      id="clientes"
      className="overflow-hidden bg-black pb-[16vh] pt-[18vh] text-off-white"
      aria-label={t('clientsAriaLabel')}
    >
      <ScrollReveal className="px-4 md:px-[50px]" offsetY={120}>
        <p className="mb-[3vh] font-sans text-[12px] uppercase md:text-[clamp(12px,1.1vw,17px)]">{t('clientsTitle')}</p>
        <h2 className="font-sans text-[clamp(38px,7vw,140px)] font-bold uppercase leading-[0.86] tracking-[-0.06em]">
          {lead}
          <span className="font-extralight text-red">{accent}</span>
          {tail}
        </h2>
        <p className="max-w-[46ch] pt-[2.5vh] font-sans text-[clamp(14px,1.3vw,20px)] opacity-70">{t('clientsLead')}</p>
      </ScrollReveal>

      <ScrollReveal className="mt-[11vh]" offsetY={70} scaleFrom={0.94}>
        <Marquee speed={55} direction="left" pauseOnHover gradient={false} autoFill>
          {CLIENT_LOGOS.map((logo) => (
            <div key={logo.name} className="mx-[clamp(24px,3.8vw,68px)] flex shrink-0 items-center">
              <Image
                src={logo.src}
                alt={logo.name}
                width={640}
                height={200}
                className="h-[clamp(40px,5vw,82px)] w-auto object-contain opacity-90 brightness-0 invert transition duration-300 hover:scale-110 hover:opacity-100"
              />
            </div>
          ))}
        </Marquee>
      </ScrollReveal>
    </section>
  );
}
