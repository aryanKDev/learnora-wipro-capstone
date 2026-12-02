import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { MotionConfig } from 'motion/react';
import Lenis from 'lenis';

const MOTION_STORAGE_KEY = 'learnora.motionMode';
const DECORATIVE_STORAGE_KEY = 'learnora.decorativePaused';

export const MOTION_MODES = [
  {
    id: 'system',
    label: 'System',
    description: 'Follows your operating system reduced-motion setting.',
  },
  {
    id: 'full',
    label: 'Full Motion',
    description: 'Spring transitions, scroll reveals, and subtle parallax.',
  },
  {
    id: 'reduced',
    label: 'Reduced Motion',
    description: 'Short opacity fades only; disables parallax and loops.',
  },
  {
    id: 'off',
    label: 'Motion Off',
    description: 'Immediate state transitions with all animations disabled.',
  },
];

const MotionPreferencesContext = createContext(null);

function readStoredMode() {
  try {
    const saved = localStorage.getItem(MOTION_STORAGE_KEY);
    if (saved && ['system', 'full', 'reduced', 'off'].includes(saved)) {
      return saved;
    }
  } catch {
    // Ignore storage access errors in restricted environments
  }
  return 'system';
}

function readStoredDecorativePaused() {
  try {
    return localStorage.getItem(DECORATIVE_STORAGE_KEY) === 'true';
  } catch {
    return false;
  }
}

export function MotionPreferencesProvider({ children }) {
  const [mode, setMode] = useState(readStoredMode);
  const [decorativePaused, setDecorativePaused] = useState(readStoredDecorativePaused);
  const [osPrefersReduced, setOsPrefersReduced] = useState(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return false;
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return undefined;
    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    const handleChange = (event) => setOsPrefersReduced(event.matches);
    setOsPrefersReduced(mediaQuery.matches);
    mediaQuery.addEventListener('change', handleChange);
    return () => mediaQuery.removeEventListener('change', handleChange);
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(MOTION_STORAGE_KEY, mode);
    } catch {
      // Ignore storage errors
    }
  }, [mode]);

  useEffect(() => {
    try {
      localStorage.setItem(DECORATIVE_STORAGE_KEY, String(decorativePaused));
    } catch {
      // Ignore storage errors
    }
  }, [decorativePaused]);

  const effectiveMode = useMemo(() => {
    if (mode === 'off') return 'off';
    if (mode === 'reduced') return 'reduced';
    if (mode === 'full') return 'full';
    return osPrefersReduced ? 'reduced' : 'full';
  }, [mode, osPrefersReduced]);

  const isMotionOff = effectiveMode === 'off';
  const isReduced = effectiveMode === 'reduced' || isMotionOff;
  const allowFullMotion = effectiveMode === 'full';
  const allowDecorative = allowFullMotion && !decorativePaused;

  useEffect(() => {
    const root = document.documentElement;
    root.setAttribute('data-motion', effectiveMode);
    root.setAttribute('data-motion-choice', mode);
    root.setAttribute('data-decorative-paused', String(!allowDecorative));
  }, [effectiveMode, mode, allowDecorative]);

  useEffect(() => {
    if (!allowFullMotion) {
      return undefined;
    }
    const lenis = new Lenis({
      duration: 1.05,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
    });

    let rafId = 0;
    function raf(time) {
      lenis.raf(time);
      rafId = requestAnimationFrame(raf);
    }
    rafId = requestAnimationFrame(raf);

    return () => {
      cancelAnimationFrame(rafId);
      lenis.destroy();
    };
  }, [allowFullMotion]);

  const motionConfigReduced = mode === 'full' ? 'never' : isReduced ? 'always' : 'user';

  const value = useMemo(
    () => ({
      mode,
      setMode,
      effectiveMode,
      osPrefersReduced,
      decorativePaused,
      setDecorativePaused,
      toggleDecorativePaused: () => setDecorativePaused((prev) => !prev),
      isMotionOff,
      isReduced,
      allowFullMotion,
      allowDecorative,
      spring: isMotionOff
        ? { duration: 0 }
        : isReduced
          ? { duration: 0.15, ease: 'easeOut' }
          : { type: 'spring', visualDuration: 0.35, bounce: 0.2 },
      quickSpring: isMotionOff
        ? { duration: 0 }
        : isReduced
          ? { duration: 0.12, ease: 'easeOut' }
          : { type: 'spring', visualDuration: 0.22, bounce: 0.18 },
    }),
    [
      mode,
      effectiveMode,
      osPrefersReduced,
      decorativePaused,
      isMotionOff,
      isReduced,
      allowFullMotion,
      allowDecorative,
    ]
  );

  return (
    <MotionPreferencesContext.Provider value={value}>
      <MotionConfig reducedMotion={motionConfigReduced}>{children}</MotionConfig>
    </MotionPreferencesContext.Provider>
  );
}

export function useMotionPreferences() {
  const ctx = useContext(MotionPreferencesContext);
  if (!ctx) {
    throw new Error('useMotionPreferences must be used within MotionPreferencesProvider');
  }
  return ctx;
}
