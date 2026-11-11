import React from 'react';

interface Props {
  size?: 'sm' | 'md' | 'lg' | 'xl';
  variant?: 'full' | 'icon';
}

const sizes = {
  sm: { width: 140, height: 36 },
  md: { width: 200, height: 52 },
  lg: { width: 280, height: 72 },
  xl: { width: 360, height: 92 },
};

export function BrandLogo({ size = 'md', variant = 'full' }: Props) {
  if (variant === 'icon') {
    return (
      <svg width="40" height="40" viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg">
        <circle cx="20" cy="20" r="20" fill="#0ea5e9" />
        <circle cx="20" cy="22" r="10" fill="white" />
        <circle cx="16.5" cy="20" r="1.5" fill="#1e293b" />
        <circle cx="23.5" cy="20" r="1.5" fill="#1e293b" />
        <path d="M16 24 Q20 27.5 24 24" stroke="#1e293b" strokeWidth="1.5" strokeLinecap="round" fill="none" />
        {/* speech bubble dot */}
        <circle cx="26" cy="10" r="4" fill="#0ea5e9" />
        <path d="M23 13 Q24 15 21 15" fill="#0ea5e9" />
      </svg>
    );
  }

  const { width, height } = sizes[size];

  return (
    <svg
      width={width}
      height={height}
      viewBox="0 0 360 92"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      style={{ display: 'block' }}
    >
      {/* Speech bubble above the smiley O */}
      <ellipse cx="168" cy="6" rx="9" ry="7" fill="#0ea5e9" />
      <polygon points="163,11 168,18 173,11" fill="#0ea5e9" />

      {/* "ser" — small, left-aligned, dark */}
      <text
        x="0"
        y="54"
        fontFamily="'Arial', 'Helvetica', sans-serif"
        fontWeight="400"
        fontSize="18"
        fill="#1e293b"
        letterSpacing="2"
      >
        ser
      </text>

      {/* "AD" */}
      <text
        x="36"
        y="58"
        fontFamily="'Arial Black', 'Arial', sans-serif"
        fontWeight="900"
        fontSize="44"
        fill="#1e293b"
      >
        AD
      </text>

      {/* Smiley face as the "O" */}
      <circle cx="168" cy="36" r="22" fill="#1e293b" />
      <circle cx="168" cy="36" r="19" fill="white" />
      <circle cx="161" cy="32" r="2.8" fill="#1e293b" />
      <circle cx="175" cy="32" r="2.8" fill="#1e293b" />
      <path
        d="M159 41 Q168 49 177 41"
        stroke="#1e293b"
        strokeWidth="2.5"
        strokeLinecap="round"
        fill="none"
      />

      {/* "LESCENTE" after smiley */}
      <text
        x="192"
        y="58"
        fontFamily="'Arial Black', 'Arial', sans-serif"
        fontWeight="900"
        fontSize="44"
        fill="#1e293b"
      >
        LESCENTE
      </text>

      {/* "EDUCAÇÃO" in sky blue */}
      <text
        x="36"
        y="82"
        fontFamily="'Arial', 'Helvetica', sans-serif"
        fontWeight="700"
        fontSize="20"
        fill="#0ea5e9"
        letterSpacing="4"
      >
        EDUCAÇÃO
      </text>
    </svg>
  );
}
