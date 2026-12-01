import React from 'react';
import { useTheme } from '../context/ThemeContext';

export interface CuraLinkLogoProps extends React.SVGProps<SVGSVGElement> {
  variant?: 'full' | 'icon';
  mode?: 'auto' | 'light' | 'dark';
  size?: 'sm' | 'md' | 'lg' | number;
}

export const CuraLinkLogo: React.FC<CuraLinkLogoProps> = ({
  variant = 'full',
  mode = 'auto',
  size = 'md',
  className = '',
  ...props
}) => {
  // Height mapping
  const height =
    typeof size === 'number'
      ? size
      : size === 'sm'
      ? 24
      : size === 'lg'
      ? 48
      : 32;

  // Aspect ratio for full logo is 249:64 (~3.89)
  const width = variant === 'icon' ? height : Math.round(height * (249 / 64));

  // Connect directly to ThemeContext so day/night mode toggle updates instantly
  let isDark = false;
  try {
    const { resolvedTheme } = useTheme();
    isDark = mode === 'dark' ? true : mode === 'light' ? false : resolvedTheme === 'dark';
  } catch {
    // If rendered outside ThemeProvider (e.g. tests or pre-mount)
    if (mode === 'dark') {
      isDark = true;
    } else if (mode === 'light') {
      isDark = false;
    } else if (typeof document !== 'undefined') {
      isDark = document.documentElement.classList.contains('dark');
    }
  }

  // Exact high-contrast theme values
  // In Day Mode: Arc is Deep Teal (#0F766E), Dot is Warm Amber (#B45309), Text is Charcoal (#1C1917)
  // In Night Mode: Arc is Glowing Teal (#2DD4BF), Dot is Warm Gold (#FBBF24), Text is White (#F5F5F4)
  const arcColor = isDark ? '#2DD4BF' : '#0F766E';
  const dotColor = isDark ? '#FBBF24' : '#B45309';
  const textColor = isDark ? '#F5F5F4' : '#1C1917';

  if (variant === 'icon') {
    return (
      <svg
        viewBox="0 0 64 64"
        width={width}
        height={height}
        role="img"
        aria-label="CuraLink Icon"
        className={`inline-block shrink-0 transition-colors ${className}`}
        {...props}
      >
        <g transform="translate(-2, 0)">
          <path
            d="M38.70 17.03A19 19 0 1 0 38.70 46.97"
            fill="none"
            stroke={arcColor}
            strokeWidth="9"
            strokeLinecap="round"
            style={{ stroke: arcColor }}
          />
          <circle
            cx="48"
            cy="32"
            r="7.5"
            fill={dotColor}
            style={{ fill: dotColor }}
          />
        </g>
      </svg>
    );
  }

  return (
    <svg
      viewBox="0 0 249 64"
      width={width}
      height={height}
      role="img"
      aria-label="CuraLink Logo"
      className={`inline-block shrink-0 transition-colors ${className}`}
      {...props}
    >
      <title>CuraLink</title>
      {/* Icon Mark: Care Arc + Amber Link Dot */}
      <g transform="translate(0, 0)">
        <path
          d="M40.70 17.03A19 19 0 1 0 40.70 46.97"
          fill="none"
          stroke={arcColor}
          strokeWidth="9.5"
          strokeLinecap="round"
          style={{ stroke: arcColor }}
        />
        <circle
          cx="50"
          cy="32"
          r="8"
          fill={dotColor}
          style={{ fill: dotColor }}
        />
      </g>

      {/* Wordmark: "CuraLink" - 100% Guaranteed High Contrast (#1C1917 in Day mode, #F5F5F4 in Night mode) */}
      <path
        fill={textColor}
        style={{ fill: textColor }}
        d="M92.96 44.98Q89.8 44.98 87.1 43.82Q84.4 42.66 82.42 40.6Q80.44 38.54 79.32 35.74Q78.2 32.94 78.2 29.58Q78.2 26.26 79.3 23.44Q80.4 20.62 82.4 18.56Q84.4 16.5 87.08 15.36Q89.76 14.22 92.96 14.22Q96.12 14.22 98.62 15.3Q101.12 16.38 102.84 18.12Q104.56 19.86 105.32 21.9L101.08 23.9Q100.12 21.5 98.02 20Q95.92 18.5 92.96 18.5Q90 18.5 87.72 19.9Q85.44 21.3 84.18 23.78Q82.92 26.26 82.92 29.58Q82.92 32.9 84.18 35.4Q85.44 37.9 87.72 39.28Q90 40.66 92.96 40.66Q95.92 40.66 98.02 39.18Q100.12 37.7 101.08 35.3L105.32 37.3Q104.56 39.3 102.84 41.06Q101.12 42.82 98.62 43.9Q96.12 44.98 92.96 44.98Z M117.44 44.98Q115 44.98 113.16 43.88Q111.32 42.78 110.3 40.8Q109.28 38.82 109.28 36.22V22.86H113.8V35.82Q113.8 37.3 114.4 38.42Q115 39.54 116.08 40.16Q117.16 40.78 118.56 40.78Q120 40.78 121.08 40.14Q122.16 39.5 122.78 38.34Q123.4 37.18 123.4 35.62V22.86H127.88V44.5H123.6V40.26L124.08 40.82Q123.32 42.82 121.56 43.9Q119.8 44.98 117.44 44.98Z M133.16 44.5V22.86H137.48V27.22L137.08 26.58Q137.8 24.46 139.4 23.52Q141 22.58 143.24 22.58H144.56V26.7H142.68Q140.44 26.7 139.06 28.08Q137.68 29.46 137.68 32.02V44.5Z M154.12 44.98Q151.92 44.98 150.26 44.2Q148.6 43.42 147.68 42.04Q146.76 40.66 146.76 38.78Q146.76 37.02 147.54 35.62Q148.32 34.22 149.96 33.26Q151.6 32.3 154.08 31.9L161.6 30.66V34.22L154.96 35.38Q153.16 35.7 152.32 36.52Q151.48 37.34 151.48 38.62Q151.48 39.86 152.42 40.64Q153.36 41.42 154.84 41.42Q156.68 41.42 158.06 40.62Q159.44 39.82 160.2 38.48Q160.96 37.14 160.96 35.5V29.94Q160.96 28.34 159.78 27.32Q158.6 26.3 156.64 26.3Q154.84 26.3 153.5 27.24Q152.16 28.18 151.52 29.66L147.76 27.78Q148.36 26.18 149.72 24.96Q151.08 23.74 152.9 23.06Q154.72 22.38 156.76 22.38Q159.32 22.38 161.3 23.34Q163.28 24.3 164.38 26Q165.48 27.7 165.48 29.94V44.5H161.16V40.58L162.08 40.7Q161.32 42.02 160.14 42.98Q158.96 43.94 157.46 44.46Q155.96 44.98 154.12 44.98Z M171.5 44.5V14.7H176.94V39.7H189.7V44.5Z M192.78 44.5V22.74H198.02V44.5ZM192.78 20.3V14.7H198.02V20.3Z M202.86 44.5V22.74H207.78V27.02L207.38 26.26Q208.14 24.3 209.88 23.28Q211.62 22.26 213.94 22.26Q216.34 22.26 218.2 23.3Q220.06 24.34 221.1 26.2Q222.14 28.06 222.14 30.5V44.5H216.9V31.74Q216.9 30.3 216.34 29.26Q215.78 28.22 214.8 27.64Q213.82 27.06 212.5 27.06Q211.22 27.06 210.22 27.64Q209.22 28.22 208.66 29.26Q208.1 30.3 208.1 31.74V44.5Z M226.58 44.5V14.22H231.82V34.06L229.82 33.46L240.06 22.74H246.58L238.54 31.5L246.74 44.5H240.74L233.62 33.22L236.74 32.58L230.18 39.62L231.82 36.42V44.5Z"
      />
    </svg>
  );
};
