"use client";

import { useEffect, useId, useState } from "react";

interface Square {
  id: number;
  x: number;
  y: number;
  delay: number;
  duration: number;
}

const CELL = 44;

/**
 * Ambient full-viewport background: a faint grid with a handful of cells
 * randomly fading in and out. Fixed behind all content (z-index -1), masked
 * to fade toward the edges so it reads as texture, not a distraction.
 * Respects prefers-reduced-motion by rendering the grid static.
 */
export function AnimatedGrid() {
  const patternId = useId();
  const [squares, setSquares] = useState<Square[]>([]);
  const [dims, setDims] = useState({ cols: 0, rows: 0 });

  useEffect(() => {
    function computeGrid() {
      const cols = Math.ceil(window.innerWidth / CELL) + 1;
      const rows = Math.ceil(window.innerHeight / CELL) + 1;
      setDims({ cols, rows });

      const count = Math.min(28, Math.floor((cols * rows) / 6));
      const next: Square[] = Array.from({ length: count }, (_, i) => ({
        id: i,
        x: Math.floor(Math.random() * cols),
        y: Math.floor(Math.random() * rows),
        delay: Math.random() * 4,
        duration: 2.5 + Math.random() * 2.5,
      }));
      setSquares(next);
    }

    computeGrid();
    window.addEventListener("resize", computeGrid);
    return () => window.removeEventListener("resize", computeGrid);
  }, []);

  return (
    <svg
      aria-hidden
      className="pointer-events-none fixed inset-0 -z-10 h-full w-full [mask-image:radial-gradient(ellipse_80%_60%_at_50%_0%,black_40%,transparent_100%)]"
    >
      <defs>
        <pattern id={patternId} width={CELL} height={CELL} patternUnits="userSpaceOnUse">
          <path
            d={`M ${CELL} 0 L 0 0 0 ${CELL}`}
            fill="none"
            stroke="var(--grid-line)"
            strokeWidth="1"
          />
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill={`url(#${patternId})`} />

      {dims.cols > 0 &&
        squares.map((sq) => (
          <rect
            key={sq.id}
            x={sq.x * CELL + 1}
            y={sq.y * CELL + 1}
            width={CELL - 1}
            height={CELL - 1}
            fill="var(--grid-fade)"
            className="animate-grid-fade motion-reduce:animate-none motion-reduce:opacity-0"
            style={{
              animationDelay: `${sq.delay}s`,
              animationDuration: `${sq.duration}s`,
            }}
          />
        ))}
    </svg>
  );
}
