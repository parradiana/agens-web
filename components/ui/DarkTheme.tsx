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

  // La marca viene en el HTML: el CSS aplica el tema oscuro antes de que cargue el JavaScript
  return <span hidden data-dark-page />;
}
