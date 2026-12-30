"use client";
import React from "react";
import { ChevronRight, Home } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { cn } from "@/lib/utils";

export interface BreadcrumbItem {
  label: string;
  href?: string;
}

export default function Breadcrumb({
  items,
  className,
}: {
  items: BreadcrumbItem[];
  className?: string;
}) {
  return (
    <nav
      aria-label="Breadcrumb"
      className={cn(
        "flex flex-wrap items-center gap-1.5 text-sm text-foreground/70",
        className
      )}
    >
      <Link
        href="/home"
        className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md bg-varWhite/80 border border-foreground/10 hover:border-primary hover:text-primary transition-colors font-medium"
      >
        <Home className="w-3.5 h-3.5 text-primary" />
        <span>Home</span>
      </Link>

      {items.map((item, idx) => {
        const isLast = idx === items.length - 1;
        return (
          <React.Fragment key={`${item.label}-${idx}`}>
            <ChevronRight className="w-3.5 h-3.5 text-foreground/40 shrink-0" />
            {item.href && !isLast ? (
              <Link
                href={item.href}
                className="px-2 py-0.5 rounded-md bg-varWhite/80 border border-foreground/10 hover:border-primary hover:text-primary transition-colors font-medium"
              >
                {item.label}
              </Link>
            ) : (
              <span className="px-2.5 py-0.5 rounded-md bg-primary/15 border border-primary/40 text-foreground font-semibold">
                {item.label}
              </span>
            )}
          </React.Fragment>
        );
      })}
    </nav>
  );
}
