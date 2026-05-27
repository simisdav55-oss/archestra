"use client";

import { cn } from "@/lib/utils";
import type { HTMLAttributes } from "react";

export type GreenFlameEffectProps = HTMLAttributes<HTMLDivElement> & {
  particleCount?: number;
};

export const GreenFlameEffect = ({
  className,
  particleCount = 12,
  ...props
}: GreenFlameEffectProps) => {
  const particles = Array.from({ length: particleCount }, (_, i) => ({
    id: i,
    left: `${(i / particleCount) * 100}%`,
    delay: `${i * 0.15}s`,
    size: 4 + (i % 4) * 2,
  }));

  return (
    <div
      className={cn(
        "relative flex items-center justify-center overflow-hidden",
        className,
      )}
      aria-hidden="true"
      {...props}
    >
      <style>{`
        @keyframes green-flame-rise {
          0% { transform: translateY(100%) scale(0.5); opacity: 1; }
          50% { transform: translateY(-50%) scale(1.2); opacity: 0.9; }
          100% { transform: translateY(-200%) scale(0.3); opacity: 0; }
        }
        @keyframes green-flicker {
          0%, 100% { opacity: 0.6; }
          50% { opacity: 1; }
        }
        .green-flame-bg {
          animation: green-flicker 0.3s ease-in-out infinite;
        }
      `}</style>
      {/* Central flame */}
      <div
        className="green-flame-bg absolute h-12 w-8 rounded-full opacity-60"
        style={{
          background:
            "radial-gradient(ellipse at center, #00FF00 0%, #008000 50%, #004400 100%)",
          filter: "blur(4px)",
        }}
      />
      {/* Particles */}
      {particles.map((p) => (
        <div
          key={p.id}
          className="absolute rounded-full"
          style={{
            left: p.left,
            bottom: 0,
            width: p.size,
            height: p.size,
            background: `radial-gradient(circle, #7CFC00, #00AA00)`,
            boxShadow: `0 0 ${p.size}px #00FF00`,
            animation: `green-flame-rise ${1.5 + (p.id % 3) * 0.3}s ease-out infinite`,
            animationDelay: p.delay,
          }}
        />
      ))}
    </div>
  );
};