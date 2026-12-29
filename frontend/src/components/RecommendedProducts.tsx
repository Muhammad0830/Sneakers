"use client";
import useApiQuery from "@/hooks/useApiQuery";
import React, { useEffect, useRef, useState } from "react";
import { Product, ProductsDataProps } from "@/types/types";
import { useCustomToast } from "@/context/CustomToastContext";
import { useTranslations } from "next-intl";
import ProductCard from "./ProductCard";
import { usePathname } from "@/i18n/navigation";

const RecommendedProducts = () => {
  const observerRef = useRef<HTMLDivElement>(null);
  const [hasMore, setHasMore] = useState(true);
  const [page, setPage] = useState(1);
  const limit = 12;
  const { showLoadingToast, hideLoadingToast } = useCustomToast();
  const t = useTranslations("Shop");
  const [allProducts, setAllProducts] = useState<Product[]>([]);
  const pathName = usePathname();

  const { data, isLoading, isError, refetch } = useApiQuery<ProductsDataProps>(
    `/sneakers/?page=${page}&limit=${limit}&fetchType=scroll`,
    { key: ["Sneakers", page, limit, pathName] }
  );

  // when new data arrives → append to state
  useEffect(() => {
    if (isLoading) {
      showLoadingToast(t("Loading the data"));
    } else {
      setTimeout(() => hideLoadingToast(), 1000);
    }

    if (data?.data) {
      setAllProducts((prev) => {
        const newProducts = data.data.filter(
          (p) => !prev.some((existing) => existing.id === p.id)
        );
        return [...prev, ...newProducts];
      });
      setHasMore(data?.hasMore || false);
    }
  }, [data, isLoading]); // eslint-disable-line

  useEffect(() => {
    if (!observerRef.current || !hasMore || isError) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && !isLoading) {
          setPage((prev) => prev + 1);
        }
      },
      { threshold: 1 }
    );

    observer.observe(observerRef.current);

    return () => observer.disconnect();
  }, [isLoading, hasMore, isError]);

  return (
    <div>
      <div className="md:text-2xl font-bold mb-4 sm:text-xl text-lg">
        Recommended Just For You
      </div>

      {isError && allProducts.length === 0 ? (
        <div className="w-full p-4 mb-10 rounded-md border border-red-500/50 bg-red-500/10 flex flex-col sm:flex-row items-center justify-between gap-3">
          <span className="text-sm sm:text-base text-red-600 dark:text-red-400">
            Failed to load recommended products from the server.
          </span>
          <button
            onClick={() => refetch()}
            className="px-3 py-1 rounded-sm bg-primary text-white text-sm font-semibold cursor-pointer"
          >
            Retry
          </button>
        </div>
      ) : (
        <div className="grid lg:grid-cols-4 md:grid-cols-3 grid-cols-2 lg:gap-8 md:gap-6 gap-3 mb-10">
          {allProducts?.length > 0 &&
            allProducts.map((product: Product) => (
              <ProductCard product={product} key={product.id} />
            ))}
        </div>
      )}

      {hasMore && !isError && (
        <div
          ref={observerRef}
          className="w-full h-10 flex justify-center items-center mb-10"
        >
          {isLoading && (
            <div className="w-10 h-10 rounded-full border-4 border-t-transparent border-primary animate-spin"></div>
          )}
        </div>
      )}
    </div>
  );
};

export default RecommendedProducts;
