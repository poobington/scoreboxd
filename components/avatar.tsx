import type { ReactNode } from "react";
import { AVATARS, type AvatarId } from "@/lib/avatars";

const GREEN = "#42B883";
const GOLD = "#E8B84A";
const BLUE = "#6AA8F0";
const RED = "#F07A6A";

// Each drawing sits on a 64x64 canvas. Record<AvatarId, ...> makes TypeScript
// complain if an avatar is added to lib/avatars.ts without a drawing.
const ART: Record<AvatarId, { color: string; art: ReactNode }> = {
  basketball: {
    color: GOLD,
    art: (
      <>
        <circle cx="32" cy="32" r="14" />
        <path d="M32 18v28M18 32h28M22 22q8 10 0 20M42 22q-8 10 0 20" />
      </>
    ),
  },
  football: {
    color: RED,
    art: (
      <>
        <ellipse cx="32" cy="32" rx="16" ry="10" transform="rotate(-35 32 32)" />
        <path d="M27 37l10-10M28 30l6 6M31 27l6 6" />
      </>
    ),
  },
  soccer: {
    color: GREEN,
    art: (
      <>
        <circle cx="32" cy="32" r="14" />
        <polygon
          points="32,25 38.7,29.8 36.1,37.7 27.9,37.7 25.3,29.8"
          fill="currentColor"
        />
        <path d="M32 25v-7M38.7 29.8l6.5-2.2M36.1 37.7l4 5.5M27.9 37.7l-4 5.5M25.3 29.8l-6.5-2.2" />
      </>
    ),
  },
  baseball: {
    color: RED,
    art: (
      <>
        <circle cx="32" cy="32" r="14" />
        <path d="M24 21q6 11 0 22M40 21q-6 11 0 22" strokeDasharray="3 2" />
      </>
    ),
  },
  hockey: {
    color: BLUE,
    art: (
      <>
        <path d="M28 14l9 26q1 3 4 3h6" />
        <ellipse cx="22" cy="44" rx="6" ry="3" fill="currentColor" />
      </>
    ),
  },
  tennis: {
    color: GREEN,
    art: (
      <>
        <ellipse cx="37" cy="26" rx="8" ry="11" transform="rotate(40 37 26)" />
        <path d="M31 34l-11 12" />
        <circle cx="21" cy="21" r="3" fill="currentColor" />
      </>
    ),
  },
  trophy: {
    color: GOLD,
    art: (
      <path d="M24 18h16v10q0 10-8 10t-8-10zM24 21h-5q0 8 6 9M40 21h5q0 8-6 9M32 38v6M25 46h14" />
    ),
  },
  whistle: {
    color: BLUE,
    art: (
      <>
        <circle cx="26" cy="36" r="9" />
        <path d="M26 27h20v7h-12" />
        <circle cx="26" cy="36" r="2" fill="currentColor" />
      </>
    ),
  },
  star: {
    color: GOLD,
    art: (
      <polygon points="32,18 35.8,27.7 46.3,28.4 38.2,35 40.8,45.1 32,39.5 23.2,45.1 25.8,35 17.7,28.4 28.2,27.7" />
    ),
  },
  bolt: {
    color: BLUE,
    art: <polygon points="35,14 21,35 31,35 28,50 43,28 33,28" fill="currentColor" />,
  },
  flame: {
    color: RED,
    art: (
      <path d="M32 14c4 8 12 12 12 22a12 12 0 0 1-24 0c0-7 5-10 7-16 2 6 4 8 5 10z" />
    ),
  },
  crown: {
    color: GREEN,
    art: <path d="M18 42l2-20 7 9 5-13 5 13 7-9 2 20zM19 47h26" />,
  },
};

// Decorative by default; pass a label when the avatar is the only thing
// telling the user who this is.
export function Avatar({
  id,
  size = 48,
  label,
}: {
  id: AvatarId;
  size?: number;
  label?: boolean;
}) {
  const { color, art } = ART[id];
  return (
    <svg
      viewBox="0 0 64 64"
      width={size}
      height={size}
      role={label ? "img" : undefined}
      aria-label={label ? AVATARS[id] : undefined}
      aria-hidden={label ? undefined : true}
      style={{ color, flexShrink: 0 }}
    >
      <circle cx="32" cy="32" r="32" fill="#202522" />
      <g
        fill="none"
        stroke="currentColor"
        strokeWidth="3"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        {art}
      </g>
    </svg>
  );
}
