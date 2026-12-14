import type { CSSProperties } from 'react';
import { CoverImage } from '@/components/ui/CoverImage';
import { Link } from '@/i18n/navigation';
import { accentColorOrDefault } from '@/lib/utils';

interface Props {
  slug: string;
  brand: string;
  title: string;
  date?: string;
  accentColor?: string;
  portadaUrl?: string;
  number: string;
  viewProjectLabel: string;
  /** La primera tarjeta ocupa todo el ancho */
  featured?: boolean;
}

/**
 * Tarjeta de un trabajo en el listado: portada redondeada y, debajo, la marca en grande con su color.
 * Las portadas son banners muy anchos (10:3); como la tarjeta las recorta, se piden más anchas que el cuadro
 * para que la franja visible no se vea pixelada.
 */
export function WorkTile({
  slug,
  brand,
  title,
  date,
  accentColor,
  portadaUrl,
  number,
  viewProjectLabel,
  featured = false,
}: Props) {
  // Los nombres largos se achican para no salirse de la tarjeta
  const brandSize = featured
    ? `clamp(40px, min(11vw, ${(140 / Math.max(brand.length, 1)).toFixed(1)}vw), 220px)`
    : `clamp(32px, min(6.4vw, ${(72 / Math.max(brand.length, 1)).toFixed(1)}vw), 120px)`;
  // El renglón de la marca mide siempre lo que el nombre más grande posible:
  // así la línea y el título quedan a la misma altura en las dos columnas
  const brandRowHeight = featured ? 'calc(clamp(40px, 11vw, 220px) * 0.84)' : 'calc(clamp(32px, 6.4vw, 120px) * 0.84)';

  return (
    <article
      className={featured ? 'md:col-span-2' : ''}
      style={{ '--accent': accentColorOrDefault(accentColor) } as CSSProperties}
    >
      <Link href={{ pathname: '/trabajos/[id]', params: { id: slug } }} className="group block">
        <div
          className={`relative overflow-hidden rounded-[clamp(14px,1.6vw,28px)] bg-[#0d0d0d] ${
            featured ? 'aspect-[4/3] md:aspect-[16/7]' : 'aspect-[4/3] md:aspect-[16/10]'
          }`}
        >
          {portadaUrl && (
            <CoverImage
              src={portadaUrl}
              alt=""
              fill
              sizes={featured ? '(max-width: 768px) 260vw, 150vw' : '(max-width: 768px) 260vw, 105vw'}
              className="object-cover transition duration-700 ease-out group-hover:scale-[1.05]"
            />
          )}
          <span className="absolute left-4 top-4 rounded-full bg-black/55 px-3 py-1.5 font-sans text-[12px] font-bold text-off-white backdrop-blur-[6px]">
            {number}
          </span>
          <span className="absolute bottom-4 right-4 translate-y-2 rounded-full bg-[var(--accent)] px-[18px] py-[9px] font-sans text-[13px] font-medium text-black opacity-0 transition duration-300 group-hover:translate-y-0 group-hover:opacity-100">
            {viewProjectLabel} →
          </span>
        </div>

        <div className="mt-[clamp(10px,1.2vw,20px)] flex items-end" style={{ height: brandRowHeight }}>
          <h2
            className="whitespace-nowrap font-sans font-bold uppercase leading-[0.84] tracking-[-0.06em] text-[var(--accent)]"
            style={{ fontSize: brandSize }}
          >
            {brand}
          </h2>
        </div>
        <div className="mt-[1.2vh] flex items-baseline justify-between gap-6 border-t border-off-white/25 pt-[1.2vh]">
          <p className="font-sans text-[clamp(15px,1.4vw,24px)] text-off-white">{title}</p>
          {date && <p className="shrink-0 font-sans text-[12px] uppercase text-off-white/55">{date}</p>}
        </div>
      </Link>
    </article>
  );
}
