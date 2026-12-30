"use client";
import RecommendedProducts from "@/components/RecommendedProducts";
import { Dialog, DialogContent, DialogTrigger } from "@/components/ui/dialog";
import { useCustomToast } from "@/context/CustomToastContext";
import useApiQuery from "@/hooks/useApiQuery";
import { cn } from "@/lib/utils";
import {
  inCartProducts,
  Product,
  ResponseProps,
  ProductIdClientLikeProps,
  ProductIdClientMutateProps,
  ProductIdClientRateProps,
  ProductIdClientReviewProps,
} from "@/types/types";
import { DialogTitle } from "@radix-ui/react-dialog";
import { ArrowLeft, ArrowRight, Heart, Star, Trash2 } from "lucide-react";
import { useTranslations } from "next-intl";
import { useTheme } from "next-themes";
import Image from "next/image";
import { notFound, useParams } from "next/navigation";
import React, { useEffect, useState } from "react";
import { useApiMutation } from "@/hooks/useApiMutation";
import { useAuth } from "@/context/AuthContext";
import AddToCart from "@/components/AddToCart";
import RateDropdown from "@/components/RateDropdown";
import ProductReviewModal from "@/components/ProductReviewModal";
import Breadcrumb from "@/components/ui/Breadcrumb";

const ProductIdClient = () => {
  const params = useParams();
  const id = params?.id;
  const [selectedVariant, setSelectedVariant] = useState(0);
  const [selectedSize, setSelectedSize] = useState("");
  const [selectedColor, setSelectedColor] = useState("");
  const { theme } = useTheme();
  const [width, setWidth] = useState(0);
  const [product, setProduct] = useState<Product>();
  const [liked, setLiked] = useState(false);
  const [rated, setRated] = useState(false);
  const [addedToCart, setAddedToCart] = useState(0);
  const [inCartProducts, setInCartProducts] = useState<inCartProducts[]>([]);
  const [rating, setRating] = useState(1);
  const [reviewSubmitted, setReviewSubmitted] = useState(false);

  const { user } = useAuth();

  const t = useTranslations("Product");
  const toastT = useTranslations("Toast");

  const { showToast } = useCustomToast();

  const warnAboutSignIn = () => {
    showToast(
      "info",
      toastT("To make this action"),
      toastT("Please sign in or sign up first")
    );
  };

  const { data, isLoading, isError, refetch } = useApiQuery<Product>(
    `/sneakers/product/${id}`,
    { key: ["Product", String(id)] }
  );

  const { mutate: likeProduct, isPending: isLiking } = useApiMutation<
    ResponseProps,
    ProductIdClientLikeProps
  >("/sneakers/product/like", "post");

  const { mutate: unlikeProduct, isPending: isUnliking } = useApiMutation<
    ResponseProps,
    ProductIdClientLikeProps
  >("/sneakers/product/unlike", "post");

  const { mutate: addToCart, isPending: isCartPending } = useApiMutation<
    ResponseProps,
    ProductIdClientMutateProps
  >("/sneakers/product/addtocart", "post");

  const { mutate: rateProduct, isPending: isRatePending } = useApiMutation<
    ResponseProps,
    ProductIdClientRateProps
  >("/sneakers/product/rate", "post");

  const { mutate: saveReview, isPending: isSavingReview } = useApiMutation<
    ResponseProps,
    ProductIdClientReviewProps
  >("/sneakers/product/review", "post");

  const { mutate: deleteReview, isPending: isDeletingReview } = useApiMutation<
    ResponseProps,
    { id: number }
  >(({ id }) => `/sneakers/product/review/${id}`, "delete");

  const isLikePending = isLiking || isUnliking;
  const isReviewPending = isSavingReview || isDeletingReview;

  useEffect(() => {
    setWidth(window.innerWidth);

    const handleResize = () => setWidth(window.innerWidth);
    window.addEventListener("resize", handleResize);

    return () => window.removeEventListener("resize", handleResize);
  }, []);

  useEffect(() => {
    if (data) {
      setProduct(data);
      if (Array.isArray(data.color) && data.color.length > 0)
        setSelectedColor(data.color[0]);
      else setSelectedColor("");
      if (Array.isArray(data.size) && data.size.length > 0)
        setSelectedSize(data.size[0]);
      else setSelectedSize("");
      if (data.is_liked !== undefined) setLiked(data.is_liked);
      if (data.inCartProducts) setInCartProducts(data.inCartProducts);
      if (data.ratedByUser) {
        setRating(data.ratedByUser);
        setRated(true);
      } else {
        setRating(1);
        setRated(false);
      }
    } else {
      setProduct(undefined);
    }
  }, [data]);

  const handleAddToCart = (newAddedToCart: number) => {
    if (!user?.user?.id) {
      warnAboutSignIn();
      return;
    }
    if (isCartPending) return;

    const prevCart = inCartProducts;
    const hasSelected = inCartProducts.some(
      (p) => p.size === selectedSize && p.color === selectedColor
    );

    // Optimistic cart update
    if (newAddedToCart <= 0) {
      setInCartProducts((prev) =>
        prev.filter((p) => p.size !== selectedSize || p.color !== selectedColor)
      );
    } else if (hasSelected) {
      setInCartProducts((prev) =>
        prev.map((p) =>
          p.size === selectedSize && p.color === selectedColor
            ? { ...p, quantity: newAddedToCart }
            : p
        )
      );
    } else {
      setInCartProducts((prev) => [
        ...prev,
        { size: selectedSize, color: selectedColor, quantity: newAddedToCart },
      ]);
    }

    addToCart(
      {
        id: Number(id),
        quantity: newAddedToCart,
        size: selectedSize || product?.size[0] || "",
        color: selectedColor || product?.color[0] || "",
      },
      {
        onError: (data) => {
          setInCartProducts(prevCart);
          showToast(
            "error",
            toastT("Error"),
            toastT("Internal server error")
          );
          console.error("adding to cart error", data.message);
        },
      }
    );
  };

  const handleLikeAction = () => {
    if (!user?.user?.id) {
      warnAboutSignIn();
      return;
    }
    if (isLikePending) return;

    const prevLiked = liked;
    const nextLiked = !prevLiked;
    // Optimistically flip heart state immediately
    setLiked(nextLiked);

    if (nextLiked) {
      likeProduct(
        { id: Number(id) },
        {
          onSuccess: () => {
            showToast(
              "success",
              toastT("Success"),
              toastT("You liked this product")
            );
          },
          onError: (data) => {
            setLiked(prevLiked);
            showToast(
              "error",
              toastT("Error"),
              toastT("Internal server error")
            );
            console.error("liking error", data.message);
          },
        }
      );
    } else {
      unlikeProduct(
        { id: Number(id) },
        {
          onSuccess: () => {
            showToast(
              "success",
              toastT("Success"),
              toastT("You unliked this product")
            );
          },
          onError: (data) => {
            setLiked(prevLiked);
            showToast(
              "error",
              toastT("Error"),
              toastT("Internal server error")
            );
            console.error("unliking error", data.message);
          },
        }
      );
    }
  };

  const handleRate = () => {
    if (!user?.user?.id) {
      warnAboutSignIn();
      return;
    }
    if (isRatePending) return;

    const prevRated = rated;
    const prevProduct = product;
    const targetRating = rating;

    // Optimistically mark rated immediately
    setRated(true);
    setProduct((prev) =>
      prev
        ? {
            ...prev,
            ratedByUser: targetRating,
            userReview: prev.userReview
              ? { ...prev.userReview, rating: targetRating }
              : { id: -1, rating: targetRating, review: null },
          }
        : prev
    );

    rateProduct(
      { id: Number(id), userId: user.user.id, rating: targetRating },
      {
        onSuccess: () => {
          showToast(
            "success",
            toastT("Success"),
            toastT("Rated successfully")
          );
          refetch();
        },
        onError: (data) => {
          setRated(prevRated);
          setProduct(prevProduct);
          showToast(
            "error",
            toastT("Error"),
            toastT("Internal server error")
          );
          console.error("rate error", data.message);
        },
      }
    );
  };

  const handleSaveReview = (reviewText: string, ratingValue: number) => {
    if (!user?.user?.id) {
      warnAboutSignIn();
      return;
    }
    if (isReviewPending) return;

    const prevProduct = product;
    const prevRated = rated;
    const prevRating = rating;
    const nowIso = new Date().toISOString();
    const authorName =
      user.user.name?.trim() ||
      user.user.email?.split("@")[0] ||
      "You";

    // Optimistically update rating, userReview, and reviews list immediately
    setRating(ratingValue);
    setRated(true);
    setProduct((prev) => {
      if (!prev) return prev;
      const existingReviews = prev.reviews ?? [];
      const existingOwnIdx = existingReviews.findIndex((r) => r.isOwn);
      const optimisticId =
        prev.userReview?.id && prev.userReview.id > 0
          ? prev.userReview.id
          : -Date.now();
      const optimisticItem = {
        id: optimisticId,
        userId: user.user.id,
        authorName,
        review: reviewText,
        rating: ratingValue,
        created_at:
          existingOwnIdx >= 0
            ? existingReviews[existingOwnIdx].created_at
            : nowIso,
        updated_at: nowIso,
        isOwn: true,
      };
      const updatedReviews =
        existingOwnIdx >= 0
          ? existingReviews.map((r, i) =>
              i === existingOwnIdx ? optimisticItem : r
            )
          : [optimisticItem, ...existingReviews];

      return {
        ...prev,
        ratedByUser: ratingValue,
        reviewsCount: updatedReviews.length,
        reviews: updatedReviews,
        userReview: {
          id: optimisticId,
          rating: ratingValue,
          review: reviewText,
          created_at: optimisticItem.created_at,
          updated_at: nowIso,
        },
      };
    });

    saveReview(
      {
        id: Number(id),
        review: reviewText,
        rating: ratingValue,
      },
      {
        onSuccess: () => {
          showToast(
            "success",
            toastT("Successfull"),
            toastT("Your review is submitted")
          );
          refetch();
          setReviewSubmitted(true);
          setTimeout(() => setReviewSubmitted(false), 600);
        },
        onError: (data) => {
          setProduct(prevProduct);
          setRated(prevRated);
          setRating(prevRating);
          showToast(
            "error",
            toastT("Error"),
            toastT("Internal server error")
          );
          console.error("review error", data.message);
        },
      }
    );
  };

  const handleDeleteReview = (reviewId: number) => {
    if (!user?.user?.id) {
      warnAboutSignIn();
      return;
    }
    if (isReviewPending || reviewId <= 0) return;

    const prevProduct = product;
    const prevRated = rated;
    const prevRating = rating;

    // Optimistically remove review immediately
    setRated(false);
    setRating(1);
    setProduct((prev) => {
      if (!prev) return prev;
      const updatedReviews = (prev.reviews ?? []).filter(
        (r) => r.id !== reviewId && !r.isOwn
      );
      return {
        ...prev,
        ratedByUser: null,
        reviewsCount: updatedReviews.length,
        reviews: updatedReviews,
        userReview: null,
      };
    });

    deleteReview(
      { id: reviewId },
      {
        onSuccess: () => {
          showToast(
            "success",
            toastT("Successfull"),
            toastT("Your review is deleted")
          );
          refetch();
        },
        onError: (data) => {
          setProduct(prevProduct);
          setRated(prevRated);
          setRating(prevRating);
          showToast(
            "error",
            toastT("Error"),
            toastT("Internal server error")
          );
          console.error("review delete error", data.message);
        },
      }
    );
  };

  if (isLoading)
    return (
      <div className="mt-4 lg:px-[60px] md:px-[40px] sm:px-[30px] px-[20px] pb-16 flex flex-col gap-6 animate-pulse">
        <div className="h-7 w-56 rounded-lg bg-foreground/10" />
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-8 items-center min-h-[380px]">
          <div className="h-80 rounded-3xl bg-varWhite border border-foreground/10" />
          <div className="h-72 rounded-3xl bg-varWhite border border-primary/30" />
        </div>
      </div>
    );

  if (!id) return notFound();

  if (isError || !product) {
    return (
      <div className="mt-8 lg:px-[60px] md:px-[40px] sm:px-[30px] px-[20px]">
        <div className="p-6 rounded-md border border-red-500/50 bg-red-500/10 flex flex-col sm:flex-row items-center justify-between gap-4">
          <span className="text-base font-medium text-red-600 dark:text-red-400">
            Unable to load this product from the server.
          </span>
          <button
            onClick={() => refetch()}
            className="px-3 py-1.5 rounded-sm bg-primary text-white font-semibold cursor-pointer"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="mt-4 lg:px-[60px] md:px-[40px] sm:px-[30px] px-[20px]">
      <Breadcrumb
        items={[
          { label: "Shop", href: "/shop" },
          { label: product.title || `#${id}` },
        ]}
      />

      {/* product main page */}
      <div className="relative w-full sm:flex items-center gap-4 mb-4 mt-5">
        {/* product info card */}
        <div className="sm:absolute z-20 h-full right-0 top-0 sm:w-1/2 w-full flex items-center justify-center">
          <div className="relative sm:p-5 p-3 sm:mt-5 flex sm:w-auto sm:min-w-auto min-w-[clamp(280px,70vw,400px)] flex-col sm:gap-1 rounded-2xl dark:shadow-[0px_0px_15px_1px_#ffffff50] shadow-[0px_0px_15px_1px_#00000080] backdrop-blur-xs bg-white/70 dark:bg-black/70">
            {/* discount badge */}
            {product.discount_type ? (
              <div className="absolute top-0 right-0 -translate-y-[50%] translate-x-[20%] bg-yellow-300 text-black px-2 py-0 sm:px-3 sm:py-0.5 rounded-full">
                <span className="text-sm font-bold">On Sale</span>
              </div>
            ) : null}

            <div className="font-bold lg:text-2xl sm:text-xl text-[16px] flex justify-between">
              <span>{product.title}</span>
              <span className="sm:hidden inline-block">
                {product.discount_type ? (
                  <div className="flex justify-center items-end">
                    <span className="line-through text-[#22222250] dark:text-[#ffffff50] text-[13px]">
                      {product.price}$
                    </span>
                    <span>
                      /
                      {(
                        Number(product.price) -
                        (product.discount_type === "percentage"
                          ? Number(product.price) *
                            (Number(product.discount_value) / 100)
                          : Number(product.discount_value))
                      ).toFixed(2)}
                      $
                    </span>
                  </div>
                ) : (
                  <span>{product.price}$</span>
                )}
              </span>
            </div>
            <div className="sm:flex hidden items-center justify-between gap-4">
              <div className="font-bold">
                {product.discount_type ? (
                  <div className="flex justify-center items-end">
                    <span className="line-through text-[#22222250] dark:text-[#ffffff50] lg:text-xl sm:text-[16px]">
                      {product.price}$
                    </span>
                    <span className="lg:text-3xl sm:text-xl">
                      /
                      {(
                        Number(product.price) -
                        (product.discount_type === "percentage"
                          ? Number(product.price) *
                            (Number(product.discount_value) / 100)
                          : Number(product.discount_value))
                      ).toFixed(2)}
                      $
                    </span>
                  </div>
                ) : (
                  <span className="lg:text-3xl sm:text-xl font-bold">
                    {product.price}$
                  </span>
                )}
              </div>
              <div className="hidden sm:flex items-center gap-2 bg-primary rounded-full px-2">
                <span className="font-bold lg:text-2xl sm:text-lg text-[16px] text-white">
                  {Number(product.rating).toFixed(1)}
                </span>
                <Star
                  className="lg:block hidden"
                  color="yellow"
                  size={24}
                  fill="yellow"
                />
                <Star
                  className="lg:hidden block"
                  color="yellow"
                  size={18}
                  fill="yellow"
                />
              </div>
            </div>
            <div className="flex items-center justify-between gap-2">
              <div>
                <div className="sm:text-[16px] text-[12px]">
                  {t("Choose a size")}
                </div>
                <div className="flex gap-1 items-center mb-1">
                  {product.size &&
                    product.size.map((size, index) => {
                      return (
                        <button
                          onClick={() => setSelectedSize(size)}
                          className={cn(
                            "px-1 cursor-pointer py-0.5 lg:min-w-[30px] sm:min-w-[25px] min-w-[20px] border border-black/50 dark:border-white/50 sm:rounded-md rounded-sm lg:text-[16px] sm:text-[14px] text-[12px] transition-all duration-300",
                            selectedSize === size
                              ? "inset-shadow-[0px_0px_7px_3px_var(--primary)] border-primary"
                              : selectedSize === "" && index === 0
                              ? "inset-shadow-[0px_0px_7px_3px_var(--primary)] border-primary"
                              : "inset-shadow-[0px_0px_0px_0px_var(--primary)] border-primary"
                          )}
                          key={index}
                        >
                          {size}
                        </button>
                      );
                    })}
                </div>
              </div>
              <div className="flex sm:hidden items-center gap-2 bg-primary rounded-full px-2">
                <span className="font-bold lg:text-2xl sm:text-lg text-[16px] text-white">
                  {Number(product.rating).toFixed(1)}
                </span>
                <Star
                  className="block"
                  color="yellow"
                  size={18}
                  fill="yellow"
                />
              </div>
            </div>
            <div>
              <div className="sm:text-[16px] text-[12px]">
                {t("Choose a color")}
              </div>
              <div className="flex items-center gap-1.5">
                {product.color &&
                  product.color.map((color, index) => {
                    return (
                      <button
                        onClick={() => setSelectedColor(color)}
                        key={index}
                        className="relative flex items-center justify-center sm:w-[25px] w-[20px] aspect-square cursor-pointer"
                      >
                        <div
                          style={{ backgroundColor: `${color}` }}
                          className={cn(
                            `z-10 relative aspect-square border border-black/50 dark:border-white/50 sm:rounded-sm rounded-[4px] transition-all duration-300`,
                            selectedColor === color
                              ? "sm:w-[20px] w-[15px]"
                              : selectedColor === "" && index === 0
                              ? "sm:w-[20px] w-[15px]"
                              : "sm:w-[25px] w-[20px]"
                          )}
                          key={index}
                        ></div>
                        <div
                          className={cn(
                            "absolute rounded-sm border border-primary bg-primary/50 transition-all duration-300",
                            selectedColor === color
                              ? "-inset-[2px]"
                              : selectedColor === "" && index === 0
                              ? "-inset-[2px]"
                              : "-inset-[0px]"
                          )}
                        ></div>
                      </button>
                    );
                  })}
              </div>
            </div>
            <div className="flex items-center justify-between gap-2 lg:font-bold lg:text-lg sm:text-[16px] text-[14px]">
              <span>
                {t("Delivery")}:{" "}
                <span className="text-primary">{t("Free")}</span>
              </span>
              <span>{product.gender ? t(`For ${product.gender}`) : ""}</span>
            </div>
            <div className="flex sm:justify-center justify-between items-center lg:gap-2 gap-1">
              <AddToCart
                addedToCart={addedToCart}
                handleAddToCart={handleAddToCart}
                warnAboutSignIn={warnAboutSignIn}
                inCartProducts={inCartProducts}
                selectedSize={
                  selectedSize
                    ? selectedSize
                    : Array.isArray(product.size)
                    ? product.size[0]
                    : ""
                }
                selectedColor={
                  selectedColor
                    ? selectedColor
                    : Array.isArray(product.color)
                    ? product.color[0]
                    : ""
                }
                setAddedToCart={setAddedToCart}
                isPending={isCartPending}
              />

              <div className="flex items-center lg:gap-2 gap-1">
                <RateDropdown
                  handleRate={handleRate}
                  rated={rated}
                  rating={rating}
                  setRating={setRating}
                  isPending={isRatePending}
                />
                <ProductReviewModal
                  handleSaveReview={handleSaveReview}
                  handleDeleteReview={handleDeleteReview}
                  existingReview={product.userReview}
                  submitted={reviewSubmitted}
                  initialRating={rated ? rating : 0}
                  isPending={isReviewPending}
                />
                <button
                  type="button"
                  disabled={isLikePending}
                  onClick={() => {
                    handleLikeAction();
                  }}
                  className="rounded-sm self-stretch lg:px-2 px-1 py-1 bg-primary cursor-pointer flex items-center gap-2 border border-white shadow-[0px_0px_0px_1px_var(--primary)] hover:shadow-[0px_0px_10px_1px_var(--primary)] duration-300 transition-all disabled:opacity-60 disabled:cursor-not-allowed"
                >
                  <Heart
                    size={18}
                    color="white"
                    fill={liked ? "white" : "transparent"}
                  />
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* product images */}
        <div className="relative w-full lg:min-h-[450px] min-h-[350px]">
          <div className="absolute sm:w-1/2 w-full top-0">
            {/* product variants */}
            <div className="absolute sm:flex top-0 left-0 right-0 hidden items-center justify-center">
              <div
                className={`md:flex grid gap-2`}
                style={{
                  gridTemplateColumns: `repeat(${
                    product.variants?.length === 4 ? 4 : 3
                  }, 1fr)`,
                }}
              >
                {product.variants?.map((v, index) => (
                  <button
                    key={index}
                    onClick={() => {
                      setSelectedVariant(index);
                    }}
                    className={`lg:w-[70px] w-[50px] sm:w-[40px] ${
                      index === selectedVariant
                        ? "lg:shadow-[0px_0px_10px_2px_var(--primary)] shadow-[0px_0px_5px_1px_var(--primary)]"
                        : ""
                    } bg-white hover:shadow-[0px_0px_10px_2px_var(--primary)] dark:bg-black relative aspect-square border border-primary rounded-md cursor-pointer transition-all duration-300`}
                  >
                    <Image
                      src={`/sneakers-${index + 1}.png`}
                      alt={product.title}
                      fill
                    />
                  </button>
                ))}
              </div>
            </div>

            <div className="sm:mt-20 mt-10 relative lg:min-h-[350px] min-h-[200px] w-full flex items-center justify-center">
              {/* product images */}
              {product.variants?.map((v, index) => {
                const translateX =
                  (selectedVariant - index) * (width > 640 ? -42 : -60);
                const diff = Math.abs(selectedVariant - index);

                return (
                  <div
                    key={index}
                    className={`absolute z-10 aspect-square lg:w-[300px] md:w-[250px] sm:w-[200px] w-[200px] transition-all duration-1000`}
                    style={{
                      transform:
                        diff <= 1
                          ? `translateX(${translateX}vw)`
                          : `translateX(${
                              translateX > 0 ? translateX + 20 : translateX - 20
                            }vw)`,
                      scale: diff === 0 ? 1 : diff === 1 ? 0.7 : 0.5,
                    }}
                  >
                    <Image
                      src={`/sneakers-${index + 1}.png`}
                      alt={product.title}
                      className="z-10"
                      fill
                    />

                    <div
                      className={`absolute -bottom-[15%] left-0 right-0 ${
                        diff === 0 ? "h-10" : diff === 1 ? "h-8" : "h-6"
                      } bg-primary/60 shadow-[0px_6px_10px_3px_var(--primary)] rounded-[50%] transition-all duration-1000`}
                    ></div>
                  </div>
                );
              })}

              {/* left right buttons */}
              <div className="absolute top-[50%] left-0 right-0 -translate-y-[50%] h-10 z-20">
                <button
                  disabled={selectedVariant === 0}
                  onClick={() => {
                    setSelectedVariant(selectedVariant - 1);
                  }}
                  className={`absolute left-0 transition-transform duration-200 flex items-center justify-center p-1.5 rounded-[50%] aspect-square bg-black/50 dark:bg-white/50 ${
                    selectedVariant === 0
                      ? "opacity-50 hover:scale-100 cursor-default"
                      : "opacity-100 hover:scale-110 cursor-pointer"
                  }`}
                >
                  <ArrowLeft
                    size={28}
                    color={theme === "light" ? "white" : "black"}
                  />
                </button>
                <button
                  disabled={selectedVariant === product.variants?.length - 1}
                  onClick={() => {
                    setSelectedVariant(selectedVariant + 1);
                  }}
                  className={`absolute right-0 transition-all duration-200 flex items-center justify-center p-1.5 rounded-[50%] aspect-square bg-black/50 dark:bg-white/50 ${
                    selectedVariant === product.variants?.length - 1
                      ? "opacity-50 hover:scale-100 cursor-default"
                      : "opacity-100 hover:scale-110 cursor-pointer"
                  }`}
                >
                  <ArrowRight
                    size={28}
                    color={theme === "light" ? "white" : "black"}
                  />
                </button>
              </div>

              {/* product behind shadow */}
              <div className="absolute inset-0 flex justify-center items-center">
                <div
                  className={`h-5/9 w-4/7 rounded-t-[50%] rounded-b-[30%] blur-2xl bg-primary/40 dark:bg-primary/20`}
                ></div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* product description */}
      <div className="md:mt-20 sm:mt-12 mb-4">
        <div className="md:text-2xl sm:text-xl text-lg font-bold mb-2">
          Description
        </div>
        <div className="font-semibold">{product.description}</div>
      </div>

      {/* product reviews (real product_reviews table rows) */}
      <div className="mb-8 mt-6">
        {(() => {
          const allReviews = product.reviews ?? [];

          return (
            <>
              <div className="md:text-2xl sm:text-xl text-lg font-bold mb-3 flex w-full items-center justify-between">
                <span>
                  Reviews{" "}
                  <span className="text-sm font-semibold text-foreground/55">
                    ({allReviews.length})
                  </span>
                </span>
                {allReviews.length > 6 && (
                  <Dialog>
                    <DialogTrigger asChild>
                      <button
                        type="button"
                        className="text-primary md:text-base text-xs font-semibold cursor-pointer hover:underline"
                      >
                        {t("See All")}
                      </button>
                    </DialogTrigger>
                    <DialogContent className="sm:min-w-[75vw] w-[92vw] max-h-[80svh] overflow-auto rounded-2xl bg-varWhite border border-primary/35 p-5">
                      <DialogTitle className="text-xl font-extrabold">
                        All Reviews ({allReviews.length})
                      </DialogTitle>
                      <div className="grid lg:grid-cols-3 sm:grid-cols-2 grid-cols-1 gap-3 mt-2">
                        {allReviews.map((rev) => {
                          const initials = rev.authorName
                            .split(" ")
                            .map((w) => w[0]?.toUpperCase())
                            .slice(0, 2)
                            .join("");
                          const dateText = rev.created_at
                            ? new Date(rev.created_at).toLocaleDateString()
                            : "Verified purchase";
                          return (
                            <div
                              key={rev.id}
                              className="p-3.5 rounded-xl border border-foreground/12 bg-background/60 flex flex-col gap-2"
                            >
                              <div className="flex items-center justify-between gap-2">
                                <div className="flex items-center gap-2 min-w-0">
                                  <div className="w-9 h-9 rounded-full bg-primary text-black font-extrabold text-xs flex items-center justify-center shrink-0">
                                    {initials || "U"}
                                  </div>
                                  <div className="min-w-0">
                                    <div className="text-sm font-bold truncate">
                                      {rev.authorName}
                                      {rev.isOwn && (
                                        <span className="ml-1.5 text-[10px] px-1.5 py-0.5 rounded bg-primary/20 text-foreground font-bold">
                                          You
                                        </span>
                                      )}
                                    </div>
                                    <div className="text-[11px] text-foreground/55">
                                      {dateText}
                                    </div>
                                  </div>
                                </div>
                                <div className="inline-flex items-center gap-1 shrink-0">
                                  <span className="text-sm font-bold">
                                    {Number(rev.rating).toFixed(1)}
                                  </span>
                                  <Star className="w-4 h-4 text-yellow-400 fill-yellow-400" />
                                </div>
                              </div>
                              <p className="text-sm text-foreground/85 leading-relaxed">
                                {rev.review}
                              </p>
                            </div>
                          );
                        })}
                      </div>
                    </DialogContent>
                  </Dialog>
                )}
              </div>

              {allReviews.length === 0 ? (
                <div className="p-6 rounded-2xl border border-dashed border-foreground/20 bg-varWhite/60 text-sm text-foreground/60 text-center">
                  No reviews yet — be the first to rate and review this sneaker!
                </div>
              ) : (
                <div className="grid lg:grid-cols-3 md:grid-cols-2 grid-cols-1 gap-3">
                  {allReviews.slice(0, 6).map((rev) => {
                    const initials = rev.authorName
                      .split(" ")
                      .map((w) => w[0]?.toUpperCase())
                      .slice(0, 2)
                      .join("");
                    const dateText = rev.created_at
                      ? new Date(rev.created_at).toLocaleDateString()
                      : "Verified purchase";
                    return (
                      <div
                        key={rev.id}
                        className="p-4 rounded-2xl border border-foreground/12 bg-varWhite shadow-xs flex flex-col gap-2.5"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex items-center gap-2.5 min-w-0">
                            <div className="w-9 h-9 rounded-full bg-primary text-black font-extrabold text-xs flex items-center justify-center shrink-0">
                              {initials || "U"}
                            </div>
                            <div className="min-w-0">
                              <div className="text-sm font-bold truncate">
                                {rev.authorName}
                                {rev.isOwn && (
                                  <span className="ml-1.5 text-[10px] px-1.5 py-0.5 rounded bg-primary/20 text-foreground font-bold">
                                    You
                                  </span>
                                )}
                              </div>
                              <div className="text-[11px] text-foreground/55">
                                {dateText}
                              </div>
                            </div>
                          </div>
                          <div className="flex items-center gap-2 shrink-0">
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-background border border-foreground/10 text-xs font-bold">
                              {Number(rev.rating).toFixed(1)}
                              <Star className="w-3.5 h-3.5 text-yellow-400 fill-yellow-400" />
                            </span>
                            {rev.isOwn && rev.id > 0 && (
                              <button
                                type="button"
                                disabled={isReviewPending}
                                aria-label="Delete my review"
                                onClick={() => handleDeleteReview(rev.id)}
                                className="p-1 rounded-lg text-red-500 hover:bg-red-500/12 cursor-pointer transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            )}
                          </div>
                        </div>
                        <p className="text-sm text-foreground/85 leading-relaxed">
                          {rev.review}
                        </p>
                      </div>
                    );
                  })}
                </div>
              )}
            </>
          );
        })()}
      </div>

      {/* product key features */}
      <div className="mb-4">
        <div className="md:text-2xl sm:text-xl text-lg font-bold mb-2">
          Key Features
        </div>
        <ul className="list-disc ml-7">
          {product.keyFeatures?.map((f, index) => (
            <li className="font-semibold" key={index}>
              {f}
            </li>
          ))}
        </ul>
      </div>

      {/* recommended products */}
      <RecommendedProducts />
    </div>
  );
};

export default ProductIdClient;
