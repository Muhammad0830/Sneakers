"use client";
import { useState } from "react";
import { appliedFiltersType, Filters, MoreFiltersType } from "@/types/types";
import FilterPopOver from "./filterPopOver";
import { ArrowDown, ArrowUp, Check, RotateCcw } from "lucide-react";
import { useTranslations } from "next-intl";
import { cn } from "@/lib/utils";

type SelectedValuesMap = { [key: string]: string[] };

interface Props {
  specificFilters: MoreFiltersType[];
  appliedFilters: appliedFiltersType[];
  selectedValuesMap: SelectedValuesMap;
  setSelectedValuesMap: React.Dispatch<React.SetStateAction<SelectedValuesMap>>;
  onApplyAllDrafts: () => void;
  onResetAll: () => void;
  onClearFilter: (name: string) => void;
  moreFilters: MoreFiltersType[];
  selectedFilter: Filters | null;
  setSelectedFilter: (newFilter: Filters | null) => void;
  availableColors?: string[];
  availableSizes?: string[];
  onCloseDialog?: () => void;
}

export default function MobileFilterSort({
  specificFilters,
  appliedFilters,
  selectedValuesMap,
  setSelectedValuesMap,
  onApplyAllDrafts,
  onResetAll,
  onClearFilter,
  moreFilters,
  selectedFilter,
  setSelectedFilter,
  availableColors,
  availableSizes,
  onCloseDialog,
}: Props) {
  const [activeTab, setActiveTab] = useState<"filter" | "sort">("filter");
  const t = useTranslations("Shop");

  return (
    <div className="flex flex-col gap-4 w-full">
      {/* Tabs */}
      <div className="grid grid-cols-2 gap-1.5 p-1 rounded-lg bg-background border border-foreground/10">
        <button
          type="button"
          className={cn(
            "py-2 rounded-md text-sm font-semibold transition-all cursor-pointer",
            activeTab === "filter"
              ? "bg-primary text-black shadow-sm"
              : "text-foreground/70 hover:text-foreground"
          )}
          onClick={() => setActiveTab("filter")}
        >
          {t("Filters")}
        </button>
        <button
          type="button"
          className={cn(
            "py-2 rounded-md text-sm font-semibold transition-all cursor-pointer",
            activeTab === "sort"
              ? "bg-primary text-black shadow-sm"
              : "text-foreground/70 hover:text-foreground"
          )}
          onClick={() => setActiveTab("sort")}
        >
          {t("Sort")}
        </button>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto max-h-[60vh] pr-1">
        {activeTab === "filter" ? (
          <div className="flex flex-col gap-3">
            {specificFilters.map((filter: MoreFiltersType, index: number) => {
              const isApplied = appliedFilters.some(
                (f) => f.name === filter.name
              );
              return (
                <div
                  key={filter.name}
                  className="border border-foreground/15 bg-background/50 p-3 rounded-xl flex flex-col gap-2.5"
                >
                  <div className="flex justify-between items-center">
                    <span className="font-bold text-sm text-foreground">
                      {t(filter.name)}
                    </span>
                    {isApplied && (
                      <button
                        type="button"
                        onClick={() => onClearFilter(filter.name)}
                        className="text-red-500 text-xs font-semibold hover:underline cursor-pointer"
                      >
                        {t("Clear")}
                      </button>
                    )}
                  </div>

                  <FilterPopOver
                    Filter={filter.name}
                    index={index}
                    availableColors={availableColors}
                    availableSizes={availableSizes}
                    selectedValues={selectedValuesMap[filter.name] || []}
                    setSelectedValues={(newValues: string[]) => {
                      setSelectedValuesMap((prev) => ({
                        ...prev,
                        [filter.name]: newValues,
                      }));
                    }}
                  />
                </div>
              );
            })}
          </div>
        ) : (
          <div className="flex flex-col gap-2.5">
            {moreFilters.map((moreFilter: MoreFiltersType) => {
              const isSelected = moreFilter.name === selectedFilter?.name;
              return (
                <button
                  type="button"
                  key={moreFilter.name}
                  onClick={() => {
                    if (!isSelected) {
                      setSelectedFilter({
                        ...moreFilter,
                        isAsc: false,
                        isActive: true,
                      });
                    } else if (!selectedFilter?.isAsc) {
                      setSelectedFilter({
                        ...moreFilter,
                        isAsc: true,
                        isActive: true,
                      });
                    } else {
                      setSelectedFilter(null);
                    }
                  }}
                  className={cn(
                    "flex justify-between items-center py-3 px-4 border rounded-xl font-semibold text-sm transition-all cursor-pointer",
                    isSelected
                      ? "border-primary bg-primary text-black shadow-[0_0_12px_rgba(36,248,156,0.3)]"
                      : "border-foreground/15 bg-background/50 text-foreground hover:border-primary/50"
                  )}
                >
                  <span>{t(moreFilter.name)}</span>
                  <span className="inline-flex items-center gap-1 text-xs">
                    {isSelected ? (
                      selectedFilter?.isAsc ? (
                        <>
                          <span>Ascending</span>
                          <ArrowUp className="w-4 h-4" />
                        </>
                      ) : (
                        <>
                          <span>Descending</span>
                          <ArrowDown className="w-4 h-4" />
                        </>
                      )
                    ) : (
                      <span className="text-foreground/40">Tap to sort</span>
                    )}
                  </span>
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Action Footer */}
      <div className="flex items-center justify-between gap-2 pt-2 border-t border-foreground/10">
        <button
          type="button"
          onClick={() => {
            onResetAll();
          }}
          className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-foreground/20 text-xs font-semibold text-foreground/80 hover:bg-foreground/5 cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Reset All</span>
        </button>

        <button
          type="button"
          onClick={() => {
            onApplyAllDrafts();
            onCloseDialog?.();
          }}
          className="inline-flex items-center gap-1.5 px-5 py-2 rounded-lg bg-primary text-black text-sm font-bold shadow-[0_0_12px_rgba(36,248,156,0.35)] cursor-pointer"
        >
          <Check className="w-4 h-4" />
          <span>{t("Apply")}</span>
        </button>
      </div>
    </div>
  );
}
