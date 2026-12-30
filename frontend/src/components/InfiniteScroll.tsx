"use client";
import { TestimonialType } from "@/types/types";
import { motion } from "framer-motion";
import { Star } from "lucide-react";
import { useEffect, useRef, useState } from "react";

interface Props {
  testimonials: TestimonialType[];
  speed?: number;
  direction?: "left" | "right";
}

export default function InfiniteScrollCards({
  testimonials,
  speed = 65,
  direction = "left",
}: Props) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [containerWidth, setContainerWidth] = useState(0);

  useEffect(() => {
    if (containerRef.current) {
      setContainerWidth(containerRef.current.scrollWidth / 2);
    }
  }, [testimonials]);

  if (!testimonials || testimonials.length === 0) return null;

  const duration = containerWidth > 0 ? containerWidth / speed : 25;

  return (
    <div className="overflow-hidden w-full py-4">
      <motion.div
        ref={containerRef}
        className="flex w-max"
        animate={
          containerWidth > 0
            ? {
                x:
                  direction === "left"
                    ? [0, -containerWidth]
                    : [-containerWidth, 0],
              }
            : undefined
        }
        transition={{
          x: {
            repeat: Infinity,
            repeatType: "loop",
            ease: "linear",
            duration,
          },
        }}
      >
        {[...testimonials, ...testimonials].map((item, idx) => {
          const initials = (item.name || "C")
            .split(" ")
            .map((w) => w[0]?.toUpperCase())
            .slice(0, 2)
            .join("");
          const dateLabel = item.postedAt
            ? new Date(item.postedAt).toLocaleDateString(undefined, {
                year: "numeric",
                month: "short",
                day: "numeric",
              })
            : "Verified Buyer";

          return (
            <div
              key={`${item.id}-${idx}`}
              className="mr-4 w-[280px] sm:w-[340px] shrink-0 p-4 rounded-2xl border border-primary/30 bg-varWhite shadow-sm flex flex-col justify-between gap-3"
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <div className="w-10 h-10 rounded-full bg-primary text-black flex items-center justify-center font-extrabold text-sm shrink-0">
                    {initials}
                  </div>
                  <div className="min-w-0">
                    <div className="text-sm font-bold truncate">
                      {item.name}
                    </div>
                    <div className="text-[11px] text-foreground/55">
                      {dateLabel}
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-0.5 shrink-0">
                  {Array.from({ length: Math.min(5, item.likes || 5) }).map(
                    (_, sIdx) => (
                      <Star
                        key={sIdx}
                        className="w-3.5 h-3.5 text-yellow-400 fill-yellow-400"
                      />
                    )
                  )}
                </div>
              </div>
              <p className="text-xs sm:text-sm text-foreground/80 leading-relaxed line-clamp-3">
                &ldquo;{item.text}&rdquo;
              </p>
            </div>
          );
        })}
      </motion.div>
    </div>
  );
}
