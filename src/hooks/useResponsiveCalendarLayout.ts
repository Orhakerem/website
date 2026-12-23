'use client';

import { useRef, useSyncExternalStore } from 'react';

const TWO_MONTHS_QUERY = '(min-width: 768px)';

const neverChanges = () => () => undefined;

function subscribeToWidth(callback: () => void) {
  const mq = window.matchMedia(TWO_MONTHS_QUERY);
  mq.addEventListener('change', callback);
  return () => mq.removeEventListener('change', callback);
}

export function useResponsiveCalendarLayout() {
  const rootRef = useRef<HTMLDivElement | null>(null);
  // The page's HTML can be weeks old: what depends on « today » is drawn in the browser only.
  const isBrowser = useSyncExternalStore(
    neverChanges,
    () => true,
    () => false,
  );
  const isWide = useSyncExternalStore(
    subscribeToWidth,
    () => window.matchMedia(TWO_MONTHS_QUERY).matches,
    () => false,
  );

  return { rootRef, isBrowser, numberOfMonths: isWide ? 2 : 1 };
}
