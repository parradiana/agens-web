'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Link, usePathname } from '@/i18n/navigation';
import type { StaticPathnames } from '@/i18n/routing';
import { LanguageSwitcher } from '@/components/ui/LanguageSwitcher';
import { useContactModal } from '@/lib/contact-modal-context';

export interface NavItem {
  href: StaticPathnames;
  label: string;
  isModalTrigger?: boolean;
}

interface NavigationProps {
  items: NavItem[];
}

export function Navigation({ items }: NavigationProps) {
  const pathname = usePathname();
  const [isMobileOpen, setIsMobileOpen] = useState(false);
  const { openModal } = useContactModal();

  const linkClass = (isActive: boolean) =>
    `text-[25px] leading-normal transition-all ${
      isActive
        ? 'font-bold underline underline-offset-2'
        : 'font-normal hover:font-bold hover:underline hover:underline-offset-2'
    }`;

  return (
    <>
      {/* Desktop */}
      <nav className="hidden xl:flex xl:items-center xl:gap-8">
        {items.map((item) => {
          const isActive = pathname === item.href;
          if (item.isModalTrigger) {
            return (
              <button
                key={item.href}
                onClick={openModal}
                className={linkClass(false)}
              >
                {item.label.toUpperCase()}
              </button>
            );
          }
          return (
            <Link
              key={item.href}
              href={item.href}
              className={linkClass(isActive)}
            >
              {item.label.toUpperCase()}
            </Link>
          );
        })}
      </nav>

      {/* Mobile toggle */}
      <button
        className="xl:hidden"
        onClick={() => setIsMobileOpen(!isMobileOpen)}
        aria-label="Toggle menu"
      >
        <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d={isMobileOpen ? 'M6 18L18 6M6 6l12 12' : 'M4 6h16M4 12h16M4 18h16'}
          />
        </svg>
      </button>

      {/* Menú móvil: panel negro a pantalla completa, con los enlaces en grande como el resto del sitio */}
      <AnimatePresence>
        {isMobileOpen && (
          <motion.div
            data-mobile-menu
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="absolute left-0 top-full flex h-[calc(100dvh-100%)] w-full flex-col justify-between border-t border-off-white/15 bg-black px-4 pb-10 pt-[6vh] text-off-white xl:hidden"
          >
            <nav className="flex flex-col">
              {items.map((item, index) => {
                const isActive = pathname === item.href;
                const itemClass = `block w-full border-b border-off-white/15 py-[2.2vh] text-left font-sans text-[clamp(44px,14vw,84px)] font-bold uppercase leading-[0.9] tracking-[-0.06em] ${
                  isActive ? 'text-red' : 'text-off-white'
                }`;
                return (
                  <motion.div
                    key={item.href}
                    initial={{ opacity: 0, y: 36 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5, delay: 0.06 + index * 0.07, ease: [0.2, 0.8, 0.2, 1] }}
                  >
                    {item.isModalTrigger ? (
                      <button
                        onClick={() => {
                          setIsMobileOpen(false);
                          openModal();
                        }}
                        className={itemClass}
                      >
                        {item.label}
                      </button>
                    ) : (
                      <Link href={item.href} onClick={() => setIsMobileOpen(false)} className={itemClass}>
                        {item.label}
                      </Link>
                    )}
                  </motion.div>
                );
              })}
            </nav>
            <div>
              <LanguageSwitcher />
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
