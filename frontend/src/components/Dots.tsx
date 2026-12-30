"use client";
import { useTheme } from "next-themes";

export default function Dots({
  count,
  positions,
  activeIndex,
  onSelect,
}: {
  count: number;
  positions: { x: number; y: number }[];
  activeIndex?: number;
  onSelect?: (index: number) => void;
}) {
  const { resolvedTheme } = useTheme();
  const isDark = resolvedTheme === "dark";

  if (positions.length === 0) return null;

  return (
    <g>
      {Array.from({ length: Math.min(count, positions.length) }).map(
        (_, index) => {
          const isActive = activeIndex === index;
          const pos = positions[index];
          return (
            <g
              key={index}
              onClick={() => onSelect?.(index)}
              style={{ cursor: onSelect ? "pointer" : "default" }}
            >
              {/* Larger invisible hit target for easy clicking */}
              <circle cx={pos.x} cy={pos.y} r={16} fill="transparent" />
              <circle
                r={isActive ? 7 : 5.5}
                fill={
                  isActive
                    ? "#24f89c"
                    : isDark
                    ? "#161616"
                    : "#ffffff"
                }
                stroke={
                  isActive
                    ? "#24f89c"
                    : isDark
                    ? "rgba(255,255,255,0.45)"
                    : "rgba(0,0,0,0.55)"
                }
                strokeWidth={2}
                cx={pos.x}
                cy={pos.y}
              />
            </g>
          );
        }
      )}
    </g>
  );
}
