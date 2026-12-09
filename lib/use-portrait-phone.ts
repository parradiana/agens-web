'use client';

import { useSyncExternalStore } from 'react';

const PORTRAIT_QUERY = '(max-width: 767px) and (orientation: portrait)';

function subscribe(onChange: () => void) {
  const query = window.matchMedia(PORTRAIT_QUERY);
  query.addEventListener('change', onChange);
  return () => {
    query.removeEventListener('change', onChange);
  };
}

function getSnapshot() {
  return window.matchMedia(PORTRAIT_QUERY).matches;
}

function getServerSnapshot() {
  return false;
}

/** true cuando la página se ve en un celular en vertical */
export function usePortraitPhone() {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}
