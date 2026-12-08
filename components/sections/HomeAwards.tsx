'use client';

import Image from 'next/image';
import { motion, useReducedMotion } from 'framer-motion';
import { useTranslations } from 'next-intl';
import { bucketUrl } from '@/lib/assets';

interface Award {
  /** Clave de los textos en `HomePage.awards.items` */
  key: 'diente' | 'effieGold' | 'effieSilver' | 'effieBronze';
  brand: string;
  logo: string;
  /** Portada de la campaña premiada; sin portada la caja va en rojo con el nombre del premio de fondo */
  cover?: string;
}

const AWARDS: Award[] = [
  { key: 'diente', brand: 'Philco', logo: bucketUrl('logos-clientes/client-philco.png') },
  {
    key: 'effieGold',
    brand: 'Philco',
    logo: bucketUrl('logos-clientes/client-philco.png'),
    cover: bucketUrl('philco-heladera/portada-philco-heladera.webp'),
  },
  {
    key: 'effieSilver',
    brand: 'Philco',
    logo: bucketUrl('logos-clientes/client-philco.png'),
    cover: bucketUrl('philco-winter/portada-philco-winter.webp'),
  },
  {
    key: 'effieBronze',
    brand: 'Cabify',
    logo: bucketUrl('logos-clientes/client-cabify.png'),
    cover: bucketUrl('cabify-macaya/portada-cabify-macaya.webp'),
  },
];

export function HomeAwards() {
  const t = useTranslations('HomePage.awards');
  const reduceMotion = useReducedMotion();

  return (
    <section id="premios" className="bg-black px-4 pb-[10vh] pt-[14vh] text-off-white md:px-[50px]">
      <div className="mb-[7vh]">
        <p className="mb-[2vh] font-sans text-[12px] uppercase md:text-[clamp(12px,1.1vw,17px)]">{t('label')}</p>
        <h2 className="font-sans text-[clamp(30px,3.6vw,66px)] font-bold uppercase leading-[0.9] tracking-[-0.05em]">
          {t('heading')}
        </h2>
      </div>

      {AWARDS.map((award) => (
        <article
          key={award.key}
          className="mb-[clamp(18px,3vh,36px)] grid grid-cols-1 items-center gap-[clamp(20px,4vw,70px)] md:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]"
        >
          <div>
            <p className="mb-[2vh] font-sans text-[12px] uppercase opacity-60 md:text-[clamp(12px,1.1vw,17px)]">
              {t(`items.${award.key}.festival`)}
            </p>
            <h3 className="font-sans text-[clamp(38px,6vw,112px)] font-bold uppercase leading-[0.86] tracking-[-0.06em]">
              {t(`items.${award.key}.prize`)}
            </h3>
            <p className="mt-[2vh] font-sans text-[clamp(14px,1.5vw,24px)] uppercase">
              {t(`items.${award.key}.category`)}
            </p>
            <p className="mt-1 font-sans text-[clamp(14px,1.5vw,24px)] opacity-60">
              {t(`items.${award.key}.campaign`)}
            </p>
          </div>

          <motion.div
            className={`group relative grid aspect-[16/8] place-items-center overflow-hidden rounded-[clamp(20px,2.6vw,44px)] ${
              award.cover ? 'bg-[#121212]' : 'bg-red'
            }`}
            initial={reduceMotion ? false : { opacity: 0, y: 50, scale: 0.96 }}
            whileInView={{ opacity: 1, y: 0, scale: 1 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.9, ease: [0.2, 0.8, 0.2, 1] }}
          >
            {award.cover ? (
              <Image
                src={award.cover}
                alt=""
                fill
                sizes="(max-width: 768px) 100vw, 58vw"
                className="object-cover opacity-50 transition duration-700 ease-out group-hover:scale-[1.04] group-hover:opacity-80"
              />
            ) : (
              <span
                className="pointer-events-none absolute -bottom-[34%] -left-[4%] -rotate-12 whitespace-nowrap font-sans text-[clamp(120px,22vw,400px)] font-bold uppercase leading-none tracking-[-0.07em] text-black opacity-20"
                aria-hidden="true"
              >
                {t(`items.${award.key}.prize`)}
              </span>
            )}
            <Image
              src={award.logo}
              alt={award.brand}
              width={280}
              height={140}
              className="relative z-[2] h-[clamp(34px,5.4vw,96px)] w-auto object-contain brightness-0 drop-shadow-[0_2px_18px_rgba(0,0,0,0.6)] invert"
            />
          </motion.div>
        </article>
      ))}
    </section>
  );
}
