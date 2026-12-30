"use client";

import Button from "@/components/ui/CustomButton";
import Breadcrumb from "@/components/ui/Breadcrumb";
import {
  MoreFiltersType,
  Filters,
  appliedFiltersType,
  Product,
  ProductFiltersMetadata,
  ProductsDataProps,
} from "@/types/types";
import {
  ArrowDown,
  ArrowUp,
  ArrowUpDown,
  ChevronLeft,
  ChevronRight,
  RotateCcw,
  Search,
  ShoppingCart,
  SlidersHorizontal,
  X,
} from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import ProductCard from "@/components/ProductCard";
import useApiQuery from "@/hooks/useApiQuery";
import {
  Dialog,
  DialogContent,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import MobileFilterSort from "@/components/MobileFilterComponent";
import { useCustomToast } from "@/context/CustomToastContext";
import { useTranslations } from "next-intl";
import ShopPageFilterPopOver from "@/components/ShopPageFilterPopOver";
import {
  SkeletonProducts,
  SkeletonPagination,
} from "@/components/SkeletonShopPage";
import { Link } from "@/i18n/navigation";
import { useAuth } from "@/context/AuthContext";
import { useSearchParams } from "next/navigation";
import { formatColorLabel } from "@/utils/colorPalette";
import { cn } from "@/lib/utils";

function buildQueryString(
  filters: appliedFiltersType[],
  page: number,
  limit: number,
  sort?: { name: string; isActive: boolean; isAsc: boolean },
  search?: string
) {
  const newParams = new URLSearchParams();

  newParams.set("page", String(page));
  newParams.set("limit", String(limit));

  if (search && search.trim()) {
    newParams.set("search", search.trim());
  }

  filters.forEach((filter: appliedFiltersType) => {
    if (filter.name === "Price") {
      if (filter.selectedValues[0]) {
        newParams.set("minPrice", String(filter.selectedValues[0]));
      }
      if (filter.selectedValues[1]) {
        newParams.set("maxPrice", String(filter.selectedValues[1]));
      }
    } else if (filter.name === "Color") {
      filter.selectedValues.forEach((v) => {
        newParams.append("color", String(v).toLowerCase());
      });
    } else if (filter.name === "Size") {
      filter.selectedValues.forEach((v) => {
        newParams.append("size", String(v).toUpperCase());
      });
    } else if (filter.name === "Gender") {
      filter.selectedValues.forEach((v) => {
        newParams.append("gender", String(v).toLowerCase());
      });
    }
  });

  if (sort?.isActive) {
    newParams.set("sortBy", sort.name.toLowerCase());
    newParams.set("order", sort.isAsc ? "asc" : "desc");
  }

  return newParams.toString();
}

function getPaginationPages(
  current: number,
  total: number
): Array<number | "ellipsis-left" | "ellipsis-right"> {
  if (total <= 1) return [1];
  if (total <= 7) {
    return Array.from({ length: total }, (_, i) => i + 1);
  }

  const pages: Array<number | "ellipsis-left" | "ellipsis-right"> = [1];
  const start = Math.max(2, current - 1);
  const end = Math.min(total - 1, current + 1);

  if (start > 2) pages.push("ellipsis-left");
  for (let p = start; p <= end; p++) {
    pages.push(p);
  }
  if (end < total - 1) pages.push("ellipsis-right");
  pages.push(total);

  return pages;
}

const moreFilters: MoreFiltersType[] = [
  { name: "Popular", isActive: false },
  { name: "Sale", isActive: false },
  { name: "Top", isActive: false },
  { name: "New", isActive: false },
];

const filtersList: MoreFiltersType[] = [
  { name: "Size", isActive: false },
  { name: "Price", isActive: false },
  { name: "Color", isActive: false },
  { name: "Gender", isActive: false },
];

const emptyDraftValues: Record<string, string[]> = {
  Gender: [],
  Size: [],
  Price: ["", ""],
  Color: [],
};

export default function ShopClient() {
  const searchParams = useSearchParams();
  const initialSearch = searchParams.get("search") || "";
  const initialGender = searchParams.get("gender") || "";

  const [selectedFilter, setSelectedFilter] = useState<Filters | null>(null);
  const [selectedPopUp, setSelectedPopUp] = useState<MoreFiltersType | null>(
    null
  );
  const [selectedValuesMap, setSelectedValuesMap] = useState<
    Record<string, string[]>
  >(() => ({
    ...emptyDraftValues,
    ...(initialGender ? { Gender: [initialGender.toLowerCase()] } : {}),
  }));
  const [appliedFilters, setAppliedFilters] = useState<appliedFiltersType[]>(
    () =>
      initialGender
        ? [{ name: "Gender", selectedValues: [initialGender.toLowerCase()] }]
        : []
  );
  const [searchInput, setSearchInput] = useState(initialSearch);
  const [debouncedSearch, setDebouncedSearch] = useState(initialSearch);
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);
  const [sortingDialogOpen, setSortingDialogOpen] = useState(false);
  const [page, setPage] = useState(1);
  const limit = 12;

  const { showToast } = useCustomToast();
  const t = useTranslations("Shop");
  const toastT = useTranslations("Toast");
  const parentRef = useRef<HTMLDivElement>(null);
  const { user } = useAuth();

  // Debounce search input for smooth UX
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchInput.trim());
    }, 300);
    return () => clearTimeout(timer);
  }, [searchInput]);

  // Reset to page 1 when filters, sort, or search change
  useEffect(() => {
    setPage(1);
  }, [appliedFilters, selectedFilter, debouncedSearch]);

  const { data: filterMeta } = useApiQuery<ProductFiltersMetadata>(
    "/sneakers/filters",
    {
      key: ["SneakersFiltersMeta"],
      staleTime: 60_000,
      refetchOnWindowFocus: false,
    }
  );

  const queryString = useMemo(
    () =>
      buildQueryString(
        appliedFilters,
        page,
        limit,
        selectedFilter || undefined,
        debouncedSearch
      ),
    [appliedFilters, page, limit, selectedFilter, debouncedSearch]
  );

  const { data, isLoading, isError, refetch } = useApiQuery<ProductsDataProps>(
    `/sneakers/?${queryString}`,
    {
      key: ["Sneakers", page, limit, queryString],
    }
  );

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, [page]);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        parentRef.current &&
        !parentRef.current.contains(event.target as Node)
      ) {
        setSelectedPopUp(null);
      }
    }

    if (selectedPopUp) {
      document.addEventListener("mouseup", handleClickOutside);
    }
    return () => {
      document.removeEventListener("mouseup", handleClickOutside);
    };
  }, [selectedPopUp]);

  const handleApplyFilter = (name: string, values: string[]) => {
    const isEmpty =
      name === "Price"
        ? !values[0] && !values[1]
        : !values || values.length === 0;

    if (isEmpty) {
      handleClearFilter(name);
      return;
    }

    setAppliedFilters((prev) => {
      const exists = prev.some((f) => f.name === name);
      if (exists) {
        return prev.map((f) =>
          f.name === name ? { ...f, selectedValues: values } : f
        );
      }
      return [...prev, { name, selectedValues: values }];
    });
  };

  const handleClearFilter = (name: string) => {
    setAppliedFilters((prev) => prev.filter((f) => f.name !== name));
    setSelectedValuesMap((prev) => ({
      ...prev,
      [name]: name === "Price" ? ["", ""] : [],
    }));
  };

  const handleApplyAllDrafts = () => {
    const nextApplied: appliedFiltersType[] = [];
    for (const f of filtersList) {
      const vals = selectedValuesMap[f.name] || [];
      const isEmpty =
        f.name === "Price" ? !vals[0] && !vals[1] : vals.length === 0;
      if (!isEmpty) {
        nextApplied.push({ name: f.name, selectedValues: vals });
      }
    }
    setAppliedFilters(nextApplied);
  };

  const handleResetAll = () => {
    setSelectedValuesMap(emptyDraftValues);
    setAppliedFilters([]);
    setSelectedFilter(null);
    setSearchInput("");
    setDebouncedSearch("");
    setSelectedPopUp(null);
  };

  const products: Product[] = data?.data ?? [];
  const totalPages = Math.max(1, data?.totalPages ?? 1);
  const total = data?.total ?? 0;
  const paginationItems = useMemo(
    () => getPaginationPages(page, totalPages),
    [page, totalPages]
  );

  const hasAnyActiveFilter =
    appliedFilters.length > 0 ||
    Boolean(selectedFilter) ||
    Boolean(debouncedSearch);

  const formatFilterSummary = (f: appliedFiltersType) => {
    if (f.name === "Price") {
      const [min, max] = f.selectedValues;
      if (min && max) return `$${min} – $${max}`;
      if (min) return `From $${min}`;
      if (max) return `Up to $${max}`;
      return "";
    }
    if (f.name === "Color") {
      return f.selectedValues.map(formatColorLabel).join(", ");
    }
    if (f.name === "Gender") {
      return f.selectedValues
        .map((g) => g.charAt(0).toUpperCase() + g.slice(1))
        .join(", ");
    }
    return f.selectedValues.join(", ");
  };

  return (
    <div className="lg:px-[60px] md:px-[40px] sm:px-[30px] px-[20px] pt-4 pb-12 flex flex-col gap-4">
      {/* Top Breadcrumb + Page Heading */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <Breadcrumb items={[{ label: t("All") === "All" ? "Shop" : t("All") }]} />
        <div className="text-xs sm:text-sm font-medium text-foreground/70">
          {isLoading ? (
            <span className="inline-block h-4 w-36 rounded bg-primary/20 animate-pulse" />
          ) : (
            <span>
              Showing{" "}
              <strong className="text-foreground">
                {total === 0 ? 0 : (page - 1) * limit + 1}–
                {Math.min(page * limit, total)}
              </strong>{" "}
              of <strong className="text-primary">{total}</strong> sneakers
            </span>
          )}
        </div>
      </div>

      {/* Unified Search + Filter Bar */}
      <div className="relative z-40 rounded-2xl border border-foreground/10 bg-varWhite/90 backdrop-blur-sm p-3 sm:p-4 shadow-sm flex flex-col gap-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          {/* Search Input (works on both Desktop and Mobile) */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              setDebouncedSearch(searchInput.trim());
            }}
            className="relative flex-1 min-w-[200px] sm:max-w-xs"
          >
            <Search className="w-4 h-4 text-foreground/45 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Search sneakers..."
              className="w-full h-10 pl-9 pr-8 rounded-lg border border-foreground/15 bg-background/70 text-sm text-foreground placeholder:text-foreground/45 focus:outline-none focus:border-primary transition-colors"
            />
            {searchInput && (
              <button
                type="button"
                onClick={() => {
                  setSearchInput("");
                  setDebouncedSearch("");
                }}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-foreground/50 hover:text-foreground cursor-pointer"
                aria-label="Clear search"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </form>

          {/* Desktop Filter Popovers */}
          <div
            ref={parentRef}
            className="hidden sm:flex flex-wrap items-center gap-2 lg:gap-3"
          >
            <button
              type="button"
              onClick={handleResetAll}
              className={cn(
                "px-4 py-2 rounded-lg border-2 font-semibold text-sm lg:text-base transition-all cursor-pointer",
                !hasAnyActiveFilter
                  ? "border-primary bg-primary text-black shadow-[0_0_12px_rgba(36,248,156,0.35)]"
                  : "border-primary/50 bg-varWhite text-foreground hover:border-primary"
              )}
            >
              {t("All")}
            </button>

            {filtersList.map((filter, index) => (
              <ShopPageFilterPopOver
                key={filter.name}
                selectedPopUp={selectedPopUp}
                filter={filter}
                index={index}
                selectedValuesMap={selectedValuesMap}
                setSelectedValuesMap={setSelectedValuesMap}
                setSelectedPopUp={setSelectedPopUp}
                appliedEntry={appliedFilters.find(
                  (f) => f.name === filter.name
                )}
                onApplyFilter={handleApplyFilter}
                onClearFilter={handleClearFilter}
                availableColors={filterMeta?.colors}
                availableSizes={filterMeta?.sizes}
              />
            ))}

            {/* Sort trigger */}
            <button
              type="button"
              onClick={() => {
                setSelectedPopUp(null);
                setSortingDialogOpen(true);
              }}
              className={cn(
                "inline-flex items-center gap-2 px-4 py-2 rounded-lg border-2 font-semibold text-sm lg:text-base transition-all cursor-pointer",
                selectedFilter
                  ? "border-primary bg-primary text-black shadow-[0_0_12px_rgba(36,248,156,0.35)]"
                  : "border-primary/60 bg-varWhite text-foreground hover:border-primary"
              )}
            >
              <ArrowUpDown className="w-4 h-4" />
              <span>
                {selectedFilter
                  ? `${t(selectedFilter.name)} (${
                      selectedFilter.isAsc ? "↑" : "↓"
                    })`
                  : t("Sorts")}
              </span>
            </button>
          </div>

          {/* Mobile Filter & Sort Trigger */}
          <div className="flex sm:hidden items-center gap-2">
            <Dialog open={mobileFilterOpen} onOpenChange={setMobileFilterOpen}>
              <DialogTrigger asChild>
                <button
                  type="button"
                  className={cn(
                    "inline-flex items-center gap-1.5 h-10 px-3.5 rounded-lg border font-semibold text-sm cursor-pointer",
                    hasAnyActiveFilter
                      ? "border-primary bg-primary text-black"
                      : "border-primary/60 bg-varWhite text-foreground"
                  )}
                >
                  <SlidersHorizontal className="w-4 h-4" />
                  <span>{t("Filters")}</span>
                  {appliedFilters.length > 0 && (
                    <span className="inline-flex items-center justify-center w-5 h-5 rounded-full text-xs font-bold bg-black text-primary">
                      {appliedFilters.length}
                    </span>
                  )}
                </button>
              </DialogTrigger>

              <DialogContent className="w-[92vw] max-w-md max-h-[90vh] overflow-hidden p-4 rounded-2xl bg-varWhite border border-primary/40">
                <DialogTitle className="text-lg font-bold">
                  {t("Filters and Sortings")}
                </DialogTitle>
                <MobileFilterSort
                  specificFilters={filtersList}
                  appliedFilters={appliedFilters}
                  selectedValuesMap={selectedValuesMap}
                  setSelectedValuesMap={setSelectedValuesMap}
                  onApplyAllDrafts={handleApplyAllDrafts}
                  onResetAll={handleResetAll}
                  onClearFilter={handleClearFilter}
                  moreFilters={moreFilters}
                  selectedFilter={selectedFilter}
                  setSelectedFilter={setSelectedFilter}
                  availableColors={filterMeta?.colors}
                  availableSizes={filterMeta?.sizes}
                  onCloseDialog={() => setMobileFilterOpen(false)}
                />
              </DialogContent>
            </Dialog>
          </div>
        </div>

        {/* Active Filter Chips Row */}
        {hasAnyActiveFilter && (
          <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-foreground/10">
            <span className="text-xs font-semibold text-foreground/60">
              Active:
            </span>

            {debouncedSearch && (
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-primary/15 border border-primary/40 text-foreground">
                <span>Search: &ldquo;{debouncedSearch}&rdquo;</span>
                <button
                  type="button"
                  onClick={() => {
                    setSearchInput("");
                    setDebouncedSearch("");
                  }}
                  className="hover:text-red-500 cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </span>
            )}

            {appliedFilters.map((af) => (
              <span
                key={af.name}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-primary/15 border border-primary/40 text-foreground"
              >
                <span>
                  {t(af.name)}: {formatFilterSummary(af)}
                </span>
                <button
                  type="button"
                  onClick={() => handleClearFilter(af.name)}
                  className="hover:text-red-500 cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </span>
            ))}

            {selectedFilter && (
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-primary/15 border border-primary/40 text-foreground">
                <span>
                  {t("Sort")}: {t(selectedFilter.name)}{" "}
                  {selectedFilter.isAsc ? "↑" : "↓"}
                </span>
                <button
                  type="button"
                  onClick={() => setSelectedFilter(null)}
                  className="hover:text-red-500 cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </span>
            )}

            <button
              type="button"
              onClick={handleResetAll}
              className="inline-flex items-center gap-1 text-xs font-semibold text-red-500 hover:underline ml-auto cursor-pointer"
            >
              <RotateCcw className="w-3 h-3" />
              <span>Reset all</span>
            </button>
          </div>
        )}
      </div>

      {/* Product Grid */}
      <div className="relative z-10 isolate w-full mt-6 mb-4">
        {isLoading ? (
          <SkeletonProducts />
        ) : isError ? (
          <div className="w-full p-6 rounded-xl border border-red-500/50 bg-red-500/10 flex flex-col sm:flex-row items-center justify-between gap-4">
            <span className="text-base font-medium text-red-600 dark:text-red-400">
              Failed to load products from the server. Please check your
              connection and try again.
            </span>
            <button
              onClick={() => refetch()}
              className="px-4 py-2 rounded-lg bg-primary text-black font-bold cursor-pointer"
            >
              Retry
            </button>
          </div>
        ) : products.length <= 0 ? (
          <div className="w-full py-16 px-6 rounded-2xl border border-foreground/10 bg-varWhite/60 flex flex-col items-center justify-center text-center gap-3">
            <Search className="w-10 h-10 text-primary/70" />
            <p className="text-base sm:text-lg font-semibold">
              {t(
                "No products found, please try changing the filter or the search query"
              )}
            </p>
            {hasAnyActiveFilter && (
              <button
                type="button"
                onClick={handleResetAll}
                className="px-4 py-2 rounded-lg bg-primary text-black font-bold text-sm cursor-pointer shadow-[0_0_12px_rgba(36,248,156,0.3)]"
              >
                Clear All Filters
              </button>
            )}
          </div>
        ) : (
          <div className="grid lg:grid-cols-4 md:grid-cols-3 grid-cols-2 lg:gap-8 md:gap-6 gap-3">
            {products.map((product: Product) => (
              <ProductCard
                refetch={refetch}
                product={product}
                key={product.id}
              />
            ))}
          </div>
        )}
      </div>

      {/* Bottom Action + Smart Pagination */}
      <div className="flex sm:flex-row flex-col-reverse justify-between gap-5 mt-2 items-center">
        {user?.user?.id ? (
          <Link href={"/cart"}>
            <Button
              isLinkButton
              variants="borderedWithShadow"
              className="flex border border-primary items-center justify-between gap-2"
            >
              <ShoppingCart size={20} color="var(--primary)" />
              <span className="sm:text-md text-sm">{t("Go to the Cart")}</span>
              <ChevronRight size={20} color="var(--primary)" />
            </Button>
          </Link>
        ) : (
          <Button
            onClick={() =>
              showToast("warning", toastT("Please sign in or sign up first"))
            }
            isLinkButton
            variants="borderedWithShadow"
            className="flex border border-primary items-center justify-between gap-2"
          >
            <ShoppingCart size={20} color="var(--primary)" />
            <span className="sm:text-md text-sm">{t("Go to the Cart")}</span>
            <ChevronRight size={20} color="var(--primary)" />
          </Button>
        )}

        {isLoading ? (
          <SkeletonPagination />
        ) : totalPages > 1 ? (
          <div className="flex flex-wrap items-center justify-center gap-1.5 sm:gap-2">
            <button
              type="button"
              disabled={page <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className={cn(
                "inline-flex items-center gap-1 h-10 px-3 rounded-lg border font-semibold text-sm transition-all",
                page <= 1
                  ? "border-foreground/10 bg-varWhite/40 text-foreground/35 cursor-not-allowed"
                  : "border-primary/60 bg-varWhite text-foreground hover:border-primary hover:shadow-[0_0_10px_rgba(36,248,156,0.25)] cursor-pointer"
              )}
            >
              <ChevronLeft className="w-4 h-4" />
              <span className="hidden min-[420px]:inline">{t("Previous")}</span>
            </button>

            {paginationItems.map((item) =>
              typeof item === "string" ? (
                <span
                  key={item}
                  className="w-8 h-10 inline-flex items-center justify-center text-foreground/50 select-none"
                >
                  …
                </span>
              ) : (
                <button
                  type="button"
                  key={item}
                  onClick={() => setPage(item)}
                  aria-current={page === item ? "page" : undefined}
                  className={cn(
                    "w-10 h-10 rounded-lg border font-bold text-sm transition-all",
                    page === item
                      ? "border-primary bg-primary text-black shadow-[0_0_12px_rgba(36,248,156,0.4)] cursor-default"
                      : "border-primary/40 bg-varWhite text-foreground hover:border-primary hover:bg-primary/10 cursor-pointer"
                  )}
                >
                  {item}
                </button>
              )
            )}

            <button
              type="button"
              disabled={page >= totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              className={cn(
                "inline-flex items-center gap-1 h-10 px-3 rounded-lg border font-semibold text-sm transition-all",
                page >= totalPages
                  ? "border-foreground/10 bg-varWhite/40 text-foreground/35 cursor-not-allowed"
                  : "border-primary/60 bg-varWhite text-foreground hover:border-primary hover:shadow-[0_0_10px_rgba(36,248,156,0.25)] cursor-pointer"
              )}
            >
              <span className="hidden min-[420px]:inline">{t("Next")}</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        ) : null}
      </div>

      {/* Sorting Dialog */}
      <Dialog open={sortingDialogOpen} onOpenChange={setSortingDialogOpen}>
        <DialogContent className="bg-varWhite border border-primary/40 sm:max-w-md w-[90vw] p-5 rounded-2xl">
          <DialogTitle className="text-lg font-bold">{t("Sorts")}</DialogTitle>
          <p className="text-xs text-foreground/60 -mt-2">
            Tap once for descending, tap again for ascending, or a third time to
            clear.
          </p>
          <div className="grid grid-cols-2 gap-2.5 mt-1">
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
                    "flex items-center justify-between px-3.5 py-2.5 rounded-xl border font-semibold text-sm transition-all cursor-pointer",
                    isSelected
                      ? "border-primary bg-primary text-black shadow-[0_0_12px_rgba(36,248,156,0.35)]"
                      : "border-foreground/15 bg-background/50 text-foreground hover:border-primary/50"
                  )}
                >
                  <span>{t(moreFilter.name)}</span>
                  {isSelected &&
                    (selectedFilter?.isAsc ? (
                      <ArrowUp className="w-4 h-4" />
                    ) : (
                      <ArrowDown className="w-4 h-4" />
                    ))}
                </button>
              );
            })}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
