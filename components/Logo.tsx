import { useId } from 'react';

// Rail Safety Watch logo mark: a safety shield with a railway track running
// into the distance. Two flat colours, no gradients, legible down to 16px.
// Geometry lives on a 64x64 grid; keep public/icon.svg and public/brand/*.svg
// in sync if it changes.

export const SHIELD_PATH =
  'M32 3 53 10.2v19.6c0 13.9-8.6 25.1-21 31.2C19.6 54.9 11 43.7 11 29.8V10.2z';
export const RAILS_PATH =
  'M13.4 64L18.6 64L29.19 15L28.1 15ZM45.4 64L50.6 64L35.9 15L34.81 15Z';
export const SLEEPERS_PATH =
  'M17.85 43.34H46.15V46.66H17.85ZM22.33 30.25H41.67V32.53H22.33ZM24.65 23.46H39.35V25.19H24.65ZM26.08 19.3H37.92V20.7H26.08Z';

export function LogoMark({
  size = 32,
  shield = '#FFFFFF',
  track = '#1A2B4A',
  className,
  title,
}: {
  size?: number;
  shield?: string;
  track?: string;
  className?: string;
  /** Accessible name; omit when the mark sits next to the visible name. */
  title?: string;
}) {
  const clipId = `rsw-shield-${useId().replace(/:/g, '')}`;
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      className={className}
      role={title ? 'img' : undefined}
      aria-hidden={title ? undefined : true}
      aria-label={title}
      focusable="false"
    >
      <clipPath id={clipId}>
        <path d={SHIELD_PATH} />
      </clipPath>
      <path d={SHIELD_PATH} fill={shield} />
      <g clipPath={`url(#${clipId})`} fill={track}>
        <path d={RAILS_PATH} />
        <path d={SLEEPERS_PATH} />
      </g>
    </svg>
  );
}
