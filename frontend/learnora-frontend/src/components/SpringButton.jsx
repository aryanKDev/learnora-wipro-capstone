import { motion } from 'motion/react';
import { useMotionPreferences } from '../context/MotionPreferencesContext';

export function SpringButton({
  children,
  className = '',
  variant = 'primary',
  type = 'button',
  ...props
}) {
  const { allowFullMotion, isMotionOff, quickSpring } = useMotionPreferences();

  const baseStyles =
    'inline-flex items-center justify-center gap-2 rounded-xl px-5 py-3 text-sm font-semibold transition-colors cursor-pointer disabled:cursor-not-allowed disabled:opacity-60';

  const variants = {
    primary: 'bg-[#4969FF] text-white hover:bg-[#3A58E8] shadow-sm',
    mint: 'bg-[#32D6C0] text-[#09152B] hover:bg-[#28C2AD]',
    darkOutline:
      'border border-white/20 bg-white/6 text-white hover:bg-white/12',
    lightOutline:
      'border border-[#CBD5E1] bg-white text-[#09152B] hover:border-[#4969FF]/50 hover:bg-[#F5F7FC]',
    ghost: 'text-[#09152B] hover:bg-[#F5F7FC]',
  };

  return (
    <motion.button
      type={type}
      whileHover={allowFullMotion ? { y: -1.5, scale: 1.01 } : undefined}
      whileTap={isMotionOff ? undefined : { scale: 0.975 }}
      transition={quickSpring}
      className={`${baseStyles} ${variants[variant] || variants.primary} ${className}`}
      {...props}
    >
      {children}
    </motion.button>
  );
}
