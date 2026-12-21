import React, { useState } from 'react';

interface OfficialAvatarProps {
  photoUrl?: string;
  fullName: string;
  position: string;
  className?: string;
}

export const OfficialAvatar: React.FC<OfficialAvatarProps> = ({
  photoUrl,
  fullName,
  position,
  className = '',
}) => {
  const [imgFailed, setImgFailed] = useState(false);

  if (photoUrl && !imgFailed) {
    return (
      <img
        src={photoUrl}
        alt={`${fullName} — ${position}`}
        referrerPolicy="no-referrer"
        onError={() => setImgFailed(true)}
        className={`object-cover object-top ${className}`}
      />
    );
  }

  const lowerPos = position.toLowerCase();
  const isExecutive = lowerPos.includes('punong');
  const isSecretary = lowerPos.includes('secretary');
  const isSK = lowerPos.includes('sk ');

  // Dignified formal placeholder portrait matching the clean studio look of the reference design
  return (
    <div
      className={`relative flex items-end justify-center overflow-hidden ${
        isExecutive
          ? 'bg-gradient-to-b from-[#DFE4E8] via-[#ECEFF2] to-[#D4DBE0] dark:from-[#1B332A] dark:to-[#0F1E18]'
          : 'bg-gradient-to-b from-[#CCE1F2] via-[#E2EFF8] to-[#CBE0F1] dark:from-[#182F2A] dark:to-[#10201A]'
      } ${className}`}
      role="img"
      aria-label={`Placeholder portrait for ${position}`}
    >
      <svg
        viewBox="0 0 120 140"
        className="h-[92%] w-full max-w-[136px]"
        aria-hidden="true"
      >
        {/* Shoulders / formal coat for Punong Barangay, Barong Tagalog for others */}
        {isExecutive ? (
          <>
            <path
              d="M12 140 C15 102 34 92 60 92 C86 92 105 102 108 140 Z"
              fill="#3A4248"
            />
            <polygon points="46,93 60,126 74,93" fill="#FFFFFF" />
            <polygon points="57,98 63,98 62,126 58,126" fill="#23292E" />
            <path d="M44 94 L56 118 L48 122 L38 96 Z" fill="#2D3439" />
            <path d="M76 94 L64 118 L72 122 L82 96 Z" fill="#2D3439" />
            <rect x="51" y="75" width="18" height="22" rx="7" fill="#7D868D" />
            <ellipse cx="60" cy="52" rx="22" ry="27" fill="#7D868D" />
            <ellipse cx="60" cy="52" rx="22" ry="27" fill="#687279" opacity="0.35" />
          </>
        ) : (
          <>
            <path
              d="M16 140 C18 106 36 96 60 96 C84 96 102 106 104 140 Z"
              fill="#F5F1E6"
              stroke="#D8D0BC"
              strokeWidth="1.5"
            />
            {/* Barong Tagalog collar & embroidery */}
            <path d="M46 96 L60 112 L74 96" fill="none" stroke="#C6BDA7" strokeWidth="2" />
            <rect x="54" y="108" width="12" height="32" rx="2" fill="#ECE5D5" />
            <line
              x1="60"
              y1="112"
              x2="60"
              y2="136"
              stroke="#C9BFA5"
              strokeDasharray="3 3"
              strokeWidth="1.6"
            />
            {/* Hair behind shoulders for Secretary / female silhouette */}
            {isSecretary && (
              <path
                d="M34 52 C34 22 86 22 86 52 L90 104 C82 98 76 94 60 94 C44 94 38 98 30 104 Z"
                fill="#2F3B36"
                opacity="0.88"
              />
            )}
            <rect x="51" y="76" width="18" height="22" rx="7" fill="#9BB0A7" />
            <ellipse cx="60" cy="53" rx="21" ry="26" fill={isSK ? '#8EA69B' : '#859C92'} />
            {!isSecretary && (
              <path
                d="M39 50 C39 24 81 24 81 50 C78 38 71 33 60 33 C49 33 42 38 39 50 Z"
                fill="#303D38"
              />
            )}
            {isSecretary && (
              <path
                d="M40 48 C42 26 78 26 80 48 C74 36 66 33 60 33 C52 33 45 37 40 48 Z"
                fill="#24302B"
              />
            )}
          </>
        )}
      </svg>
    </div>
  );
};
