import React from "react";
import { Skeleton } from "@/components/ui/skeleton";

export const SkeletonProducts = () => {
  return (
    <div className="grid lg:grid-cols-4 md:grid-cols-3 grid-cols-2 lg:gap-8 md:gap-6 gap-3">
      {Array.from({ length: 8 }).map((_, index) => (
        <div
          key={index}
          className="rounded-xl border border-primary/25 bg-varWhite p-3 flex flex-col gap-3"
        >
          <Skeleton className="w-full aspect-square rounded-lg bg-foreground/10" />
          <Skeleton className="h-5 w-3/4 mx-auto bg-foreground/10" />
          <Skeleton className="h-6 w-1/2 mx-auto bg-primary/25" />
        </div>
      ))}
    </div>
  );
};

export const SkeletonPagination = () => {
  return (
    <div className="flex items-center gap-2 justify-center">
      <Skeleton className="h-10 w-24 rounded-lg bg-foreground/10" />
      <Skeleton className="h-10 w-10 rounded-lg bg-primary/30" />
      <Skeleton className="h-10 w-10 rounded-lg bg-foreground/10" />
      <Skeleton className="h-10 w-10 rounded-lg bg-foreground/10" />
      <Skeleton className="h-10 w-24 rounded-lg bg-foreground/10" />
    </div>
  );
};
