import { getTranslations } from 'next-intl/server';
import { Link } from '@/i18n/navigation';
import { ScrollReveal } from '@/components/ui/ScrollReveal';
import { HomeContactCta } from './HomeContactCta';

const LINK_CLASSES = 'border-t border-off-white/60 pt-[5px] transition-colors duration-300 hover:text-red';

/** Cierre de la home: llamado a contacto, links en una grilla compacta y la marca gigante. */
export async function HomeFooter() {
  const t = await getTranslations('Footer');
  const year = new Date().getFullYear();

  return (
    <footer id="contacto" className="overflow-hidden border-t border-off-white/15 bg-black px-4 pt-[9vh] text-off-white md:px-[50px]">
      <ScrollReveal
        className="flex flex-wrap items-end justify-between gap-[30px]"
        offsetY={70}
        offset={['start 1', 'start 0.8']}
      >
        <HomeContactCta />

        <nav className="grid grid-cols-2 gap-x-11 gap-y-1.5 font-sans text-[clamp(13px,1.1vw,17px)]">
          <Link href="/trabajos" className={LINK_CLASSES}>
            {t('works')}
          </Link>
          <a
            href="https://www.linkedin.com/company/agensagency/"
            target="_blank"
            rel="noopener noreferrer"
            className={LINK_CLASSES}
          >
            {t('linkedin')}
          </a>
          <Link href="/nosotros" className={LINK_CLASSES}>
            {t('about')}
          </Link>
          <a
            href="https://www.instagram.com/agens.agency"
            target="_blank"
            rel="noopener noreferrer"
            className={LINK_CLASSES}
          >
            {t('instagram')}
          </a>
          <Link href="/politicas" className={LINK_CLASSES}>
            {t('policies')}
          </Link>
          <span className="border-t border-off-white/60 pt-[5px]">©{year} AgensAgency</span>
        </nav>
      </ScrollReveal>

      {/* La marca sube desde abajo hasta apoyarse en el borde: el recorrido termina con el final de la página */}
      <ScrollReveal offsetY={160} offset={['start 1', 'end 1']}>
        <svg
          className="-mx-4 -mb-[1.2vw] mt-[6vh] block w-[calc(100%+32px)] max-w-none md:-mx-[50px] md:w-[calc(100%+100px)]"
          viewBox="0 0 742 84"
          preserveAspectRatio="none"
          role="img"
          aria-label="AgensAgency"
        >
          <text
            x="0"
            y="78"
            textLength="742"
            lengthAdjust="spacingAndGlyphs"
            className="fill-red font-sans text-[100px] tracking-[-5px]"
          >
            <tspan fontWeight="700">AGENS</tspan>
            <tspan fontWeight="200">AGENCY</tspan>
          </text>
        </svg>
      </ScrollReveal>
    </footer>
  );
}
