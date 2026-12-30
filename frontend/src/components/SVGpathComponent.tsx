"use client";
import React, {
  forwardRef,
  useCallback,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
} from "react";
import gsap from "gsap";
import { useTheme } from "next-themes";
import Dots from "@/components/Dots";

export type SVGPathHandle = {
  moveToIndex: (index: number) => void;
};

type SVGpathComponentProps = {
  setIsAnimating: React.Dispatch<React.SetStateAction<boolean>>;
  initialIndex: number;
  totalItems?: number;
  onSelectDot?: (index: number) => void;
};

const SVGpathComponent = forwardRef<SVGPathHandle, SVGpathComponentProps>(
  ({ setIsAnimating, initialIndex, totalItems = 5, onSelectDot }, ref) => {
    const { resolvedTheme } = useTheme();
    const isDark = resolvedTheme === "dark";
    const count = Math.max(2, totalItems);

    const [dotPositions, setDotPositions] = useState<
      { x: number; y: number }[]
    >([]);
    const [currentIndex, setCurrentIndex] = useState(initialIndex);

    const pathRef = useRef<SVGPathElement>(null);
    const selectedCircleRef = useRef<SVGCircleElement>(null);
    const pulseCircleRef = useRef<SVGCircleElement>(null);
    const tweenRef = useRef<gsap.core.Tween | null>(null);

    // Normalized arc-length progress in [0, 1].
    // Because the path is rotated 270deg, progress=1 is top (index 0) and progress=0 is bottom (index count-1).
    const indexToProgress = useCallback(
      (idx: number) => {
        const clamped = Math.max(0, Math.min(count - 1, idx));
        return 1 - clamped / Math.max(1, count - 1);
      },
      [count]
    );

    const progressRef = useRef<{ value: number }>({
      value: indexToProgress(initialIndex),
    });

    const buildPathD = useCallback(() => {
      const maxPathLength = 400;
      const minPathLength = 220;
      const ratio = Math.min(1, Math.max(0, (count - 2) / 3));
      const pathLength = minPathLength + ratio * (maxPathLength - minPathLength);
      const curveDepth = 85;

      const startX = (500 - pathLength) / 2;
      const startY = 250;
      const endX = startX + pathLength;
      const endY = 250;
      const controlX = (startX + endX) / 2;
      const controlY = startY - curveDepth;

      return `M ${startX} ${startY} Q ${controlX} ${controlY}, ${endX} ${endY}`;
    }, [count]);

    const placeCircleAtProgress = useCallback((progress: number) => {
      const pathEl = pathRef.current;
      if (!pathEl) return;
      const totalLen = pathEl.getTotalLength();
      if (!totalLen) return;

      const clamped = Math.max(0, Math.min(1, progress));
      const pt = pathEl.getPointAtLength(clamped * totalLen);

      if (selectedCircleRef.current) {
        selectedCircleRef.current.setAttribute("cx", String(pt.x));
        selectedCircleRef.current.setAttribute("cy", String(pt.y));
      }
      if (pulseCircleRef.current) {
        pulseCircleRef.current.setAttribute("cx", String(pt.x));
        pulseCircleRef.current.setAttribute("cy", String(pt.y));
      }
    }, []);

    const syncGeometry = useCallback(
      (snapIndex: number) => {
        const pathEl = pathRef.current;
        if (!pathEl) return;

        pathEl.setAttribute("d", buildPathD());
        const totalLen = pathEl.getTotalLength();
        if (!totalLen) return;

        const nextPositions = Array.from({ length: count }, (_, idx) => {
          const p = indexToProgress(idx);
          const pt = pathEl.getPointAtLength(p * totalLen);
          return { x: pt.x, y: pt.y };
        });

        setDotPositions(nextPositions);
        const targetProgress = indexToProgress(snapIndex);
        progressRef.current.value = targetProgress;
        placeCircleAtProgress(targetProgress);
      },
      [buildPathD, count, indexToProgress, placeCircleAtProgress]
    );

    const moveToIndex = useCallback(
      (index: number) => {
        if (index < 0 || index >= count || index === currentIndex) return;

        const targetProgress = indexToProgress(index);
        setCurrentIndex(index);
        setIsAnimating(true);

        tweenRef.current?.kill();
        tweenRef.current = gsap.to(progressRef.current, {
          value: targetProgress,
          duration: 0.68,
          ease: "power2.inOut",
          onUpdate: () => {
            placeCircleAtProgress(progressRef.current.value);
          },
          onComplete: () => {
            placeCircleAtProgress(targetProgress);
            setIsAnimating(false);
          },
        });
      },
      [count, currentIndex, indexToProgress, placeCircleAtProgress, setIsAnimating]
    );

    useImperativeHandle(
      ref,
      () => ({
        moveToIndex,
      }),
      [moveToIndex]
    );

    useEffect(() => {
      syncGeometry(currentIndex);
      return () => {
        tweenRef.current?.kill();
      };
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [count]);

    return (
      <div className="w-full h-full flex items-center justify-center relative select-none">
        <div className="w-full max-w-[460px] aspect-square flex items-center justify-center">
          <svg
            viewBox="0 0 500 500"
            className="w-full h-full overflow-visible"
            aria-hidden="true"
          >
            <defs>
              <filter id="glow" x="-50%" y="-50%" width="200%" height="200%">
                <feGaussianBlur stdDeviation="4" result="coloredBlur" />
                <feMerge>
                  <feMergeNode in="coloredBlur" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
              <linearGradient id="arcGradient" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop
                  offset="0%"
                  stopColor={isDark ? "#ffffff" : "#111111"}
                  stopOpacity="0.15"
                />
                <stop offset="50%" stopColor="#24f89c" stopOpacity="0.95" />
                <stop
                  offset="100%"
                  stopColor={isDark ? "#ffffff" : "#111111"}
                  stopOpacity="0.15"
                />
              </linearGradient>
            </defs>

            <g transform="rotate(270, 250, 250)">
              {/* Subtle dashed background guide arc */}
              <path
                d={buildPathD()}
                stroke={isDark ? "rgba(255,255,255,0.12)" : "rgba(0,0,0,0.1)"}
                strokeWidth="8"
                strokeLinecap="round"
                fill="none"
              />
              {/* Main glowing curved track */}
              <path
                ref={pathRef}
                stroke="url(#arcGradient)"
                strokeWidth="3"
                strokeLinecap="round"
                fill="none"
                filter="url(#glow)"
              />

              <Dots
                count={count}
                positions={dotPositions}
                activeIndex={currentIndex}
                onSelect={onSelectDot}
              />

              {/* Outer glowing halo ring locked strictly onto the curve */}
              <circle
                ref={pulseCircleRef}
                r="14"
                fill="rgba(36, 248, 156, 0.22)"
                stroke="#24f89c"
                strokeWidth="1.5"
                style={{ pointerEvents: "none" }}
              />
              {/* Active indicator orb locked strictly onto the curve */}
              <circle
                filter="url(#glow)"
                ref={selectedCircleRef}
                r="7.5"
                fill="#24f89c"
                stroke={isDark ? "#000000" : "#ffffff"}
                strokeWidth="2"
                style={{ pointerEvents: "none" }}
              />
            </g>
          </svg>
        </div>
      </div>
    );
  }
);

SVGpathComponent.displayName = "SVGpathComponent";

export default SVGpathComponent;
