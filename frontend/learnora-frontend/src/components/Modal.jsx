import { useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X } from 'lucide-react';
import { useMotionPreferences } from '../context/MotionPreferencesContext';

export function Modal({ isOpen, onClose, title, description, children }) {
  const closeButtonRef = useRef(null);
  const { isMotionOff, isReduced, spring } = useMotionPreferences();

  useEffect(() => {
    if (!isOpen) return undefined;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const timer = window.setTimeout(() => {
      closeButtonRef.current?.focus();
    }, 10);

    function handleKeyDown(event) {
      if (event.key === 'Escape') {
        onClose();
      }
    }
    document.addEventListener('keydown', handleKeyDown);

    return () => {
      window.clearTimeout(timer);
      document.body.style.overflow = previousOverflow;
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose]);

  return (
    <AnimatePresence>
      {isOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="learnora-modal-title"
        >
          <motion.div
            initial={isMotionOff ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={isMotionOff ? { opacity: 0 } : { opacity: 0 }}
            transition={isMotionOff ? { duration: 0 } : { duration: 0.18 }}
            onClick={onClose}
            className="fixed inset-0 bg-[#09152B]/65 backdrop-blur-xs"
            aria-hidden="true"
          />

          <motion.div
            initial={
              isMotionOff
                ? false
                : isReduced
                  ? { opacity: 0 }
                  : { opacity: 0, y: 16, scale: 0.96 }
            }
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={
              isMotionOff
                ? { opacity: 0 }
                : isReduced
                  ? { opacity: 0 }
                  : { opacity: 0, y: 10, scale: 0.97 }
            }
            transition={spring}
            className="relative z-10 w-full max-w-lg rounded-2xl border border-[#E2E8F0] bg-white p-6 shadow-2xl"
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2
                  id="learnora-modal-title"
                  className="font-display text-xl font-semibold text-[#09152B]"
                >
                  {title}
                </h2>
                {description && (
                  <p className="mt-1 text-sm text-[#51607A]">{description}</p>
                )}
              </div>
              <button
                ref={closeButtonRef}
                type="button"
                onClick={onClose}
                aria-label="Close dialog"
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[#E2E8F0] text-[#51607A] transition-colors hover:bg-[#F5F7FC] hover:text-[#09152B] cursor-pointer"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
            <div className="mt-5">{children}</div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
