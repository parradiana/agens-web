import type { ReactNode } from 'react';
import { useTranslations } from 'next-intl';
import { PoliciesExitButton } from '@/components/ui/PoliciesExitButton';
import { ScrollReveal } from '@/components/ui/ScrollReveal';

const SECTION_COUNT = 11;
const ROW_CLASSES =
  'grid grid-cols-1 gap-x-[5vw] gap-y-[2.4vh] border-t border-off-white/25 py-[5vh] lg:grid-cols-[minmax(0,4fr)_minmax(0,8fr)]';
const LABEL_CLASSES = 'font-sans text-[12px] uppercase text-off-white/55 md:text-[clamp(12px,1.1vw,17px)]';
const SUBTITLE_CLASSES = 'mb-[1.2vh] font-sans text-[16px] font-bold leading-[1.3] md:text-[18px]';
const BODY_CLASSES =
  'max-w-[70ch] whitespace-pre-line font-sans text-[16px] leading-[1.55] text-off-white/75 md:text-[18px]';

/** Fila de una sección: título a la izquierda y texto a la derecha en desktop, apilados en mobile. */
function PolicyRow({ title, children }: { title: string; children: ReactNode }) {
  return (
    <ScrollReveal className={ROW_CLASSES} offsetY={50}>
      <h2 className="font-sans text-[clamp(20px,1.9vw,34px)] font-bold uppercase leading-[1.05] tracking-[-0.03em]">
        {title}
      </h2>
      <div className="flex flex-col gap-[2.4vh]">{children}</div>
    </ScrollReveal>
  );
}

/** Políticas de privacidad en el diseño oscuro: título grande y las secciones en dos columnas. */
export function PoliciesContent() {
  const t = useTranslations('PoliciesPage');

  const sections = Array.from({ length: SECTION_COUNT }, (_, i) => i + 1);

  return (
    <section className="bg-black px-4 pb-[12vh] pt-[6vh] text-off-white md:px-[50px]">
      <ScrollReveal className="flex items-end justify-between gap-6 pb-[2.4vh]" offsetY={60}>
        <h1 className="font-sans text-[clamp(44px,9vw,180px)] font-bold uppercase leading-[0.84] tracking-[-0.06em]">
          {t('title')}
        </h1>
        <PoliciesExitButton label={t('exit')} />
      </ScrollReveal>

      <ScrollReveal className={ROW_CLASSES} offsetY={50} delay={0.12}>
        <p className={LABEL_CLASSES}>{t('lastUpdated')}</p>
        <div className="flex max-w-[40ch] flex-col gap-[2.4vh] font-sans text-[clamp(18px,1.9vw,34px)] leading-[1.2]">
          <p>{t('intro')}</p>
          <p className="text-off-white/75">{t('introAccept')}</p>
        </div>
      </ScrollReveal>

      {sections.map((num) => {
        if (num === 2) {
          return (
            <PolicyRow key={num} title={t('section2.title')}>
              <div>
                <h3 className={SUBTITLE_CLASSES}>{t('section2.content1Title')}</h3>
                <p className={BODY_CLASSES}>{t('section2.content1')}</p>
              </div>
              <div>
                <h3 className={SUBTITLE_CLASSES}>{t('section2.content2Title')}</h3>
                <p className={BODY_CLASSES}>{t('section2.content2')}</p>
              </div>
            </PolicyRow>
          );
        }

        return (
          <PolicyRow key={num} title={t(`section${num}.title`)}>
            <p className={BODY_CLASSES}>{t(`section${num}.content`)}</p>
          </PolicyRow>
        );
      })}
    </section>
  );
}
