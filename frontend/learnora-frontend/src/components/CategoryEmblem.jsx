import { getCategoryStyle } from '../utils/formatters';

export function CategoryEmblem({ category, size = 40 }) {
  const { motif } = getCategoryStyle(category);

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 40 40"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className="shrink-0"
    >
      <rect width="40" height="40" rx="12" fill="#F5F7FC" />
      <rect
        x="0.5"
        y="0.5"
        width="39"
        height="39"
        rx="11.5"
        stroke="#E2E8F0"
      />
      {motif === 'layers' && (
        <>
          <rect x="10" y="11" width="20" height="6" rx="2" fill="#4969FF" />
          <rect x="10" y="20" width="14" height="4" rx="2" fill="#09152B" />
          <rect x="10" y="27" width="20" height="3" rx="1.5" fill="#32D6C0" />
        </>
      )}
      {motif === 'stack' && (
        <>
          <ellipse cx="20" cy="13.5" rx="9" ry="3.5" stroke="#09152B" strokeWidth="2" />
          <path d="M11 13.5V20C11 21.933 15.0294 23.5 20 23.5C24.9706 23.5 29 21.933 29 20V13.5" stroke="#09152B" strokeWidth="2" />
          <path d="M11 20V26.5C11 28.433 15.0294 30 20 30C24.9706 30 29 28.433 29 26.5V20" stroke="#4969FF" strokeWidth="2" />
          <circle cx="29" cy="12" r="3" fill="#32D6C0" />
        </>
      )}
      {motif === 'shield' && (
        <>
          <path
            d="M20 9L29 12.6V19.6C29 24.8 25.1 29.4 20 31C14.9 29.4 11 24.8 11 19.6V12.6L20 9Z"
            stroke="#09152B"
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <path
            d="M16.5 20L19 22.5L24 17"
            stroke="#32D6C0"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </>
      )}
      {motif === 'nodes' && (
        <>
          <circle cx="13" cy="14" r="3" fill="#4969FF" />
          <circle cx="27" cy="14" r="3" fill="#32D6C0" />
          <circle cx="20" cy="27" r="3.5" fill="#09152B" />
          <path
            d="M15.5 15.8L18.5 24M24.5 15.8L21.5 24M16 14H24"
            stroke="#09152B"
            strokeWidth="1.8"
            strokeLinecap="round"
          />
        </>
      )}
    </svg>
  );
}
