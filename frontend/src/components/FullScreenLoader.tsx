"use client";

import { useLoading } from "@/context/LoadingContext";

export default function FullScreenLoader() {
  const { isVisible, message } = useLoading();

  if (!isVisible) return null;

  return (
    <div className="fixed inset-0 z-[110] bg-black/55 backdrop-blur-xs flex items-center justify-center">
      <div className="px-6 py-5 rounded-2xl border border-primary/40 bg-varWhite shadow-2xl flex flex-col items-center gap-3">
        <div className="relative w-11 h-11 flex items-center justify-center">
          <div className="absolute inset-0 rounded-full border-3 border-primary/25" />
          <div className="absolute inset-0 rounded-full border-3 border-primary border-t-transparent animate-spin" />
          <div className="w-2.5 h-2.5 rounded-full bg-primary animate-pulse" />
        </div>
        <div className="text-sm font-bold text-foreground">
          {message || "Loading..."}
        </div>
      </div>
    </div>
  );
}
