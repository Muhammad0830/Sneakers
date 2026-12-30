"use client";
import React from "react";
import { Check } from "lucide-react";
import { useTranslations } from "next-intl";
import { cn } from "@/lib/utils";

export const GenderFilter = ({
  selected,
  setSelected,
}: {
  selected: string[];
  setSelected: (values: string[]) => void;
}) => {
  const t = useTranslations("Shop");
  const options = [
    { value: "men", labelKey: "Men" },
    { value: "women", labelKey: "Women" },
    { value: "kids", labelKey: "Kids" },
  ];

  const normalized = selected.map((s) => s.toLowerCase());

  const toggle = (val: string) => {
    if (normalized.includes(val)) {
      setSelected(normalized.filter((v) => v !== val));
    } else {
      setSelected([...normalized, val]);
    }
  };

  return (
    <div className="flex flex-col gap-1.5 min-w-[13rem]">
      <div className="flex items-center justify-between text-xs text-foreground/70 px-0.5 mb-0.5">
        <span>
          {normalized.length > 0
            ? `${normalized.length} selected`
            : "All categories"}
        </span>
        {normalized.length > 0 && (
          <button
            type="button"
            onClick={() => setSelected([])}
            className="text-red-500 hover:underline font-semibold cursor-pointer"
          >
            Clear
          </button>
        )}
      </div>
      {options.map((opt) => {
        const isChecked = normalized.includes(opt.value);
        return (
          <button
            type="button"
            key={opt.value}
            onClick={() => toggle(opt.value)}
            className={cn(
              "flex items-center justify-between gap-3 px-3 py-2 rounded-md border text-sm transition-all cursor-pointer",
              isChecked
                ? "border-primary bg-primary/15 font-semibold text-foreground shadow-[0_0_8px_rgba(36,248,156,0.2)]"
                : "border-foreground/15 bg-background/40 hover:border-primary/50 text-foreground/85"
            )}
          >
            <span>
              {t("For")} {t(opt.labelKey)}
            </span>
            <span
              className={cn(
                "w-4 h-4 rounded flex items-center justify-center border transition-colors",
                isChecked
                  ? "bg-primary border-primary text-black"
                  : "border-foreground/30"
              )}
            >
              {isChecked && <Check className="w-3 h-3 stroke-[3]" />}
            </span>
          </button>
        );
      })}
    </div>
  );
};
