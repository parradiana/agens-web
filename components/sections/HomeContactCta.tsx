'use client';

import { useTranslations } from 'next-intl';
import { useContactModal } from '@/lib/contact-modal-context';

export function HomeContactCta() {
  const t = useTranslations('HomePage');
  const { openModal } = useContactModal();

  return (
    <section className="border-t border-off-white/15 bg-black px-4 pt-[9vh] text-off-white md:px-[50px]">
      <button
        type="button"
        onClick={openModal}
        className="cursor-pointer text-left font-sans text-[clamp(30px,5.4vw,104px)] font-bold uppercase leading-[0.9] tracking-[-0.05em] transition-colors duration-300 hover:text-red"
      >
        {t('cta')} →
      </button>
    </section>
  );
}
