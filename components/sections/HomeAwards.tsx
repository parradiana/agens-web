'use client';

import Image from 'next/image';
import { useRef } from 'react';
import { motion, useReducedMotion, useScroll, useTransform, type Variants } from 'framer-motion';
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

const EASE = [0.2, 0.8, 0.2, 1] as const;

const rowVariants: Variants = {
  hidden: {},
  shown: { transition: { staggerChildren: 0.09 } },
};

const fadeVariants: Variants = {
  hidden: { opacity: 0, y: 14 },
  shown: { opacity: 1, y: 0, transition: { duration: 0.7, ease: EASE } },
};

// El nombre del premio sube desde atrás de una máscara
const prizeVariants: Variants = {
  hidden: { y: '105%' },
  shown: { y: 0, transition: { duration: 0.9, ease: EASE } },
};

// La caja se destapa de abajo hacia arriba
const boxVariants: Variants = {
  hidden: { clipPath: 'inset(100% 0% 0% 0%)' },
  shown: { clipPath: 'inset(0% 0% 0% 0%)', transition: { duration: 1.1, ease: EASE } },
};

const logoVariants: Variants = {
  hidden: { opacity: 0, scale: 0.8 },
  shown: { opacity: 1, scale: 1, transition: { duration: 0.8, ease: EASE, delay: 0.45 } },
};

function AwardRow({ award }: { award: Award }) {
  const t = useTranslations('HomePage.awards');
  const reduceMotion = useReducedMotion();
  const boxRef = useRef<HTMLDivElement>(null);
  // La portada se desplaza más lento que la página mientras la caja cruza la pantalla
  const { scrollYProgress } = useScroll({ target: boxRef, offset: ['start end', 'end start'] });
  const coverY = useTransform(scrollYProgress, [0, 1], ['-9%', '9%']);

  return (
    <motion.article
      variants={rowVariants}
      initial={reduceMotion ? false : 'hidden'}
      whileInView="shown"
      viewport={{ once: true, amount: 0.3 }}
      className="mb-[clamp(18px,3vh,36px)] grid grid-cols-1 items-center gap-[clamp(20px,4vw,70px)] md:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]"
    >
      <div>
        <motion.p
          variants={fadeVariants}
          className="mb-[2vh] font-sans text-[12px] uppercase text-off-white/60 md:text-[clamp(12px,1.1vw,17px)]"
        >
          {t(`items.${award.key}.festival`)}
        </motion.p>
        <h3 className="overflow-hidden pb-[0.06em] font-sans text-[clamp(38px,6vw,112px)] font-bold uppercase leading-[0.86] tracking-[-0.06em]">
          <motion.span variants={prizeVariants} className="block">
            {t(`items.${award.key}.prize`)}
          </motion.span>
        </h3>
        <motion.p variants={fadeVariants} className="mt-[2vh] font-sans text-[clamp(14px,1.5vw,24px)] uppercase">
          {t(`items.${award.key}.category`)}
        </motion.p>
        <motion.p variants={fadeVariants} className="mt-1 font-sans text-[clamp(14px,1.5vw,24px)] text-off-white/60">
          {t(`items.${award.key}.campaign`)}
        </motion.p>
      </div>

      <motion.div
        ref={boxRef}
        variants={boxVariants}
        className={`group relative grid aspect-[16/8] place-items-center overflow-hidden rounded-[clamp(20px,2.6vw,44px)] ${
          award.cover ? 'bg-[#121212]' : 'bg-red'
        }`}
      >
        {award.cover ? (
          <motion.div className="absolute inset-0 scale-[1.2]" style={reduceMotion ? undefined : { y: coverY }}>
            <Image
              src={award.cover}
              alt=""
              fill
              sizes="(max-width: 768px) 100vw, 58vw"
              className="object-cover opacity-50 transition duration-700 ease-out group-hover:scale-[1.04] group-hover:opacity-80"
            />
          </motion.div>
        ) : (
          <span
            className="pointer-events-none absolute -bottom-[34%] -left-[4%] -rotate-12 whitespace-nowrap font-sans text-[clamp(120px,22vw,400px)] font-bold uppercase leading-none tracking-[-0.07em] text-black opacity-20"
            aria-hidden="true"
          >
            {t(`items.${award.key}.prize`)}
          </span>
        )}
        <motion.div variants={logoVariants} className="relative z-[2]">
          <Image
            src={award.logo}
            alt={award.brand}
            width={280}
            height={140}
            className="h-[clamp(34px,5.4vw,96px)] w-auto object-contain brightness-0 drop-shadow-[0_2px_18px_rgba(0,0,0,0.6)] invert"
          />
        </motion.div>
      </motion.div>
    </motion.article>
  );
}

export function HomeAwards() {
  const t = useTranslations('HomePage.awards');

  return (
    <section id="premios" className="bg-black px-4 pb-[10vh] pt-[14vh] text-off-white md:px-[50px]">
      <div className="mb-[7vh]">
        <p className="mb-[2vh] font-sans text-[12px] uppercase md:text-[clamp(12px,1.1vw,17px)]">{t('label')}</p>
        <h2 className="font-sans text-[clamp(30px,3.6vw,66px)] font-bold uppercase leading-[0.9] tracking-[-0.05em]">
          {t('heading')}
        </h2>
      </div>

      {AWARDS.map((award) => (
        <AwardRow key={award.key} award={award} />
      ))}
    </section>
  );
}
