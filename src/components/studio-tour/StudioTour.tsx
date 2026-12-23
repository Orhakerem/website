'use client';

import { ArrowUp, ChevronLeft, X } from 'lucide-react';

import React, { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';

import { useLocale } from '@/i18n/useLocale';
import { studioTourMessages } from '@/i18n/messages/studioTour';

import { getActiveStepIndex, LAST_FRAME, TOUR_STEPS } from './steps';
import './studio-tour.css';

export type StudioPanelId = 'photos' | 'dates' | 'about' | 'amenities' | 'booking';

const PANEL_IDS: readonly StudioPanelId[] = ['photos', 'dates', 'about', 'amenities', 'booking'];

// Below the tour, booking comes first.
const SECTION_IDS: readonly StudioPanelId[] = ['dates', 'booking', 'about', 'photos', 'amenities'];

/*
  pending  server markup and first paint: still image, sections in the page flow
  tour     3D available: the tour comes first, sections also open over it in a panel
  static   no WebGL 2, reduced motion, data saver or load failure: stays as pending

  Visitors without JavaScript therefore read every section in the normal flow of
  the page. BOOT_SCRIPT applies the tour layout before the first paint, so that
  nothing moves at hydration and the browser restores the scroll position of a
  page that already has its final height.
*/
type TourMode = 'pending' | 'tour' | 'static';

// Same conditions as canRunTour, minus the costly creation of a WebGL context.
// Taps on the bar made before hydration are kept in data-tapped.
const BOOT_SCRIPT = `(function(){var r=document.currentScript.parentNode,c=navigator.connection||{};
if(window.WebGL2RenderingContext&&!matchMedia('(prefers-reduced-motion: reduce)').matches&&!c.saveData&&!/2g$/.test(c.effectiveType||''))r.dataset.mode='tour';
r.addEventListener('click',function(e){var b=e.target.closest('[data-dock]');if(b)r.dataset.tapped=b.dataset.dock})})()`;

// React warns about useLayoutEffect on the server.
const useIsomorphicLayoutEffect = typeof window === 'undefined' ? useEffect : useLayoutEffect;

// Past this delay a visitor scrolling through a still image is better served by the static page.
const LOAD_TIMEOUT_MS = 30_000;

interface StudioTourProps {
  title: string;
  subtitle: string;
  facts: string;
  backLabel: string;
  onBack: () => void;
  panel: StudioPanelId | null;
  onPanelChange: (panel: StudioPanelId | null) => void;
  /** Replaces the "Dates" label once a stay is selected. */
  staySummary?: string | null;
  sections: Record<StudioPanelId, React.ReactNode>;
}

type NetworkInformation = { saveData?: boolean; effectiveType?: string };

function canRunTour(): boolean {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return false;

  const connection = (navigator as Navigator & { connection?: NetworkInformation }).connection;
  if (connection?.saveData || /2g$/.test(connection?.effectiveType ?? '')) return false;

  try {
    const context = document.createElement('canvas').getContext('webgl2');
    context?.getExtension('WEBGL_lose_context')?.loseContext();
    return context !== null;
  } catch {
    return false;
  }
}

/** Runs once the page has finished loading and the browser is idle, or as soon as the visitor interacts. */
function whenPageIsIdle(callback: () => void): () => void {
  const events = ['scroll', 'pointerdown', 'touchstart', 'keydown'] as const;
  let idleId: number | undefined;
  let timer: number | undefined;

  const cancel = () => {
    events.forEach((name) => window.removeEventListener(name, run));
    window.removeEventListener('load', schedule);
    if (idleId !== undefined) window.cancelIdleCallback(idleId);
    window.clearTimeout(timer);
  };
  function run() {
    cancel();
    callback();
  }
  function schedule() {
    // Safari has no requestIdleCallback.
    if (typeof window.requestIdleCallback === 'function') {
      idleId = window.requestIdleCallback(run, { timeout: 1500 });
    } else {
      timer = window.setTimeout(run, 300);
    }
  }

  events.forEach((name) => window.addEventListener(name, run, { passive: true }));
  if (document.readyState === 'complete') {
    schedule();
  } else {
    window.addEventListener('load', schedule);
  }

  return cancel;
}

/** True once the sections below the tour fill most of the screen. */
function isBelowTour(track: HTMLElement | null): boolean {
  return track !== null && track.getBoundingClientRect().bottom < window.innerHeight / 2;
}

export default function StudioTour({
  title,
  subtitle,
  facts,
  backLabel,
  onBack,
  panel,
  onPanelChange,
  staySummary,
  sections,
}: StudioTourProps) {
  const t = studioTourMessages[useLocale()];
  const rootRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const canvasHostRef = useRef<HTMLDivElement>(null);
  const progressRef = useRef<HTMLDivElement>(null);
  const loadingRef = useRef<HTMLSpanElement>(null);
  const modulesRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const openerRef = useRef<HTMLElement | null>(null);
  const [mode, setMode] = useState<TourMode>('pending');
  const [isReady, setIsReady] = useState(false);
  const [hasFailed, setHasFailed] = useState(false);
  const [activeStep, setActiveStep] = useState(0);

  const fallBackToStatic = useCallback(() => {
    const track = trackRef.current;
    const isInsideTour = track ? track.getBoundingClientRect().top < 0 : false;
    const isBelow = isBelowTour(track);
    const beyond = track ? -track.getBoundingClientRect().bottom : 0;
    setIsReady(false);
    setMode('static');
    onPanelChange(null);
    // The page gets much shorter: without this the visitor would land on the footer.
    if (isBelow && track) {
      requestAnimationFrame(() =>
        window.scrollTo({
          top: track.getBoundingClientRect().bottom + window.scrollY + beyond,
          behavior: 'instant',
        }),
      );
    } else if (isInsideTour) {
      window.scrollTo({ top: 0, behavior: 'instant' });
    }
  }, [onPanelChange]);

  // Waits for the panel to close: the visitor may be filling in the form.
  useEffect(() => {
    if (hasFailed && !panel && mode === 'tour') fallBackToStatic();
  }, [hasFailed, panel, mode, fallBackToStatic]);

  useIsomorphicLayoutEffect(() => {
    const root = rootRef.current;
    const tapped = PANEL_IDS.find((id) => id === root?.dataset.tapped);
    if (canRunTour()) {
      setMode('tour');
      if (tapped) onPanelChange(tapped);
    } else {
      // React does not know about the value set by BOOT_SCRIPT.
      if (root) root.dataset.mode = 'static';
      setMode('static');
      onPanelChange(tapped ?? null);
    }
  }, [onPanelChange]);

  // The scroll length depends on the screen height: rotating a phone must not change rooms.
  useEffect(() => {
    if (mode !== 'tour') return;
    const track = trackRef.current;
    const stage = stageRef.current;
    if (!track || !stage) return;

    let height = track.clientHeight;
    let ratio = 0;
    let beyond = 0;
    const remember = () => {
      const rect = track.getBoundingClientRect();
      // Read by the stylesheet: the navigation needs a background over the sections.
      rootRef.current?.toggleAttribute('data-below-tour', rect.bottom < 100);
      if (track.clientHeight !== height) return;
      ratio = -rect.top / (height - stage.clientHeight);
      beyond = -rect.bottom;
    };
    const keepRoom = () => {
      if (track.clientHeight === height) return;
      height = track.clientHeight;
      if (ratio <= 0) return;
      const trackTop = track.getBoundingClientRect().top + window.scrollY;
      const offset = beyond > 0 ? height + beyond : ratio * (height - stage.clientHeight);
      window.scrollTo({ top: trackTop + offset, behavior: 'instant' });
    };

    remember();
    window.addEventListener('scroll', remember, { passive: true });
    window.addEventListener('resize', keepRoom);
    return () => {
      window.removeEventListener('scroll', remember);
      window.removeEventListener('resize', keepRoom);
    };
  }, [mode]);

  useEffect(() => {
    if (mode !== 'tour') return;
    const track = trackRef.current;
    const stage = stageRef.current;
    const host = canvasHostRef.current;
    if (!track || !stage || !host) return;

    let cancelled = false;
    let stopScene: (() => void) | undefined;
    let timeout: number | undefined;
    const fail = () => {
      if (cancelled) return;
      cancelled = true;
      window.clearTimeout(timeout);
      stopScene?.();
      stopScene = undefined;
      setHasFailed(true);
    };

    const getProgress = () => {
      const rect = track.getBoundingClientRect();
      const travel = rect.height - stage.clientHeight;
      return travel > 0 ? Math.min(1, Math.max(0, -rect.top / travel)) : 0;
    };

    const cancelIdle = whenPageIsIdle(() => {
      timeout = window.setTimeout(fail, LOAD_TIMEOUT_MS);
      import('./scene')
        .then(({ startStudioScene }) => {
          if (cancelled) return;
          stopScene = startStudioScene({
            host,
            getProgress,
            onFrame: (frame) => {
              progressRef.current?.style.setProperty('--progress', String(frame / LAST_FRAME));
              setActiveStep(getActiveStepIndex(frame));
            },
            onLoading: (ratio) => {
              loadingRef.current?.style.setProperty('--progress', ratio.toFixed(3));
            },
            onReady: () => {
              window.clearTimeout(timeout);
              setIsReady(true);
            },
            onError: fail,
          });
        })
        .catch((error: unknown) => {
          console.error('Studio 3D tour unavailable:', error);
          fail();
        });
    });

    return () => {
      cancelled = true;
      cancelIdle();
      window.clearTimeout(timeout);
      stopScene?.();
    };
  }, [mode]);

  // During the tour a section opens in the panel; below it, or without a tour,
  // the same buttons lead to the section in the page.
  useIsomorphicLayoutEffect(() => {
    if (!panel || mode === 'pending') return;
    if (mode === 'tour' && !isBelowTour(trackRef.current)) {
      const container = panelRef.current;
      if (container) container.scrollTop = 0;
      container?.focus({ preventScroll: true });
      return;
    }
    onPanelChange(null);
    requestAnimationFrame(() =>
      document.getElementById(`studio-${panel}`)?.scrollIntoView({ block: 'start' }),
    );
  }, [panel, mode, onPanelChange]);

  // The open panel borrows its content from the sections below the tour: their
  // height is kept, and they get it back when the visitor scrolls down to them.
  useEffect(() => {
    const container = panelRef.current;
    const modules = modulesRef.current;
    if (panel || mode !== 'tour' || !container || !modules) return;
    const observer = new ResizeObserver(() =>
      modules.style.setProperty('--st-modules-height', `${container.offsetHeight}px`),
    );
    observer.observe(container);
    return () => observer.disconnect();
  }, [panel, mode]);

  useEffect(() => {
    if (!panel || mode !== 'tour') return;
    const onScroll = () => {
      if (isBelowTour(trackRef.current)) onPanelChange(null);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [panel, mode, onPanelChange]);

  const closePanel = useCallback(() => {
    onPanelChange(null);
    openerRef.current?.focus({ preventScroll: true });
  }, [onPanelChange]);

  useEffect(() => {
    if (!panel || mode !== 'tour') return;
    const onKey = (event: KeyboardEvent) => {
      // A photo dialog open on top of the panel handles its own Escape.
      if (event.key === 'Escape' && !document.querySelector('[aria-modal="true"]')) closePanel();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [panel, mode, closePanel]);

  const goToStep = (index: number) => {
    const track = trackRef.current;
    const stage = stageRef.current;
    if (!track || !stage) return;
    const { start, end } = TOUR_STEPS[index];
    const frame = index === 0 ? 0 : Math.min(start + 6, end);
    const trackTop = track.getBoundingClientRect().top + window.scrollY;
    const travel = track.clientHeight - stage.clientHeight;
    window.scrollTo({ top: trackTop + (travel * frame) / LAST_FRAME, behavior: 'smooth' });
  };

  const toggleDock = (id: StudioPanelId, button: HTMLElement) => {
    openerRef.current = button;
    if (mode === 'tour' && panel === id) {
      closePanel();
    } else {
      onPanelChange(id);
    }
  };

  const isTour = mode === 'tour';
  const isPanelOpen = isTour && panel !== null;

  return (
    <div
      ref={rootRef}
      className="studio-tour"
      // data-mode may already have been set by BOOT_SCRIPT.
      suppressHydrationWarning
      data-mode={isTour ? 'tour' : 'static'}
      data-ready={isReady}
      data-panel-open={isPanelOpen}
    >
      <script dangerouslySetInnerHTML={{ __html: BOOT_SCRIPT }} />
      <div className="studio-tour-track" data-nav-surface="dark" ref={trackRef}>
        <div className="studio-tour-stage" ref={stageRef}>
          <picture>
            <source media="(orientation: portrait)" srcSet="/studio/visite-3d-mobile.webp" />
            {/* Art-directed and already compressed: next/image cannot switch crops. */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              className="studio-tour-poster"
              src="/studio/visite-3d-desktop.webp"
              alt={t.posterAlt}
              width={1800}
              height={1125}
              fetchPriority="high"
            />
          </picture>
          <div className="studio-tour-canvas" ref={canvasHostRef} />

          <div className="studio-tour-overlay">
            <button
              type="button"
              onClick={onBack}
              aria-label={backLabel}
              className="tap-reset absolute start-4 top-4 flex h-10 w-10 items-center justify-center rounded-full bg-white shadow-md md:hidden"
            >
              <ChevronLeft className="h-5 w-5 text-black rtl:rotate-180" />
            </button>

            <div className="studio-tour-intro" data-visible={!isTour || activeStep === 0}>
              <h1 className="font-head text-[2rem] font-semibold leading-[1.05] lg:text-[3.375rem]">
                {title}
              </h1>
              <p className="mt-3 text-[15px] leading-relaxed text-white/90 lg:text-lg">
                {subtitle}
                <br />
                {facts}
              </p>
            </div>

            <div className="studio-tour-hint" data-visible={activeStep === 0}>
              <p className="sr-only" role="status">
                {isReady ? '' : t.loading}
              </p>
              {isReady ? (
                <>
                  <ArrowUp className="studio-tour-hint-arrow" strokeWidth={1.75} aria-hidden="true" />
                  <span className="studio-tour-hint-text">{t.scrollHint}</span>
                </>
              ) : (
                <span ref={loadingRef} className="studio-tour-hint-bar" aria-hidden="true" />
              )}
            </div>

            {isTour
              ? TOUR_STEPS.slice(1).map((step, index) => (
                  <div
                    key={step.id}
                    className="studio-tour-caption"
                    data-visible={activeStep === index + 1}
                  >
                    <p className="font-head text-[1.7rem] font-semibold leading-tight lg:text-[2.1rem]">
                      {t.steps[step.id].name}
                    </p>
                    <p className="mt-1.5 text-[15px] leading-snug text-white/90 lg:text-[17px]">
                      {t.steps[step.id].text}
                    </p>
                  </div>
                ))
              : null}

            {isTour ? (
              <nav className="studio-tour-progress" aria-label={t.stepsAria} ref={progressRef}>
                <span className="studio-tour-progress-bar" aria-hidden="true" />
                {TOUR_STEPS.map((step, index) => (
                  <button
                    key={step.id}
                    type="button"
                    onClick={() => goToStep(index)}
                    aria-label={t.goToStepAria(t.steps[step.id].name)}
                    aria-current={activeStep === index ? 'step' : undefined}
                    title={t.steps[step.id].name}
                    className="tap-reset studio-tour-progress-step"
                    style={{ insetInlineStart: `${(100 * step.start) / LAST_FRAME}%` }}
                  />
                ))}
              </nav>
            ) : null}
          </div>
        </div>
      </div>

      <div className="studio-tour-modules" ref={modulesRef}>
        <div
          id="studio-panel"
          ref={panelRef}
          className="studio-tour-panel"
          data-panel={panel ?? undefined}
          {...(isPanelOpen ? { role: 'dialog', 'aria-label': t.dock[panel], tabIndex: -1 } : {})}
        >
          {isPanelOpen ? (
            <div className="studio-tour-panel-close">
              <button
                type="button"
                onClick={closePanel}
                aria-label={t.closePanelAria}
                className="tap-reset rounded-full bg-white p-2 text-black shadow-md transition hover:bg-cream"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
          ) : null}
          {SECTION_IDS.map((id) => (
            <section key={id} id={`studio-${id}`} className="studio-tour-section" data-section={id}>
              {sections[id]}
            </section>
          ))}
        </div>
      </div>

      <nav className="studio-tour-dock" aria-label={t.dockAria}>
        {PANEL_IDS.map((id) => (
          <button
            key={id}
            type="button"
            data-dock={id}
            onClick={(event) => toggleDock(id, event.currentTarget)}
            {...(isTour ? { 'aria-expanded': panel === id, 'aria-controls': 'studio-panel' } : {})}
            className="tap-reset"
          >
            {id === 'dates' && staySummary ? staySummary : t.dock[id]}
          </button>
        ))}
      </nav>
    </div>
  );
}
