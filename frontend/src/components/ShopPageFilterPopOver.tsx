"use client";
import React, { Dispatch, SetStateAction } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronDown } from "lucide-react";
import FilterPopOver from "./filterPopOver";
import { appliedFiltersType, MoreFiltersType } from "@/types/types";
import { useTranslations } from "next-intl";
import { cn } from "@/lib/utils";

interface Props {
  selectedPopUp: MoreFiltersType | null;
  filter: MoreFiltersType;
  index: number;
  selectedValuesMap: { [key: string]: string[] };
  setSelectedValuesMap: Dispatch<SetStateAction<{ [key: string]: string[] }>>;
  setSelectedPopUp: Dispatch<SetStateAction<MoreFiltersType | null>>;
  appliedEntry: appliedFiltersType | undefined;
  onApplyFilter: (name: string, values: string[]) => void;
  onClearFilter: (name: string) => void;
  availableColors?: string[];
  availableSizes?: string[];
}

function getActiveBadgeCount(
  name: string,
  entry?: appliedFiltersType
): number {
  if (!entry) return 0;
  if (name === "Price") {
    return entry.selectedValues.some((v) => v && v.trim() !== "") ? 1 : 0;
  }
  return entry.selectedValues.length;
}

const ShopPageFilterPopOver = ({
  selectedPopUp,
  filter,
  index,
  selectedValuesMap,
  setSelectedValuesMap,
  setSelectedPopUp,
  appliedEntry,
  onApplyFilter,
  onClearFilter,
  availableColors,
  availableSizes,
}: Props) => {
  const t = useTranslations("Shop");
  const isOpen = selectedPopUp?.name === filter.name;
  const draftValues = selectedValuesMap[filter.name] || [];
  const activeCount = getActiveBadgeCount(filter.name, appliedEntry);
  const isActive = activeCount > 0;

  const hasDraftSelection =
    filter.name === "Price"
      ? Boolean(draftValues[0] || draftValues[1])
      : draftValues.length > 0;

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => {
          if (isOpen) {
            setSelectedPopUp(null);
          } else {
            setSelectedPopUp(filter);
          }
        }}
        className={cn(
          "inline-flex items-center gap-2 px-4 py-2 rounded-lg border-2 font-semibold text-sm lg:text-base transition-all cursor-pointer",
          isActive
            ? "border-primary bg-primary text-black shadow-[0_0_12px_rgba(36,248,156,0.35)]"
            : isOpen
            ? "border-primary bg-varWhite text-foreground shadow-[0_0_10px_rgba(36,248,156,0.2)]"
            : "border-primary/60 bg-varWhite text-foreground hover:border-primary"
        )}
      >
        <span>{t(filter.name)}</span>
        {activeCount > 0 && (
          <span className="inline-flex items-center justify-center min-w-5 h-5 px-1.5 rounded-full text-xs font-bold bg-black/85 text-primary">
            {activeCount}
          </span>
        )}
        <ChevronDown
          className={cn(
            "w-4 h-4 transition-transform duration-200",
            isOpen ? "rotate-180" : "rotate-0"
          )}
        />
      </button>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 8, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 6, scale: 0.96 }}
            transition={{ duration: 0.18, ease: "easeOut" }}
            className="absolute top-[calc(100%+0.5rem)] left-1/2 -translate-x-1/2 z-50 rounded-xl border border-primary/50 bg-varWhite p-3.5 shadow-2xl"
          >
            <div className="flex flex-col gap-3">
              <FilterPopOver
                Filter={filter.name}
                index={index}
                selectedValues={draftValues}
                availableColors={availableColors}
                availableSizes={availableSizes}
                setSelectedValues={(newValues: string[]) => {
                  setSelectedValuesMap((prev) => ({
                    ...prev,
                    [filter.name]: newValues,
                  }));
                }}
              />

              <div className="flex items-center justify-between gap-2 pt-2 border-t border-foreground/10">
                <button
                  type="button"
                  onClick={() => setSelectedPopUp(null)}
                  className="px-3 py-1.5 rounded-md text-xs font-semibold border border-foreground/15 hover:bg-foreground/5 text-foreground/80 cursor-pointer transition-colors"
                >
                  {t("Close")}
                </button>

                <div className="flex items-center gap-1.5">
                  {(isActive || hasDraftSelection) && (
                    <button
                      type="button"
                      onClick={() => {
                        onClearFilter(filter.name);
                        setSelectedPopUp(null);
                      }}
                      className="px-3 py-1.5 rounded-md text-xs font-semibold border border-red-500/40 text-red-500 hover:bg-red-500/10 cursor-pointer transition-colors"
                    >
                      {t("Clear")}
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      onApplyFilter(filter.name, draftValues);
                      setSelectedPopUp(null);
                    }}
                    className="px-3.5 py-1.5 rounded-md text-xs font-bold bg-primary text-black hover:brightness-105 shadow-[0_0_10px_rgba(36,248,156,0.3)] cursor-pointer transition-all"
                  >
                    {t("Apply")}
                  </button>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default ShopPageFilterPopOver;
