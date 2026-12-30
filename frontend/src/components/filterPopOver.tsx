"use client";
import React from "react";
import { ColorFilter } from "@/components/ColorFilter";
import { GenderFilter } from "@/components/GenderFilter";
import { PriceFilter } from "@/components/PriceFilter";
import { cn } from "@/lib/utils";

export default function FilterPopOver({
  Filter,
  selectedValues,
  setSelectedValues,
  availableColors,
  availableSizes,
}: {
  Filter: string;
  selectedValues: string[];
  setSelectedValues: (values: string[]) => void;
  index?: number;
  availableColors?: string[];
  availableSizes?: string[];
}) {
  if (Filter === "Color") {
    return (
      <ColorFilter
        selected={selectedValues}
        setSelected={setSelectedValues}
        availableColors={availableColors}
      />
    );
  }

  if (Filter === "Gender") {
    return (
      <GenderFilter selected={selectedValues} setSelected={setSelectedValues} />
    );
  }

  if (Filter === "Price") {
    return (
      <PriceFilter selected={selectedValues} setSelected={setSelectedValues} />
    );
  }

  const sizes =
    availableSizes && availableSizes.length > 0
      ? availableSizes
      : ["XS", "S", "M", "L", "XL"];

  const normalized = selectedValues.map((s) => s.toUpperCase());

  const toggleSize = (size: string) => {
    const upper = size.toUpperCase();
    if (normalized.includes(upper)) {
      setSelectedValues(normalized.filter((v) => v !== upper));
    } else {
      setSelectedValues([...normalized, upper]);
    }
  };

  return (
    <div className="flex flex-col gap-2 min-w-[14rem]">
      <div className="flex items-center justify-between text-xs text-foreground/70 px-0.5">
        <span>
          {normalized.length > 0
            ? `${normalized.length} sizes selected`
            : "All sizes"}
        </span>
        {normalized.length > 0 && (
          <button
            type="button"
            onClick={() => setSelectedValues([])}
            className="text-red-500 hover:underline font-semibold cursor-pointer"
          >
            Clear
          </button>
        )}
      </div>
      <div className="grid grid-cols-3 gap-2">
        {sizes.map((option) => {
          const isChecked = normalized.includes(option.toUpperCase());
          return (
            <button
              type="button"
              key={option}
              onClick={() => toggleSize(option)}
              className={cn(
                "py-2 px-3 rounded-md border text-sm font-semibold transition-all cursor-pointer text-center",
                isChecked
                  ? "border-primary bg-primary text-black shadow-[0_0_10px_rgba(36,248,156,0.35)]"
                  : "border-foreground/15 bg-background/40 hover:border-primary/50 text-foreground"
              )}
            >
              {option}
            </button>
          );
        })}
      </div>
    </div>
  );
}
