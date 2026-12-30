"use client";
import { useTranslations } from "next-intl";
import React from "react";
import { cn } from "@/lib/utils";

const PRESETS = [
  { label: "Under $30", min: "0", max: "30" },
  { label: "$30 – $50", min: "30", max: "50" },
  { label: "$50+", min: "50", max: "" },
];

export const PriceFilter = ({
  selected,
  setSelected,
}: {
  selected: string[];
  setSelected: (values: string[]) => void;
}) => {
  const t = useTranslations("Shop");
  const from = selected[0] || "";
  const to = selected[1] || "";

  const updateFrom = (val: string) => {
    if (/^\d*$/.test(val)) {
      setSelected([val, to]);
    }
  };

  const updateTo = (val: string) => {
    if (/^\d*$/.test(val)) {
      setSelected([from, val]);
    }
  };

  return (
    <div className="flex flex-col gap-2.5 min-w-[14.5rem]">
      <div className="flex items-center justify-between text-xs text-foreground/70">
        <span>Price range (USD)</span>
        {(from || to) && (
          <button
            type="button"
            onClick={() => setSelected(["", ""])}
            className="text-red-500 hover:underline font-semibold cursor-pointer"
          >
            Clear
          </button>
        )}
      </div>

      <div className="grid grid-cols-2 gap-2">
        <div className="relative flex items-center">
          <span className="absolute left-2.5 text-xs font-semibold text-foreground/50">
            $
          </span>
          <input
            value={from}
            onChange={(e) => updateFrom(e.target.value)}
            type="text"
            inputMode="numeric"
            pattern="[0-9]*"
            placeholder={t("from")}
            className="no-spinner w-full pl-6 pr-2 py-1.5 rounded-md border border-foreground/15 bg-background/60 text-sm text-foreground focus:outline-none focus:border-primary"
          />
        </div>
        <div className="relative flex items-center">
          <span className="absolute left-2.5 text-xs font-semibold text-foreground/50">
            $
          </span>
          <input
            value={to}
            onChange={(e) => updateTo(e.target.value)}
            type="text"
            inputMode="numeric"
            pattern="[0-9]*"
            placeholder={t("to")}
            className="no-spinner w-full pl-6 pr-2 py-1.5 rounded-md border border-foreground/15 bg-background/60 text-sm text-foreground focus:outline-none focus:border-primary"
          />
        </div>
      </div>

      <div className="flex flex-wrap gap-1.5">
        {PRESETS.map((preset) => {
          const isActive = from === preset.min && to === preset.max;
          return (
            <button
              type="button"
              key={preset.label}
              onClick={() =>
                isActive
                  ? setSelected(["", ""])
                  : setSelected([preset.min, preset.max])
              }
              className={cn(
                "px-2 py-1 rounded text-xs border transition-colors cursor-pointer",
                isActive
                  ? "border-primary bg-primary/20 text-foreground font-semibold"
                  : "border-foreground/15 bg-background/40 text-foreground/75 hover:border-primary/50"
              )}
            >
              {preset.label}
            </button>
          );
        })}
      </div>
    </div>
  );
};
