import { motion } from 'motion/react';
import { useMotionPreferences } from '../context/MotionPreferencesContext';

export function HeroIllustration({ parallaxY }) {
  const { allowFullMotion, allowDecorative, isMotionOff } = useMotionPreferences();

  return (
    <motion.div
      style={allowFullMotion && parallaxY ? { y: parallaxY } : undefined}
      className="relative mx-auto w-full max-w-[520px] select-none"
      aria-hidden="true"
    >
      {/* Floating geometric tiles — paused automatically when decorative motion is off */}
      <motion.div
        animate={
          allowDecorative
            ? { y: [0, -10, 0], rotate: [0, 3, 0] }
            : { y: 0, rotate: 0 }
        }
        transition={
          allowDecorative
            ? { duration: 6.5, repeat: Infinity, ease: 'easeInOut' }
            : { duration: 0 }
        }
        className="absolute -left-4 top-8 z-20 hidden rounded-2xl border border-white/15 bg-[#101F3D]/90 px-4 py-3 shadow-xl backdrop-blur-md sm:block"
      >
        <div className="flex items-center gap-2.5">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#32D6C0]/15">
            <span className="h-2.5 w-2.5 rounded-full bg-[#32D6C0]" />
          </span>
          <div>
            <div className="font-display text-xs font-semibold text-white">
              Modular Tracks
            </div>
            <div className="text-[11px] text-[#A9B8D4]">
              Backend · Frontend · Cloud
            </div>
          </div>
        </div>
      </motion.div>

      <motion.div
        animate={
          allowDecorative
            ? { y: [0, 9, 0], x: [0, -4, 0] }
            : { y: 0, x: 0 }
        }
        transition={
          allowDecorative
            ? { duration: 7.5, repeat: Infinity, ease: 'easeInOut', delay: 0.6 }
            : { duration: 0 }
        }
        className="absolute -right-2 bottom-10 z-20 hidden rounded-2xl border border-[#32D6C0]/25 bg-[#09152B]/92 px-4 py-3 shadow-xl backdrop-blur-md sm:block"
      >
        <div className="flex items-center gap-3">
          <div className="flex -space-x-1.5">
            <span className="h-6 w-6 rounded-full border-2 border-[#09152B] bg-[#4969FF]" />
            <span className="h-6 w-6 rounded-full border-2 border-[#09152B] bg-[#32D6C0]" />
            <span className="h-6 w-6 rounded-full border-2 border-[#09152B] bg-white" />
          </div>
          <div className="text-xs font-medium text-white">
            Instructor-Led Curricula
          </div>
        </div>
      </motion.div>

      {/* Main original architectural EdTech SVG */}
      <svg
        viewBox="0 0 520 440"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="h-auto w-full drop-shadow-2xl"
      >
        <defs>
          <linearGradient id="learnoraCardGrad" x1="60" y1="40" x2="460" y2="400" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#14274B" />
            <stop offset="100%" stopColor="#0C1933" />
          </linearGradient>
          <linearGradient id="learnoraPathGrad" x1="110" y1="300" x2="410" y2="120" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#32D6C0" />
            <stop offset="100%" stopColor="#4969FF" />
          </linearGradient>
        </defs>

        {/* Outer geometric frame */}
        <rect
          x="36"
          y="28"
          width="448"
          height="384"
          rx="28"
          fill="url(#learnoraCardGrad)"
          stroke="rgba(255,255,255,0.12)"
          strokeWidth="1.5"
        />

        {/* Subtle coordinate dots */}
        <circle cx="72" cy="64" r="4" fill="#32D6C0" fillOpacity="0.85" />
        <circle cx="88" cy="64" r="4" fill="#4969FF" fillOpacity="0.85" />
        <circle cx="104" cy="64" r="4" fill="#FFFFFF" fillOpacity="0.3" />

        {/* Architectural grid lines inside canvas */}
        <path
          d="M72 110H448M72 190H448M72 270H448M72 350H448"
          stroke="rgba(255,255,255,0.06)"
          strokeWidth="1"
        />
        <path
          d="M150 90V380M260 90V380M370 90V380"
          stroke="rgba(255,255,255,0.06)"
          strokeWidth="1"
        />

        {/* Concentric knowledge orbit */}
        <motion.circle
          cx="265"
          cy="220"
          r="116"
          stroke="rgba(73,105,255,0.28)"
          strokeWidth="1.5"
          strokeDasharray="6 8"
          animate={allowDecorative ? { rotate: 360 } : { rotate: 0 }}
          transition={
            allowDecorative
              ? { duration: 48, repeat: Infinity, ease: 'linear' }
              : { duration: 0 }
          }
          style={{ originX: '265px', originY: '220px' }}
        />

        <circle
          cx="265"
          cy="220"
          r="76"
          stroke="rgba(50,214,192,0.22)"
          strokeWidth="1.5"
        />

        {/* Skill progression spline */}
        <motion.path
          d="M108 312 C 165 310, 178 228, 240 226 C 304 224, 316 144, 408 134"
          stroke="url(#learnoraPathGrad)"
          strokeWidth="4"
          strokeLinecap="round"
          initial={isMotionOff ? false : { pathLength: 0, opacity: 0.3 }}
          animate={{ pathLength: 1, opacity: 1 }}
          transition={
            isMotionOff ? { duration: 0 } : { duration: 1.1, ease: 'easeOut' }
          }
        />

        {/* Milestone nodes along progression spline */}
        <g>
          <rect
            x="92"
            y="296"
            width="32"
            height="32"
            rx="10"
            fill="#101F3D"
            stroke="#32D6C0"
            strokeWidth="2.5"
          />
          <circle cx="108" cy="312" r="5" fill="#32D6C0" />
        </g>

        <g>
          <rect
            x="220"
            y="206"
            width="40"
            height="40"
            rx="12"
            fill="#4969FF"
            stroke="#FFFFFF"
            strokeOpacity="0.35"
            strokeWidth="2"
          />
          <path
            d="M233 226L238 231L248 221"
            stroke="#FFFFFF"
            strokeWidth="2.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </g>

        <g>
          <rect
            x="390"
            y="116"
            width="36"
            height="36"
            rx="11"
            fill="#FFFFFF"
          />
          <circle cx="408" cy="134" r="7" fill="#4969FF" />
          <circle cx="408" cy="134" r="3" fill="#32D6C0" />
        </g>

        {/* Course module geometric bars */}
        <rect x="86" y="124" width="120" height="58" rx="12" fill="#09152B" stroke="rgba(255,255,255,0.12)" />
        <rect x="102" y="140" width="54" height="8" rx="4" fill="#FFFFFF" fillOpacity="0.88" />
        <rect x="102" y="156" width="84" height="6" rx="3" fill="#4969FF" fillOpacity="0.7" />

        <rect x="304" y="274" width="136" height="64" rx="12" fill="#09152B" stroke="rgba(255,255,255,0.12)" />
        <rect x="320" y="290" width="76" height="8" rx="4" fill="#32D6C0" />
        <rect x="320" y="306" width="100" height="6" rx="3" fill="#FFFFFF" fillOpacity="0.45" />
        <rect x="320" y="318" width="64" height="6" rx="3" fill="#FFFFFF" fillOpacity="0.25" />
      </svg>
    </motion.div>
  );
}
