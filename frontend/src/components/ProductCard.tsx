"use client";

import React, { useEffect, useState } from "react";
import { Product } from "@/types/types";
import Image from "next/image";
import { Heart, MessageCircle, Star, StarIcon } from "lucide-react";
import { useTheme } from "next-themes";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { useCustomToast } from "@/context/CustomToastContext";
import { useAuth } from "@/context/AuthContext";
import { useApiMutation } from "@/hooks/useApiMutation";
import { Dialog, DialogContent, DialogTitle } from "./ui/dialog";
import { cn, calcPrice } from "@/lib/utils";

type ProductIdClientLikeProps = {
  id: number;
  userId?: string;
};

type ProductIdClientReviewProps = {
  id: number;
  review: string;
  rating: number;
};

type ResponseProps = {
  message: string;
};

const ProductCard = ({
  product,
  noAnimatedButtons,
  refetch,
}: {
  product: Product;
  noAnimatedButtons?: boolean;
  refetch?: () => void;
}) => {
  const colors = product.color;
  const sizes = product.size;
  const [liked, setLiked] = useState(false);
  const [reviewDialogOpen, setReviewDialogOpen] = useState(false);
  const [reviewText, setReviewText] = useState("");
  const [reviewRating, setReviewRating] = useState(0);
  const [reviewError, setReviewError] = useState<string | null>(null);
  const [hasUserReview, setHasUserReview] = useState(false);

  const { theme } = useTheme();
  const t = useTranslations("Shop");
  const toastT = useTranslations("Toast");
  const { showToast } = useCustomToast();
  const { user } = useAuth();

  useEffect(() => {
    setHasUserReview(
      Boolean(
        product.userReview?.review && product.userReview.review.trim().length > 0
      )
    );
    setLiked(Boolean(product.is_liked));
  }, [product]);

  const warnAboutSignIn = () => {
    showToast(
      "info",
      toastT("To make this action"),
      toastT("Please sign in or sign up first")
    );
  };

  const { mutate: likeProduct, isPending: isLiking } = useApiMutation<
    ResponseProps,
    ProductIdClientLikeProps
  >("/sneakers/product/like", "post");

  const { mutate: unlikeProduct, isPending: isUnliking } = useApiMutation<
    ResponseProps,
    ProductIdClientLikeProps
  >("/sneakers/product/unlike", "post");

  const { mutate: saveReview, isPending: isSavingReview } = useApiMutation<
    ResponseProps,
    ProductIdClientReviewProps
  >("/sneakers/product/review", "post");

  const isLikePending = isLiking || isUnliking;

  const handleLikeAction = () => {
    if (!user?.user?.id) {
      warnAboutSignIn();
      return;
    }
    if (isLikePending) return;

    const prevLiked = liked;
    const nextLiked = !prevLiked;
    // Optimistically toggle liked state immediately
    setLiked(nextLiked);

    if (nextLiked) {
      likeProduct(
        { id: Number(product.id), userId: user.user.id },
        {
          onSuccess: () => {
            showToast(
              "success",
              toastT("Success"),
              toastT("You liked this product")
            );
            if (refetch) refetch();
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
        { id: Number(product.id), userId: user.user.id },
        {
          onSuccess: () => {
            showToast(
              "success",
              toastT("Success"),
              toastT("You unliked this product")
            );
            if (refetch) refetch();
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

  const handleOpenReviewDialog = () => {
    if (isSavingReview) return;
    setReviewText(product.userReview?.review ?? "");
    setReviewRating(product.userReview?.rating ?? 0);
    setReviewError(null);
    setReviewDialogOpen(true);
  };

  const handleSaveReview = (e: React.FormEvent) => {
    e.preventDefault();
    if (!user?.user?.id) {
      warnAboutSignIn();
      return;
    }
    if (isSavingReview) return;

    const hasReviewText = reviewText.trim().length > 0;
    const hasRating = reviewRating >= 1 && reviewRating <= 5;
    if (!hasRating && !hasReviewText) {
      const msg = "Please select a star rating and write your review.";
      setReviewError(msg);
      showToast("warning", "Review incomplete", msg);
      return;
    }
    if (!hasRating) {
      const msg = "Please rate this sneaker (1–5 stars) to submit your review.";
      setReviewError(msg);
      showToast("warning", "Rating required", msg);
      return;
    }
    if (!hasReviewText) {
      const msg = "Please write your review text to submit.";
      setReviewError(msg);
      showToast("warning", "Review required", msg);
      return;
    }

    setReviewError(null);
    const prevHasReview = hasUserReview;
    // Optimistically mark reviewed and close modal immediately
    setHasUserReview(true);
    setReviewDialogOpen(false);

    saveReview(
      {
        id: Number(product.id),
        review: reviewText.trim(),
        rating: reviewRating,
      },
      {
        onSuccess: () => {
          showToast(
            "success",
            toastT("Successfull"),
            toastT("Your review is submitted")
          );
          if (refetch) refetch();
        },
        onError: (data) => {
          setHasUserReview(prevHasReview);
          showToast("error", toastT("Error"), toastT("Internal server error"));
          console.error("review error", data.message);
        },
      }
    );
  };

  const rating = Number(product.rating).toFixed(1);

  if (!product) {
    return null;
  }

  return (
    <div className="relative isolate">
      <div className="productCard group relative flex justify-center gap-2">
        <Link
          href={`/shop/${product.id}`}
          className={`flex absolute cursor-pointer z-30 justify-center items-center sm:w-[170px] sm:h-[170px] w-[100px] h-[100px] productCardImage lg:group-hover:-translate-y-[70px]
       lg:group-hover:-rotate-[30deg] lg:group-hover:scale-60 transition-transform duration-300`}
        >
          <Image
            src={"/sneakers.png"}
            alt={product.title}
            fill
            className="object-cover"
          />
        </Link>
        {/* gender badge */}
        <Link href={`/shop/${product.id}`} className="absolute top-3 left-3">
          <div className="absolute cursor-pointer z-30 flex capitalize font-semibold text-sm bg-primary border-primary text-white px-1 rounded-sm">
            {product.gender}
          </div>
        </Link>

        {/* discount badge */}
        {product.discount_type ? (
          <Link
            href={`/shop/${product.id}`}
            className={cn(
              "absolute aspect-square sm:px-2.5 px-1.5 py-0.5 sm:pt-0.5 flex flex-col rounded-full sm:rounded-bl-none justify-center items-center cursor-pointer z-30 top-2 sm:top-0 right-2 sm:right-0 sm:-translate-y-[30%] sm:translate-x-[30%] bg-yellow-300 transition-all duration-300",
              noAnimatedButtons
                ? ""
                : "group-hover:translate-y-0 group-hover:translate-x-0 sm:group-hover:top-3 sm:group-hover:right-3 group-hover:rounded-bl-full"
            )}
          >
            <span className="sm:text-sm text-xs font-bold  text-[#383838]">
              {t("Sale")}
            </span>
            <span className="sm:text-xs text-[10px] font-bold  text-[#383838]">
              {Number(product.discount_value).toFixed(0)}
              {product.discount_type === "percentage" ? "%" : "$"}
            </span>
          </Link>
        ) : null}

        <Link
          href={`/shop/${product.id}`}
          className="w-full static flex items-center justify-center"
        >
          <div
            style={{
              backgroundImage:
                theme === "light"
                  ? `linear-gradient(-45deg, white 0%, var(--color-primary-80) 50%, white 100%)`
                  : `linear-gradient(-45deg, black 0%, var(--color-primary-80) 50%, black 100%)`,
              backgroundColor: theme === "light" ? "" : "#222222",
            }}
            className="z-20 cursor-pointer w-full relative overflow-hidden border border-primary rounded-md p-1"
          >
            <div className="sm:w-[170px] sm:h-[170px] w-[100px] h-[100px]"></div>

            {/* desktop (title and price) */}
            <div
              className={`lg:block hidden transition-transform duration-300 lg:group-hover:-translate-y-[96px] -translate-y-[10px]`}
            >
              <div className="text-center text-xl font-bold">
                {product.title}
              </div>
              <div className="text-center text-2xl font-bold">
                {product.discount_type ? (
                  <div className="flex justify-center items-end">
                    <span className="line-through text-[#22222250] dark:text-[#ffffff70] text-lg">
                      {product.price}$
                    </span>
                    <span>
                      /
                      {calcPrice(
                        Number(product.price),
                        Number(product.discount_value),
                        product.discount_type
                      )}
                      $
                    </span>
                  </div>
                ) : (
                  <span>{product.price}$</span>
                )}
              </div>
            </div>

            {/* mobile & tablet (title and price) */}
            <div className="lg:hidden flex flex-col sm:gap-0 gap-1 px-2">
              <div className="flex sm:flex-row flex-col justify-between sm:gap-2 items-center w-full">
                <span className="text-center sm:text-lg text-md font-semibold">
                  {product.title}
                </span>
                <span className="text-center text-[16px] font-bold">
                  {product.discount_type ? (
                    <div className="flex sm:flex-col flex-row items-end relative">
                      <span className="sm:absolute bottom-[75%] line-through text-[#22222250] dark:text-[#ffffff70] text-[12px]">
                        {product.price}$
                      </span>
                      <span className="sm:hidden flex">/</span>
                      <span>
                        {calcPrice(
                          Number(product.price),
                          Number(product.discount_value),
                          product.discount_type
                        )}
                        $
                      </span>
                    </div>
                  ) : (
                    <span>{product.price}$</span>
                  )}
                </span>
              </div>
              <div className="flex flex-row justify-between gap-2 items-center w-full">
                <span className="text-center capitalize sm:text-md text-sm font-semibold">
                  {product.gender}
                </span>
                <div className="flex items-center gap-1">
                  <span className="sm:text-md text-sm font-semibold">
                    {Number(product.rating).toFixed(1)}
                  </span>
                  <StarIcon color="yellow" size={16} fill="yellow" />
                </div>
              </div>
            </div>

            <div
              className={`absolute flex flex-col gap-2 justify-center items-center left-0 right-0 bottom-[1rem] transition-transform duration-300 translate-y-[150%] lg:group-hover:translate-y-[0%]`}
            >
              <div className="flex items-center gap-2 justify-center">
                <div className="flex items-center gap-2 justify-center text-sm bg-white dark:bg-black px-1 rounded-md">
                  <Star size={12} color="yellow" fill="yellow" /> {rating} / 5
                </div>
                <div className="rounded-md bg-white dark:bg-black px-1 text-sm">
                  {product.reviewsCount ?? 0} reviews
                </div>
              </div>
              <div className="flex items-center gap-2 justify-center">
                {Array.isArray(colors) &&
                  colors.map((color, index) => {
                    if (index < 6) {
                      return (
                        <div
                          style={{
                            backgroundColor: color,
                          }}
                          className={`w-4 h-4 rounded-full border border-black`}
                          key={index}
                        ></div>
                      );
                    }
                  })}
              </div>
              <div className="flex items-center justify-center gap-1">
                {Array.isArray(sizes) &&
                  sizes.map((size, index) => (
                    <span
                      className="bg-white dark:bg-black px-1 rounded-md text-sm"
                      key={index}
                    >
                      {size}
                    </span>
                  ))}
              </div>
            </div>
          </div>
        </Link>

        <div className="z-10 bg-background absolute left-0 right-0 bottom-0 top-0"></div>

        {noAnimatedButtons ? null : (
          <div className="absolute z-40 cardButtonsWrapper opacity-0 lg:flex hidden translate-y-[0%] top-0 py-1 left-0 right-0 bg-transparent transition-all duration-[350ms] items-center justify-between">
            <div className="flex items-center gap-2 ml-[2px]">
              <button
                type="button"
                disabled={isLikePending}
                onClick={() => handleLikeAction()}
                className="p-1 cursor-pointer rounded-2xl cardButtons bg-white text-black border-1 border-black/20 dark:border-transparent translate-y-[150%] transition-all duration-300 disabled:opacity-60 disabled:cursor-not-allowed"
              >
                <Heart
                  size={16}
                  color="black"
                  fill={liked ? "black" : "transparent"}
                />
              </button>
              <button
                type="button"
                disabled={isSavingReview}
                onClick={handleOpenReviewDialog}
                className="p-1 cursor-pointer rounded-2xl bg-white text-black border-1 border-black/20 dark:border-transparent cardButtons translate-y-[150%] transition-all duration-300 delay-75 disabled:opacity-60 disabled:cursor-not-allowed"
              >
                <MessageCircle
                  size={16}
                  color="black"
                  fill={hasUserReview ? "black" : "transparent"}
                />
              </button>
            </div>

            <Link
              href={`/shop/${product.id}`}
              className="flex cursor-pointer items-center gap-1 bg-white text-black border-1 border-black/20 dark:border-transparent rounded-2xl px-2 py-0.5 mr-[2px] cardButtons translate-y-[150%] transition-all duration-300 delay-150"
            >
              <span className="text-sm">{t("Quick Look")}</span>
            </Link>
          </div>
        )}
      </div>

      <Dialog
        open={reviewDialogOpen}
        onOpenChange={(open) => {
          setReviewDialogOpen(open);
          if (!open) setReviewError(null);
        }}
      >
        <DialogContent
          aria-describedby="review modal"
          className="!w-[92vw] !max-w-lg p-5 rounded-2xl bg-varWhite border border-primary/40 shadow-2xl"
        >
          <DialogTitle className="text-lg sm:text-xl font-extrabold flex gap-1.5">
            <span>
              {hasUserReview ? "Edit Your Review:" : "Write a Review:"}
            </span>
            <span className="text-primary truncate">{product.title}</span>
          </DialogTitle>
          <form
            onSubmit={handleSaveReview}
            className="w-full flex flex-col gap-3"
          >
            <div className="p-3 rounded-xl border border-foreground/12 bg-background/60 flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-foreground/70">
                Rating <span className="text-red-500">*</span>
              </span>
              <div className="flex items-center gap-1">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    onClick={() => {
                      setReviewRating(star);
                      if (reviewError) setReviewError(null);
                    }}
                    className="p-0.5 cursor-pointer hover:scale-110 transition-transform"
                  >
                    <Star
                      className={cn(
                        "w-6 h-6 transition-colors",
                        reviewRating >= star
                          ? "text-yellow-400 fill-yellow-400"
                          : "text-foreground/25"
                      )}
                    />
                  </button>
                ))}
              </div>
            </div>

            <textarea
              name="review"
              rows={4}
              className="w-full rounded-xl border border-primary/45 focus:border-primary bg-background/60 p-3 text-sm resize-none focus:outline-none"
              placeholder={t("type your review here")}
              value={reviewText}
              onChange={(e) => {
                setReviewText(e.target.value);
                if (reviewError) setReviewError(null);
              }}
            />

            {reviewError && (
              <div className="text-xs font-semibold text-red-500 bg-red-500/10 border border-red-500/30 rounded-lg px-3 py-2">
                {reviewError}
              </div>
            )}

            <div className="w-full flex items-center gap-2 justify-between">
              <span className="text-[11px] text-foreground/55">
                Both rating &amp; review text required
              </span>
              <button
                type="submit"
                className={cn(
                  "px-4 py-2 rounded-xl font-extrabold text-sm transition-all cursor-pointer",
                  reviewRating >= 1 && reviewText.trim().length > 0
                    ? "bg-primary text-black shadow-[0_0_10px_rgba(36,248,156,0.35)]"
                    : "bg-foreground/15 text-foreground/55"
                )}
              >
                {hasUserReview ? "Update Review" : "Submit Review"}
              </button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default ProductCard;
