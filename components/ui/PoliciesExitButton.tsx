'use client';

import { useRouter } from 'next/navigation';

/** Cierra Políticas: vuelve a la página anterior o, si no hay historial, a la home. */
export function PoliciesExitButton({ label }: { label: string }) {
  const router = useRouter();

  const handleExit = () => {
    if (window.history.length > 1) {
      router.back();
    } else {
      router.push('/');
    }
  };

  return (
    <button
      type="button"
      onClick={handleExit}
      className="flex shrink-0 cursor-pointer items-center gap-2 bg-transparent font-sans text-[12px] uppercase text-off-white/55 transition-colors duration-300 hover:text-red md:text-[clamp(12px,1.1vw,17px)]"
    >
      {label}
      <svg
        className="h-[1.1em] w-[1.1em]"
        viewBox="0 0 30 30"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        <path d="M6 6L24 24M24 6L6 24" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      </svg>
    </button>
  );
}
