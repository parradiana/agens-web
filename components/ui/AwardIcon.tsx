import type { CSSProperties } from 'react';

interface AwardIconProps {
  /** Ruta del SVG de línea del trofeo */
  src: string;
  className?: string;
}

/**
 * Trofeo del festival dibujado en línea. El SVG se usa como máscara, así el trazo toma
 * el color del texto que lo rodea (negro sobre tarjetas claras, blanco sobre las oscuras).
 */
export function AwardIcon({ src, className = '' }: AwardIconProps) {
  const style: CSSProperties = {
    maskImage: `url(${src})`,
    WebkitMaskImage: `url(${src})`,
  };

  return <span aria-hidden="true" className={`award-icon inline-block bg-current ${className}`} style={style} />;
}
