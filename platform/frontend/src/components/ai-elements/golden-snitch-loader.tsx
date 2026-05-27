"use client";

import { cn } from "@/lib/utils";
import type { HTMLAttributes } from "react";

export type GoldenSnitchLoaderProps = HTMLAttributes<HTMLDivElement> & {
  size?: number;
};

export const GoldenSnitchLoader = ({
  className,
  size = 48,
  ...props
}: GoldenSnitchLoaderProps) => (
  <div
    className={cn(
      "inline-flex animate-bob items-center justify-center",
      className,
    )}
    role="status"
    aria-label="Loading"
    {...props}
  >
    <svg
      height={size}
      viewBox="0 0 64 64"
      width={size}
      className="golden-snitch"
    >
      <title>Golden Snitch</title>
      <defs>
        <radialGradient id="snitch-glow" cx="50%" cy="40%" r="50%">
          <stop offset="0%" stopColor="#FFD700" stopOpacity="0.8" />
          <stop offset="100%" stopColor="#FFA500" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="snitch-body" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#FFD700" />
          <stop offset="50%" stopColor="#FFC107" />
          <stop offset="100%" stopColor="#FF8F00" />
        </linearGradient>
        <linearGradient id="snitch-wing" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#FFD700" stopOpacity="0.9" />
          <stop offset="100%" stopColor="#FFB300" stopOpacity="0.4" />
        </linearGradient>
      </defs>
      {/* Glow */}
      <circle cx="32" cy="28" fill="url(#snitch-glow)" r="22">
        <animateTransform
          attributeName="transform"
          dur="1.5s"
          repeatCount="indefinite"
          type="scale"
          values="0.9;1.1;0.9"
        />
      </circle>
      {/* Left wing */}
      <path
        d="M32 28 Q18 10 8 14 Q14 18 32 28"
        fill="url(#snitch-wing)"
        stroke="#D4A017"
        strokeWidth="0.5"
      >
        <animateTransform
          attributeName="transform"
          dur="0.8s"
          repeatCount="indefinite"
          type="rotate"
          values="-5 32 28;5 32 28;-5 32 28"
        />
      </path>
      {/* Right wing */}
      <path
        d="M32 28 Q46 10 56 14 Q50 18 32 28"
        fill="url(#snitch-wing)"
        stroke="#D4A017"
        strokeWidth="0.5"
      >
        <animateTransform
          attributeName="transform"
          dur="0.8s"
          repeatCount="indefinite"
          type="rotate"
          values="5 32 28;-5 32 28;5 32 28"
        />
      </path>
      {/* Body (nut) */}
      <ellipse cx="32" cy="28" fill="url(#snitch-body)" rx="6" ry="8" stroke="#B8860B" strokeWidth="0.8" />
      {/* Seam */}
      <line x1="32" y1="20" x2="32" y2="36" stroke="#B8860B" strokeWidth="0.6" opacity="0.6" />
      {/* Sparkle trail */}
      <g>
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <circle
            key={i}
            cx={32 + 12 * Math.cos((i * Math.PI * 2) / 6)}
            cy={28 + 12 * Math.sin((i * Math.PI * 2) / 6)}
            fill="#FFD700"
            opacity="0.6"
            r={1.5 + (i % 2)}
          >
            <animate
              attributeName="opacity"
              dur="1s"
              repeatCount="indefinite"
              values="0.2;0.8;0.2"
              begin={`${i * 0.15}s`}
            />
            <animate
              attributeName="r"
              dur="1s"
              repeatCount="indefinite"
              values="1;2;1"
              begin={`${i * 0.15}s`}
            />
          </circle>
        ))}
      </g>
    </svg>
  </div>
);
