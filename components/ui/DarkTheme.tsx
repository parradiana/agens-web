'use client';

import { useEffect } from 'react';

/**
 * Activa el tema oscuro (fondo negro, header difuminado) mientras la página
 * que lo renderiza está montada. Los estilos viven en globals.css bajo
 * `body[data-theme="dark"]`.
 */
export function DarkTheme() {
  useEffect(() => {
    document.body.dataset.theme = 'dark';

    return () => {
      delete document.body.dataset.theme;
    };
  }, []);

  return null;
}
