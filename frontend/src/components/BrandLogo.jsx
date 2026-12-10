import React from 'react';
import useTheme from '../hooks/useTheme';

const PALETTES = {
  light: {
    bg: '#fff1f2',
    border: '#fecdd3',
    letter: '#0f172a',
    check: '#e11d48'
  },
  dark: {
    bg: '#1f1218',
    border: '#4c1d2b',
    letter: '#f8fafc',
    check: '#fb7185'
  }
};

const BrandLogo = ({ size = 64, style = {}, className = '' }) => {
  const { isDark } = useTheme();
  const palette = isDark ? PALETTES.dark : PALETTES.light;

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label="Project Review Portal Logo"
      className={className}
      style={{
        display: 'block',
        borderRadius: size >= 48 ? '1rem' : '0.5rem',
        boxShadow: 'var(--shadow-md)',
        flexShrink: 0,
        ...style
      }}
    >
      <rect
        x="3"
        y="3"
        width="58"
        height="58"
        rx="16"
        fill={palette.bg}
        stroke={palette.border}
        strokeWidth="2"
      />
      <path
        d="M22 18H36.5C42.3 18 46.5 21.8 46.5 27.2C46.5 32.6 42.3 36.4 36.5 36.4H28V46H22V18Z"
        fill={palette.letter}
      />
      <path
        d="M28 23.4V31H35.6C38.4 31 40.2 29.4 40.2 27.2C40.2 25 38.4 23.4 35.6 23.4H28Z"
        fill={palette.bg}
      />
      <path
        d="M31 42.5L36 47.5L47 36"
        stroke={palette.check}
        strokeWidth="4.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
};

export default BrandLogo;
