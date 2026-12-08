'use client';

import { useTranslations } from 'next-intl';
import { motion, useReducedMotion } from 'framer-motion';
import Image from 'next/image';
import { useContactModal } from '@/lib/contact-modal-context';
import { ABOUT_GIF } from '@/lib/assets';

const EASE = [0.2, 0.8, 0.2, 1] as const;

/** Apertura de Nosotros: la imagen de la agencia fija a un lado y, al otro, quiénes somos y la historia. */
export function AboutHero() {
  const t = useTranslations('AboutPage');
  const reduceMotion = useReducedMotion();
  const { openModal } = useContactModal();

  const reveal = {
    initial: reduceMotion ? false : { opacity: 0, y: 40 },
    whileInView: { opacity: 1, y: 0 },
    viewport: { once: true, amount: 0.3 },
    transition: { duration: 0.9, ease: EASE },
  } as const;

  return (
    <section className="bg-black px-4 pb-[12vh] pt-[6vh] text-off-white md:px-[50px]">
      <div className="grid grid-cols-1 gap-x-[5vw] gap-y-[6vh] lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
        <div className="relative aspect-[4/5] w-full overflow-hidden rounded-[clamp(18px,2.2vw,40px)] bg-[#121212] lg:sticky lg:top-[110px] lg:h-[calc(100vh-150px)] lg:self-start lg:aspect-auto">
          <Image
            src={ABOUT_GIF}
            alt=""
            fill
            unoptimized
            className="object-cover"
            sizes="(min-width: 1024px) 40vw, 100vw"
          />
        </div>

        <div>
          <motion.div {...reveal}>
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
          </motion.div>

          <motion.div {...reveal} id="nuestra-historia" className="mt-[14vh] scroll-mt-[120px] border-t border-off-white/25 pt-[4vh]">
            <p className="mb-[3vh] font-sans text-[12px] uppercase text-off-white/55 md:text-[clamp(12px,1.1vw,17px)]">
              [{t('ourStoryTitle')}]
            </p>
            <div className="max-w-[40ch] font-sans text-[clamp(18px,1.9vw,34px)] leading-[1.2]">
              <p className="mb-[3vh]">{t('ourStoryParagraph1')}</p>
              <p className="text-off-white/75">{t('ourStoryParagraph2')}</p>
            </div>
            <button
              type="button"
              onClick={openModal}
              className="mt-[6vh] cursor-pointer border-b border-current pb-1 font-sans text-[clamp(14px,1.3vw,20px)] uppercase transition-colors duration-300 hover:text-red"
            >
              {t('cta')} →
            </button>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
