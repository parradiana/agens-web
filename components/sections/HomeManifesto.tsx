'use client';

import { useRef } from 'react';
import { motion, useReducedMotion, useScroll, useTransform, type MotionValue } from 'framer-motion';
import { useTranslations } from 'next-intl';

type WordStyle = 'bold' | 'thin' | 'red';

interface Word {
  text: string;
  style: WordStyle;
}

/** El texto marca cada palabra: *palabra* va en rojo y _palabra_ en trazo fino */
function parseWords(phrase: string): Word[] {
  return phrase.split(' ').map((raw) => {
    if (raw.startsWith('*') && raw.endsWith('*')) {
      return { text: raw.slice(1, -1), style: 'red' };
    }
    if (raw.startsWith('_') && raw.endsWith('_')) {
      return { text: raw.slice(1, -1), style: 'thin' };
    }
    return { text: raw, style: 'bold' };
  });
}

const WORD_CLASS: Record<WordStyle, string> = {
  bold: 'font-bold',
  thin: 'font-extralight',
  red: 'font-bold text-red',
};

interface ManifestoWordProps {
  word: Word;
  range: [number, number];
  progress: MotionValue<number>;
}

function ManifestoWord({ word, range, progress }: ManifestoWordProps) {
  const opacity = useTransform(progress, range, [0.1, 1]);
  const y = useTransform(progress, range, ['0.18em', '0em']);

  return (
    <motion.span className={`inline-block ${WORD_CLASS[word.style]}`} style={{ opacity, y }}>
      {word.text}
    </motion.span>
  );
}

export function HomeManifesto() {
  const t = useTranslations('HomePage');
  const reduceMotion = useReducedMotion();
  const headingRef = useRef<HTMLHeadingElement>(null);
  const { scrollYProgress } = useScroll({ target: headingRef, offset: ['start 0.92', 'end 0.45'] });

  const words = parseWords(t('manifesto'));

  return (
    <section id="manifiesto" className="bg-black px-4 pb-[14vh] pt-[16vh] text-off-white md:px-[50px]">
      <p className="mb-[4vh] font-sans text-[12px] uppercase md:text-[clamp(12px,1.1vw,17px)]">
        {t('manifestoLabel')}
      </p>
      <h2
        ref={headingRef}
        className="font-sans text-[clamp(46px,11.4vw,230px)] uppercase leading-[0.84] tracking-[-0.06em]"
      >
        {words.map((word, i) => (
          <span key={`${word.text}-${i}`}>
            {reduceMotion ? (
              <span className={`inline-block ${WORD_CLASS[word.style]}`}>{word.text}</span>
            ) : (
              <ManifestoWord
                word={word}
                range={[i / words.length, (i + 1) / words.length]}
                progress={scrollYProgress}
              />
            )}{' '}
          </span>
        ))}
      </h2>
    </section>
  );
}
