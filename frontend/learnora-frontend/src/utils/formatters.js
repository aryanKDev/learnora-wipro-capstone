export function formatFee(fee) {
  if (fee === null || fee === undefined || Number.isNaN(Number(fee))) {
    return 'Free';
  }
  const numericFee = Number(fee);
  if (numericFee === 0) {
    return 'Free';
  }
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: numericFee % 1 === 0 ? 0 : 2,
  }).format(numericFee);
}

export function formatDate(isoString) {
  if (!isoString) return 'Recently updated';
  const parsed = new Date(isoString);
  if (Number.isNaN(parsed.getTime())) return 'Recently updated';
  return new Intl.DateTimeFormat('en-IN', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  }).format(parsed);
}

const CATEGORY_ACCENTS = {
  backend: {
    badgeBg: 'bg-[#4969FF]/10 text-[#2E4CE0] border-[#4969FF]/20',
    dot: 'bg-[#4969FF]',
    motif: 'nodes',
  },
  'java development': {
    badgeBg: 'bg-[#4969FF]/10 text-[#2E4CE0] border-[#4969FF]/20',
    dot: 'bg-[#4969FF]',
    motif: 'nodes',
  },
  frontend: {
    badgeBg: 'bg-[#32D6C0]/15 text-[#0F766E] border-[#32D6C0]/30',
    dot: 'bg-[#32D6C0]',
    motif: 'layers',
  },
  'web development': {
    badgeBg: 'bg-[#32D6C0]/15 text-[#0F766E] border-[#32D6C0]/30',
    dot: 'bg-[#32D6C0]',
    motif: 'layers',
  },
  database: {
    badgeBg: 'bg-[#09152B]/8 text-[#101F3D] border-[#09152B]/15',
    dot: 'bg-[#101F3D]',
    motif: 'stack',
  },
  'data science': {
    badgeBg: 'bg-[#09152B]/8 text-[#101F3D] border-[#09152B]/15',
    dot: 'bg-[#101F3D]',
    motif: 'stack',
  },
  'cloud & security': {
    badgeBg: 'bg-[#4969FF]/12 text-[#101F3D] border-[#4969FF]/25',
    dot: 'bg-[#4969FF]',
    motif: 'shield',
  },
  cybersecurity: {
    badgeBg: 'bg-[#4969FF]/12 text-[#101F3D] border-[#4969FF]/25',
    dot: 'bg-[#4969FF]',
    motif: 'shield',
  },
};

export function getCategoryStyle(category) {
  if (!category) {
    return {
      badgeBg: 'bg-[#09152B]/8 text-[#101F3D] border-[#09152B]/15',
      dot: 'bg-[#4969FF]',
      motif: 'nodes',
    };
  }
  const key = category.trim().toLowerCase();
  return (
    CATEGORY_ACCENTS[key] || {
      badgeBg: 'bg-[#4969FF]/10 text-[#2E4CE0] border-[#4969FF]/20',
      dot: 'bg-[#4969FF]',
      motif: 'nodes',
    }
  );
}
