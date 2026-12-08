'use client';

import { useState } from 'react';
import Image, { type ImageProps } from 'next/image';

/**
 * Imagen de portada que no se queda en negro: si la versión optimizada falla
 * (el bucket a veces tarda más de lo que espera el optimizador), carga el archivo original.
 */
export function CoverImage({ alt, ...props }: ImageProps) {
  const [failed, setFailed] = useState(false);

  return (
    <Image
      {...props}
      alt={alt}
      unoptimized={failed}
      onError={() => {
        if (!failed) {
          setFailed(true);
        }
      }}
    />
  );
}
