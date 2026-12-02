import { AlertCircle, CheckCircle2, Info, X } from 'lucide-react';

const STYLES = {
  success: {
    container: 'border-[#32D6C0]/45 bg-[#32D6C0]/12 text-[#09152B]',
    iconColor: 'text-[#0F766E]',
    Icon: CheckCircle2,
  },
  error: {
    container: 'border-[#DC2626]/30 bg-[#FEF2F2] text-[#7F1D1D]',
    iconColor: 'text-[#DC2626]',
    Icon: AlertCircle,
  },
  warning: {
    container: 'border-[#F59E0B]/40 bg-[#FEF3C7]/60 text-[#09152B]',
    iconColor: 'text-[#B45309]',
    Icon: AlertCircle,
  },
  info: {
    container: 'border-[#4969FF]/25 bg-[#4969FF]/8 text-[#09152B]',
    iconColor: 'text-[#4969FF]',
    Icon: Info,
  },
};

export function AlertBanner({
  type = 'info',
  title,
  message,
  onDismiss,
  className = '',
}) {
  if (!message) return null;
  const variant = STYLES[type] || STYLES.info;
  const Icon = variant.Icon;

  return (
    <div
      role={type === 'error' ? 'alert' : 'status'}
      className={`flex items-start justify-between gap-3 rounded-xl border px-4 py-3 text-sm ${variant.container} ${className}`}
    >
      <div className="flex items-start gap-2.5">
        <Icon
          className={`mt-0.5 h-4 w-4 shrink-0 ${variant.iconColor}`}
          aria-hidden="true"
        />
        <div>
          {title && <div className="font-semibold">{title}</div>}
          <p className="leading-relaxed">{message}</p>
        </div>
      </div>

      {onDismiss && (
        <button
          type="button"
          onClick={onDismiss}
          aria-label="Dismiss notification"
          className="rounded-lg p-1 text-[#51607A] transition-colors hover:bg-black/5 hover:text-[#09152B] cursor-pointer"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>
      )}
    </div>
  );
}
