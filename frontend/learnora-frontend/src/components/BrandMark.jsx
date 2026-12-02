export function BrandMark({ tone = 'light', showTagline = false }) {
  const titleColor = tone === 'dark' ? 'text-white' : 'text-[#09152B]';
  const taglineColor = tone === 'dark' ? 'text-[#A9B8D4]' : 'text-[#51607A]';

  return (
    <span className="inline-flex items-center gap-2.5 select-none">
      <svg
        width="34"
        height="34"
        viewBox="0 0 64 64"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="shrink-0"
      >
        <rect width="64" height="64" rx="16" fill={tone === 'dark' ? '#101F3D' : '#09152B'} />
        <rect
          x="1.5"
          y="1.5"
          width="61"
          height="61"
          rx="14.5"
          stroke={tone === 'dark' ? 'rgba(255,255,255,0.14)' : 'rgba(255,255,255,0.08)'}
          strokeWidth="1.5"
        />
        <path
          d="M19 18V45H35"
          stroke="#FFFFFF"
          strokeWidth="5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle cx="43.5" cy="22.5" r="5.5" fill="#32D6C0" />
        <path
          d="M36 45H47"
          stroke="#4969FF"
          strokeWidth="5"
          strokeLinecap="round"
        />
      </svg>
      <span className="flex flex-col leading-none">
        <span className={`font-display text-lg font-semibold tracking-tight ${titleColor}`}>
          Learnora
        </span>
        {showTagline && (
          <span className={`mt-0.5 text-[11px] font-medium ${taglineColor}`}>
            Discover Skills. Enroll. Grow.
          </span>
        )}
      </span>
    </span>
  );
}
