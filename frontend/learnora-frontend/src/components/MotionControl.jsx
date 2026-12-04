import { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Pause, Play, SlidersHorizontal, Check } from 'lucide-react';
import {
  MOTION_MODES,
  useMotionPreferences,
} from '../context/MotionPreferencesContext';

export function MotionControl({
  tone = 'light',
  align = 'right',
  variant = 'default',
}) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef(null);
  const {
    mode,
    setMode,
    effectiveMode,
    osPrefersReduced,
    decorativePaused,
    toggleDecorativePaused,
    isMotionOff,
    quickSpring,
  } = useMotionPreferences();

  useEffect(() => {
    if (!open) return undefined;

    function handleOutsideClick(event) {
      if (containerRef.current && !containerRef.current.contains(event.target)) {
        setOpen(false);
      }
    }
    function handleKeyDown(event) {
      if (event.key === 'Escape') {
        setOpen(false);
      }
    }

    document.addEventListener('mousedown', handleOutsideClick);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleOutsideClick);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [open]);

  const currentModeObj = MOTION_MODES.find((item) => item.id === mode) || MOTION_MODES[0];
  const isFooter = variant === 'footer';
  const animationsEnabled = !isMotionOff;

  const triggerClasses = isFooter
    ? 'min-h-[44px] w-full justify-between sm:w-auto sm:min-w-[210px] border-white/15 bg-[#101F3D] px-4 py-2.5 text-sm text-white hover:border-white/25 hover:bg-[#16284C] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4969FF]'
    : tone === 'dark'
      ? 'bg-white/10 text-white border-white/15 hover:bg-white/16'
      : 'bg-white text-[#09152B] border-[#E2E8F0] hover:border-[#4969FF]/40 shadow-xs';

  const statusDotColor =
    effectiveMode === 'off'
      ? 'bg-[#94A3B8]'
      : effectiveMode === 'reduced'
        ? 'bg-[#4969FF]'
        : 'bg-[#32D6C0]';

  const switchTrackColor =
    effectiveMode === 'off'
      ? 'bg-white/20'
      : effectiveMode === 'reduced'
        ? 'bg-[#4969FF]'
        : 'bg-[#32D6C0]';

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        aria-haspopup="dialog"
        aria-label={
          isFooter
            ? `Animations: ${animationsEnabled ? 'On' : 'Off'} (${currentModeObj.label}). Open motion preferences`
            : `Motion preferences: ${currentModeObj.label}`
        }
        className={`inline-flex items-center gap-2.5 rounded-xl border font-medium transition-colors cursor-pointer ${
          isFooter ? '' : 'px-3 py-2 text-xs '
        }${triggerClasses}`}
      >
        {isFooter ? (
          <>
            <span className="inline-flex items-center gap-2">
              <SlidersHorizontal className="h-4 w-4 shrink-0 text-[#A9B8D4]" aria-hidden="true" />
              <span>Animations: {animationsEnabled ? 'On' : 'Off'}</span>
            </span>
            <span className="inline-flex items-center gap-2">
              {effectiveMode === 'reduced' && (
                <span className="rounded-md bg-white/10 px-1.5 py-0.5 text-[11px] font-medium text-[#CBD5E1]">
                  Reduced
                </span>
              )}
              <span
                className={`relative inline-flex h-5 w-9 shrink-0 items-center rounded-full transition-colors ${switchTrackColor}`}
                aria-hidden="true"
              >
                <span
                  className={`inline-block h-3.5 w-3.5 rounded-full bg-white shadow-xs transition-transform ${
                    animationsEnabled ? 'translate-x-4.5' : 'translate-x-1'
                  }`}
                />
              </span>
            </span>
          </>
        ) : (
          <>
            <SlidersHorizontal className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span className="hidden sm:inline">Motion: {currentModeObj.label}</span>
            <span className="sm:hidden">Motion</span>
            <span className={`h-2 w-2 rounded-full ${statusDotColor}`} aria-hidden="true" />
          </>
        )}
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            role="dialog"
            aria-label="Motion preferences"
            initial={isMotionOff ? false : { opacity: 0, y: isFooter ? -8 : 8, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={isMotionOff ? { opacity: 0 } : { opacity: 0, y: isFooter ? -6 : 6, scale: 0.97 }}
            transition={quickSpring}
            className={`fixed left-4 right-4 z-50 rounded-2xl border border-[#E2E8F0] bg-white p-4 text-[#09152B] shadow-xl sm:absolute sm:w-80 ${
              isFooter
                ? 'bottom-4 sm:bottom-full sm:top-auto sm:mb-2 sm:mt-0 sm:left-0 sm:right-auto'
                : align === 'left'
                  ? 'bottom-4 sm:top-auto sm:bottom-auto sm:mt-2 sm:left-0 sm:right-auto'
                  : 'top-18 sm:top-auto sm:bottom-auto sm:mt-2 sm:left-auto sm:right-0'
            }`}
          >
            <div className="flex items-start justify-between gap-3 border-b border-[#E2E8F0] pb-3">
              <div>
                <h3 className="font-display text-sm font-semibold text-[#09152B]">
                  Motion Preferences
                </h3>
                <p className="mt-0.5 text-xs text-[#51607A]">
                  OS setting:{' '}
                  <span className="font-semibold text-[#09152B]">
                    {osPrefersReduced ? 'Reduced' : 'Standard'}
                  </span>
                </p>
              </div>
              <span className="rounded-lg bg-[#F5F7FC] px-2 py-1 text-[11px] font-semibold text-[#101F3D]">
                Active: {effectiveMode}
              </span>
            </div>

            <div className="mt-3 space-y-1.5" role="radiogroup" aria-label="Motion mode">
              {MOTION_MODES.map((option) => {
                const selected = mode === option.id;
                return (
                  <button
                    key={option.id}
                    type="button"
                    role="radio"
                    aria-checked={selected}
                    onClick={() => setMode(option.id)}
                    className={`flex w-full items-start justify-between gap-3 rounded-xl border px-3 py-2.5 text-left transition-colors cursor-pointer ${
                      selected
                        ? 'border-[#4969FF] bg-[#4969FF]/6'
                        : 'border-transparent hover:bg-[#F5F7FC]'
                    }`}
                  >
                    <div>
                      <div className="text-xs font-semibold text-[#09152B]">
                        {option.label}
                      </div>
                      <div className="mt-0.5 text-[11px] leading-snug text-[#51607A]">
                        {option.description}
                      </div>
                    </div>
                    <span
                      className={`mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full border ${
                        selected
                          ? 'border-[#4969FF] bg-[#4969FF] text-white'
                          : 'border-[#CBD5E1] bg-white'
                      }`}
                    >
                      {selected && <Check className="h-2.5 w-2.5" aria-hidden="true" />}
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="mt-3 border-t border-[#E2E8F0] pt-3">
              <button
                type="button"
                role="switch"
                aria-checked={decorativePaused}
                disabled={effectiveMode !== 'full'}
                onClick={toggleDecorativePaused}
                className="flex w-full items-center justify-between gap-3 rounded-xl bg-[#F5F7FC] px-3 py-2.5 text-left transition-colors hover:bg-[#EBF0FA] disabled:cursor-not-allowed disabled:opacity-55 cursor-pointer"
              >
                <div className="flex items-center gap-2.5">
                  <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-white text-[#101F3D] shadow-xs">
                    {decorativePaused || effectiveMode !== 'full' ? (
                      <Play className="h-3.5 w-3.5" aria-hidden="true" />
                    ) : (
                      <Pause className="h-3.5 w-3.5" aria-hidden="true" />
                    )}
                  </span>
                  <div>
                    <div className="text-xs font-semibold text-[#09152B]">
                      Pause decorative motion
                    </div>
                    <div className="text-[11px] text-[#51607A]">
                      {effectiveMode !== 'full'
                        ? 'Paused automatically in this mode'
                        : decorativePaused
                          ? 'Ambient loops are paused'
                          : 'Ambient SVG & geometric loops active'}
                    </div>
                  </div>
                </div>
                <span
                  className={`relative inline-flex h-5 w-9 shrink-0 rounded-full transition-colors ${
                    decorativePaused || effectiveMode !== 'full'
                      ? 'bg-[#4969FF]'
                      : 'bg-[#CBD5E1]'
                  }`}
                >
                  <span
                    className={`inline-block h-4 w-4 transform rounded-full bg-white shadow transition-transform mt-0.5 ${
                      decorativePaused || effectiveMode !== 'full'
                        ? 'translate-x-4.5'
                        : 'translate-x-0.5'
                    }`}
                  />
                </span>
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
