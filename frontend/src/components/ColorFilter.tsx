"use client";
import React, { useMemo, useState } from "react";
import { Check, Search, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { DEFAULT_COLOR_LIST, getColorMeta } from "@/utils/colorPalette";

export const ColorFilter = ({
  selected,
  setSelected,
  availableColors,
}: {
  selected: string[];
  setSelected: (values: string[]) => void;
  availableColors?: string[];
}) => {
  const [query, setQuery] = useState("");

  const normalizedSelected = useMemo(
    () => selected.map((s) => s.toLowerCase()),
    [selected]
  );

  const colorMetas = useMemo(() => {
    const source =
      availableColors && availableColors.length > 0
        ? availableColors
        : DEFAULT_COLOR_LIST;
    const unique = Array.from(new Set(source.map((c) => c.trim().toLowerCase())));
    return unique.map(getColorMeta);
  }, [availableColors]);

  const filteredColors = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return colorMetas;
    return colorMetas.filter(
      (c) =>
        c.label.toLowerCase().includes(q) || c.value.toLowerCase().includes(q)
    );
  }, [colorMetas, query]);

  const toggleColor = (val: string) => {
    const lower = val.toLowerCase();
    if (normalizedSelected.includes(lower)) {
      setSelected(normalizedSelected.filter((c) => c !== lower));
    } else {
      setSelected([...normalizedSelected, lower]);
    }
  };

  return (
    <div className="flex flex-col gap-2.5 w-full min-w-[16rem] sm:min-w-[17.5rem]">
      {/* Header status & quick actions */}
      <div className="flex items-center justify-between text-xs text-foreground/70 px-0.5">
        <span className="font-medium">
          {normalizedSelected.length > 0
            ? `${normalizedSelected.length} of ${colorMetas.length} selected`
            : `All colors (${colorMetas.length})`}
        </span>
        <div className="flex items-center gap-2">
          {normalizedSelected.length < colorMetas.length && (
            <button
              type="button"
              onClick={() => setSelected(colorMetas.map((c) => c.value))}
              className="text-primary hover:underline font-semibold cursor-pointer"
            >
              Select all
            </button>
          )}
          {normalizedSelected.length > 0 && (
            <button
              type="button"
              onClick={() => setSelected([])}
              className="text-red-500 hover:underline font-semibold cursor-pointer"
            >
              Clear
            </button>
          )}
        </div>
      </div>

      {/* Future-proof color search */}
      {colorMetas.length > 6 && (
        <div className="relative flex items-center">
          <Search className="w-3.5 h-3.5 text-foreground/45 absolute left-2.5 pointer-events-none" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search color..."
            className="w-full pl-8 pr-7 py-1.5 text-xs rounded-md border border-foreground/15 bg-background/60 text-foreground placeholder:text-foreground/40 focus:outline-none focus:border-primary transition-colors"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery("")}
              className="absolute right-2 text-foreground/50 hover:text-foreground cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      )}

      {/* Scrollable color swatch grid */}
      <div className="grid grid-cols-2 gap-1.5 max-h-52 overflow-y-auto pr-1">
        {filteredColors.length === 0 ? (
          <div className="col-span-2 py-4 text-center text-xs text-foreground/50">
            No matching colors
          </div>
        ) : (
          filteredColors.map((item) => {
            const isChecked = normalizedSelected.includes(item.value);
            return (
              <button
                type="button"
                key={item.value}
                onClick={() => toggleColor(item.value)}
                className={cn(
                  "flex items-center gap-2 px-2.5 py-1.5 rounded-md border text-left text-xs sm:text-sm transition-all cursor-pointer",
                  isChecked
                    ? "border-primary bg-primary/15 font-semibold text-foreground shadow-[0_0_8px_rgba(36,248,156,0.2)]"
                    : "border-foreground/15 bg-background/40 hover:border-primary/50 text-foreground/85"
                )}
              >
                <span
                  style={{ backgroundColor: item.hex }}
                  className={cn(
                    "w-4 h-4 rounded-full shrink-0 flex items-center justify-center border",
                    item.isLight ? "border-black/25" : "border-white/20"
                  )}
                >
                  {isChecked && (
                    <Check
                      className={cn(
                        "w-2.5 h-2.5 stroke-[3]",
                        item.isLight ? "text-black" : "text-white"
                      )}
                    />
                  )}
                </span>
                <span className="truncate">{item.label}</span>
              </button>
            );
          })
        )}
      </div>
    </div>
  );
};
