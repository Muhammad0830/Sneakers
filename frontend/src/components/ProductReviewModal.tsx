"use client";

import { MessageSquareText, Star, Trash2 } from "lucide-react";
import { useTranslations } from "next-intl";
import React, { useEffect, useState } from "react";
import { Dialog, DialogContent, DialogTitle, DialogTrigger } from "./ui/dialog";
import { cn } from "@/lib/utils";
import { useCustomToast } from "@/context/CustomToastContext";
import { useAuth } from "@/context/AuthContext";
import { UserProductReview } from "@/types/types";

const RATING_LABELS = ["", "Poor", "Fair", "Good", "Very Good", "Excellent"];

const ProductReviewModal = ({
  handleSaveReview,
  handleDeleteReview,
  existingReview,
  submitted,
  initialRating = 0,
  isPending = false,
}: {
  handleSaveReview: (reviewText: string, ratingValue: number) => void;
  handleDeleteReview: (reviewId: number) => void;
  existingReview: UserProductReview | null | undefined;
  submitted: boolean;
  initialRating?: number;
  isPending?: boolean;
}) => {
  const t = useTranslations("Product");
  const toastT = useTranslations("Toast");
  const { showToast } = useCustomToast();
  const { user } = useAuth();

  const [open, setOpen] = useState(false);
  const [reviewText, setReviewText] = useState("");
  const [reviewRating, setReviewRating] = useState<number>(initialRating || 0);
  const [hoveredStar, setHoveredStar] = useState<number>(0);
  const [validationError, setValidationError] = useState<string | null>(null);

  const hasWrittenReview = Boolean(
    existingReview?.review && existingReview.review.trim().length > 0
  );

  useEffect(() => {
    if (submitted) {
      setValidationError(null);
      setOpen(false);
    }
  }, [submitted]);

  useEffect(() => {
    if (open) {
      setReviewText(existingReview?.review ?? "");
      setReviewRating(existingReview?.rating || initialRating || 0);
      setValidationError(null);
    }
  }, [open, existingReview, initialRating]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!user?.user?.id) {
      showToast(
        "info",
        toastT("To make this action"),
        toastT("Please sign in or sign up first")
      );
      return;
    }

    const hasReview = reviewText.trim().length > 0;
    const hasRating = reviewRating >= 1 && reviewRating <= 5;

    if (!hasRating && !hasReview) {
      const msg = "Please select a star rating and write your review.";
      setValidationError(msg);
      showToast("warning", "Review incomplete", msg);
      return;
    }
    if (!hasRating) {
      const msg = "Please rate this sneaker (1–5 stars) to submit your review.";
      setValidationError(msg);
      showToast("warning", "Rating required", msg);
      return;
    }
    if (!hasReview) {
      const msg = "Please write your review text to submit.";
      setValidationError(msg);
      showToast("warning", "Review required", msg);
      return;
    }

    setValidationError(null);
    setOpen(false);
    handleSaveReview(reviewText.trim(), reviewRating);
  };

  const activeStar = hoveredStar || reviewRating;

  return (
    <div>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogTrigger asChild>
          <button
            type="button"
            disabled={isPending}
            className="rounded-sm lg:px-2.5 px-1.5 py-1 bg-primary cursor-pointer flex items-center gap-1.5 border border-white shadow-[0px_0px_0px_1px_var(--primary)] hover:shadow-[0px_0px_10px_1px_var(--primary)] duration-300 transition-all disabled:opacity-60 disabled:cursor-not-allowed"
          >
            <span className="lg:block hidden text-white font-semibold">
              {hasWrittenReview ? "Edit Review" : t("Review")}
            </span>
            <MessageSquareText
              size={18}
              color="white"
              fill={hasWrittenReview ? "white" : "transparent"}
            />
          </button>
        </DialogTrigger>

        <DialogContent
          aria-describedby="review modal"
          className="!w-[92vw] !max-w-lg p-6 rounded-2xl bg-varWhite border border-primary/40 shadow-2xl"
        >
          <DialogTitle className="text-xl font-extrabold flex items-center gap-2">
            <MessageSquareText className="w-5 h-5 text-primary" />
            <span>
              {hasWrittenReview ? "Edit Your Review" : "Write a Review"}
            </span>
          </DialogTitle>

          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            {/* Required Star Rating Picker */}
            <div className="p-3.5 rounded-xl border border-foreground/12 bg-background/60 flex flex-col gap-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-foreground/75">
                  Your Rating <span className="text-red-500">*</span>
                </span>
                <span className="text-xs font-bold text-primary">
                  {activeStar > 0
                    ? `${activeStar}/5 · ${RATING_LABELS[activeStar]}`
                    : "Select stars"}
                </span>
              </div>

              <div className="flex items-center gap-1.5">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    onMouseEnter={() => setHoveredStar(star)}
                    onMouseLeave={() => setHoveredStar(0)}
                    onClick={() => {
                      setReviewRating(star);
                      if (validationError) setValidationError(null);
                    }}
                    aria-label={`Rate ${star} stars`}
                    className="p-1 cursor-pointer transition-transform hover:scale-110"
                  >
                    <Star
                      className={cn(
                        "w-7 h-7 transition-colors",
                        activeStar >= star
                          ? "text-yellow-400 fill-yellow-400"
                          : "text-foreground/25"
                      )}
                    />
                  </button>
                ))}
              </div>
            </div>

            {/* Required Review Textarea */}
            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="review-text"
                className="text-xs font-bold uppercase tracking-wider text-foreground/75"
              >
                Your Review <span className="text-red-500">*</span>
              </label>
              <textarea
                name="review"
                id="review-text"
                rows={4}
                className="w-full rounded-xl border border-primary/45 focus:border-primary bg-background/60 p-3 text-sm resize-none focus:outline-none"
                placeholder={t("type your review here")}
                value={reviewText}
                onChange={(e) => {
                  setReviewText(e.target.value);
                  if (validationError) setValidationError(null);
                }}
              />
            </div>

            {validationError && (
              <div className="text-xs font-semibold text-red-500 bg-red-500/10 border border-red-500/30 rounded-lg px-3 py-2">
                {validationError}
              </div>
            )}

            <div className="w-full flex flex-wrap items-center gap-2 justify-between pt-1">
              {hasWrittenReview && existingReview ? (
                <button
                  type="button"
                  disabled={isPending}
                  onClick={() => {
                    handleDeleteReview(existingReview.id);
                    setOpen(false);
                  }}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-red-500/35 bg-red-500/10 text-red-500 hover:bg-red-500 hover:text-white text-xs font-bold cursor-pointer transition-colors disabled:opacity-60 disabled:cursor-not-allowed"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Delete Review</span>
                </button>
              ) : (
                <span className="text-[11px] text-foreground/50">
                  Both rating &amp; review text are required
                </span>
              )}

              <button
                type="submit"
                disabled={isPending}
                className={cn(
                  "px-5 py-2 rounded-xl font-extrabold text-sm transition-all cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed",
                  reviewRating >= 1 && reviewText.trim().length > 0
                    ? "bg-primary text-black shadow-[0_0_12px_rgba(36,248,156,0.35)] hover:brightness-105"
                    : "bg-foreground/15 text-foreground/55 hover:bg-foreground/20"
                )}
              >
                {hasWrittenReview ? "Update Review" : "Submit Review"}
              </button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default ProductReviewModal;
