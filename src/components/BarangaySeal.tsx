import React from 'react';

interface BarangaySealProps {
  className?: string;
  size?: number;
}

export const BarangaySeal: React.FC<BarangaySealProps> = ({ className = '', size = 84 }) => {
  const uid = React.useId().replace(/:/g, '');
  const topArcId = `seal-top-${uid}`;
  const bottomArcId = `seal-bottom-${uid}`;
  const clipId = `seal-clip-${uid}`;

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 200 200"
      className={className}
      role="img"
      aria-label="Official Seal of Barangay Casibarag Norte, Cabagan, Isabela"
    >
      <defs>
        <path id={topArcId} d="M 24,100 A 76,76 0 1,1 176,100" fill="none" />
        <path id={bottomArcId} d="M 22,102 A 78,78 0 0,0 178,102" fill="none" />
        <clipPath id={clipId}>
          <circle cx="100" cy="100" r="62" />
        </clipPath>
        <linearGradient id={`sky-${uid}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#1D6FA5" />
          <stop offset="65%" stopColor="#7DC4E8" />
          <stop offset="100%" stopColor="#FDE68A" />
        </linearGradient>
        <linearGradient id={`gold-${uid}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#F5D55C" />
          <stop offset="50%" stopColor="#E8BD35" />
          <stop offset="100%" stopColor="#B88B14" />
        </linearGradient>
      </defs>

      {/* Outer crisp ring */}
      <circle cx="100" cy="100" r="98" fill="#FFFFFF" stroke="#003D2B" strokeWidth="3.5" />
      <circle cx="100" cy="100" r="93" fill="none" stroke={`url(#gold-${uid})`} strokeWidth="3.5" />
      <circle cx="100" cy="100" r="66" fill="#003D2B" stroke={`url(#gold-${uid})`} strokeWidth="3" />

      {/* Inner landscape crest */}
      <g clipPath={`url(#${clipId})`}>
        {/* Sky */}
        <rect x="36" y="36" width="128" height="128" fill={`url(#sky-${uid})`} />

        {/* Rising Sun */}
        <circle cx="100" cy="90" r="18" fill="#FDE047" />
        <g stroke="#FACC15" strokeWidth="2.5" strokeLinecap="round" opacity="0.85">
          <line x1="100" y1="60" x2="100" y2="68" />
          <line x1="78" y1="68" x2="84" y2="74" />
          <line x1="122" y1="68" x2="116" y2="74" />
          <line x1="68" y1="88" x2="76" y2="88" />
          <line x1="132" y1="88" x2="124" y2="88" />
        </g>

        {/* Sierra Madre Mountains */}
        <path
          d="M34 102 L62 72 L86 92 L106 66 L132 90 L152 74 L170 102 Z"
          fill="#005B3B"
        />
        <path
          d="M34 104 L58 84 L82 98 L108 80 L138 96 L168 86 L170 106 Z"
          fill="#003D2B"
        />

        {/* Rural Chapel Silhouette */}
        <g transform="translate(88, 76)">
          <rect x="2" y="12" width="20" height="18" fill="#FEF9C3" stroke="#78350F" strokeWidth="0.8" />
          <polygon points="0,12 12,3 24,12" fill="#92400E" />
          <rect x="10" y="-1" width="4" height="6" fill="#92400E" />
          <line x1="12" y1="-5" x2="12" y2="1" stroke="#E8BD35" strokeWidth="1.8" />
          <line x1="9" y1="-3" x2="15" y2="-3" stroke="#E8BD35" strokeWidth="1.8" />
          <path d="M9 30 L9 22 A3 3 0 0 1 15 22 L15 30 Z" fill="#78350F" />
        </g>

        {/* Rice Fields */}
        <rect x="34" y="102" width="132" height="62" fill="#4D9E3F" />
        <path d="M36 116 Q100 106 164 118 L164 166 L36 166 Z" fill="#005B3B" />
        <path d="M36 130 Q100 118 164 132 L164 166 L36 166 Z" fill="#15803D" />
        {/* Field furrows / golden harvest rays */}
        <path d="M100 102 L48 164" stroke="#E8BD35" strokeWidth="2.2" opacity="0.7" />
        <path d="M100 102 L78 164" stroke="#E8BD35" strokeWidth="1.8" opacity="0.7" />
        <path d="M100 102 L100 164" stroke="#FDE047" strokeWidth="2.2" opacity="0.75" />
        <path d="M100 102 L122 164" stroke="#E8BD35" strokeWidth="1.8" opacity="0.7" />
        <path d="M100 102 L152 164" stroke="#E8BD35" strokeWidth="2.2" opacity="0.7" />
      </g>

      {/* Subtle gold inner rim highlight */}
      <circle cx="100" cy="100" r="62" fill="none" stroke="#E8BD35" strokeWidth="2" />

      {/* Curved Top Typography */}
      <text
        fill="#003D2B"
        fontSize="12.2"
        fontWeight="800"
        fontFamily="Plus Jakarta Sans, sans-serif"
        letterSpacing="0.8"
      >
        <textPath href={`#${topArcId}`} startOffset="50%" textAnchor="middle">
          BARANGAY CASIBARAG NORTE
        </textPath>
      </text>

      {/* Side decorative stars */}
      <circle cx="23" cy="104" r="3" fill="#E8BD35" />
      <circle cx="177" cy="104" r="3" fill="#E8BD35" />

      {/* Curved Bottom Typography */}
      <text
        fill="#003D2B"
        fontSize="12.2"
        fontWeight="800"
        fontFamily="Plus Jakarta Sans, sans-serif"
        letterSpacing="1.2"
      >
        <textPath href={`#${bottomArcId}`} startOffset="50%" textAnchor="middle">
          CABAGAN, ISABELA
        </textPath>
      </text>
    </svg>
  );
};
