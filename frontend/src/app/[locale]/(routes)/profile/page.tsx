"use client";
import ProductCard from "@/components/ProductCard";
import Breadcrumb from "@/components/ui/Breadcrumb";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { useAuth } from "@/context/AuthContext";
import { useCustomToast } from "@/context/CustomToastContext";
import { useApiMutation } from "@/hooks/useApiMutation";
import useApiQuery from "@/hooks/useApiQuery";
import { Link, useRouter } from "@/i18n/navigation";
import { calcPrice, cn } from "@/lib/utils";
import { MyReview, Product, User } from "@/types/types";
import { AnimatePresence, motion } from "framer-motion";
import {
  Calendar,
  Check,
  Clock,
  Heart,
  LogOut,
  MessageSquareText,
  Package,
  Pencil,
  ShoppingCart,
  Star,
  Trash2,
  X,
} from "lucide-react";
import { useTranslations } from "next-intl";
import Image from "next/image";
import { useSearchParams } from "next/navigation";
import React, { useEffect, useState } from "react";

// eslint-disable-next-line
function timeAgo(date: Date, t: (key: string, values?: any) => string): string {
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffMinutes = Math.floor(diffMs / (1000 * 60));
  const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

  if (diffMinutes <= 1) return t("justNow");
  if (diffMinutes < 60) return t("minutesAgo", { count: diffMinutes });
  if (diffHours < 24) return t("hoursAgo", { count: diffHours });
  return t("daysAgo", { count: diffDays });
}

const Profile = () => {
  const [favourites, setFavourites] = useState<Product[]>([]);
  const [isEditing, setIsEditing] = useState(false);
  const [myReviews, setMyReviews] = useState<MyReview[]>([]);
  const [selectedReview, setSelectedReview] = useState<MyReview | null>(null);
  const [reviewDialogOpen, setReviewDialogOpen] = useState(false);
  const [isEditingReview, setIsEditingReview] = useState(false);
  const [reviewValue, setReviewValue] = useState("");
  const [reviewRatingValue, setReviewRatingValue] = useState(5);
  const [favouriteToRemove, setFavouriteToRemove] = useState<Product | null>(
    null
  );
  const [reviewToDelete, setReviewToDelete] = useState<MyReview | null>(null);
  const [name, setName] = useState("");

  const t = useTranslations("Profile");
  const toastT = useTranslations("Toast");
  const router = useRouter();
  const { requestLogout } = useAuth();
  const { showToast } = useCustomToast();
  const searchParams = useSearchParams();
  const mode = searchParams.get("mode");
  const [selected, setSelected] = useState<"favourites" | "myReviews">(
    mode === "myReviews" ? "myReviews" : "favourites"
  );

  useEffect(() => {
    if (mode === "myReviews" || mode === "favourites") {
      setSelected(mode);
    }
  }, [mode]);

  const { mutate: updateUser, isPending: savingName } = useApiMutation<
    User,
    { name: string }
  >("/user/update", "put");

  const { mutate: deleteFavouriteMutation, isPending: removingFav } =
    useApiMutation<{ message: string }, { id: number }>(
      ({ id }) => `/user/favourite/${id}`,
      "delete"
    );

  const { mutate: deleteMyReviewMutation, isPending: deletingReview } =
    useApiMutation<{ message: string }, { id: number }>(
      ({ id }) => `/sneakers/product/review/${id}`,
      "delete"
    );

  const { mutate: editMyReviewMutation, isPending: savingReview } =
    useApiMutation<
      { message: string },
      { id: number; review: string; rating: number }
    >(({ id }) => `/user/review/${id}`, "put");

  const {
    data: user,
    isLoading,
    refetch,
  } = useApiQuery<User>("/user/me", { key: ["User"] });

  const {
    data: favouritesData,
    isLoading: favouritesLoading,
    refetch: refetchFavourites,
  } = useApiQuery<{ data: Product[] }>("/user/favourites", {
    key: ["Favourites"],
    enabled: Boolean(user?.user?.id),
  });

  const {
    data: myReviewsData,
    isLoading: myReviewsLoading,
    refetch: refetchMyReviews,
  } = useApiQuery<MyReview[]>("/user/myReviews", {
    key: ["MyReviews"],
    enabled: Boolean(user?.user?.id),
  });

  useEffect(() => {
    if (!isLoading && !user) {
      router.push("/auth?mode=signin");
    }
  }, [isLoading, user, router]);

  useEffect(() => {
    if (user?.user?.name) setName(user.user.name);
  }, [user]);

  useEffect(() => {
    if (favouritesData) setFavourites(favouritesData.data);
    if (myReviewsData) setMyReviews(myReviewsData);
  }, [favouritesData, myReviewsData]);

  if (isLoading || (user && (favouritesLoading || myReviewsLoading))) {
    return (
      <div className="lg:px-[60px] md:px-[40px] sm:px-[30px] px-[20px] pt-6 pb-16 min-h-[calc(100svh-152px)] flex flex-col gap-6 animate-pulse">
        <div className="h-7 w-40 rounded-lg bg-foreground/10" />
        <div className="h-36 rounded-3xl bg-varWhite border border-primary/25" />
        <div className="h-11 w-64 rounded-xl bg-varWhite border border-foreground/10" />
        <div className="grid lg:grid-cols-4 md:grid-cols-3 grid-cols-2 gap-4">
          {[1, 2, 3, 4].map((i) => (
            <div
              key={i}
              className="h-60 rounded-2xl bg-varWhite border border-foreground/10"
            />
          ))}
        </div>
      </div>
    );
  }

  if (!user) return null;

  const profileInitials = (user.user.name || user.user.email || "U")
    .split(" ")
    .map((l) => l[0]?.toUpperCase())
    .filter(Boolean)
    .slice(0, 2)
    .join("");

  const handleSaveName = () => {
    const trimmed = name.trim();
    if (!trimmed) {
      showToast("warning", toastT("Warning"), "Name cannot be empty.");
      return;
    }
    if (trimmed === user.user.name) {
      setIsEditing(false);
      return;
    }
    updateUser(
      { name: trimmed },
      {
        onSuccess: (data: User) => {
          setName(data.user.name);
          setIsEditing(false);
          refetch();
          showToast(
            "success",
            toastT("Success"),
            toastT("Your profile has been updated")
          );
        },
      }
    );
  };

  const handleConfirmRemoveFavourite = () => {
    if (!favouriteToRemove || removingFav) return;
    const targetId = favouriteToRemove.id;
    const prevFavourites = favourites;

    // Optimistically remove favourite and close modal immediately
    setFavourites((prev) => prev.filter((f) => f.id !== targetId));
    setFavouriteToRemove(null);

    deleteFavouriteMutation(
      { id: targetId },
      {
        onSuccess: () => {
          showToast(
            "success",
            toastT("Success"),
            "Removed from your favourites."
          );
          refetchFavourites();
        },
        onError: (err) => {
          setFavourites(prevFavourites);
          showToast("error", toastT("Error"), toastT("Internal server error"));
          console.error("favourite error", err.message);
        },
      }
    );
  };

  const handleConfirmDeleteReview = () => {
    if (!reviewToDelete || deletingReview) return;
    const targetId = reviewToDelete.id;
    const prevReviews = myReviews;

    // Optimistically remove review and close modals immediately
    setMyReviews((prev) => prev.filter((r) => r.id !== targetId));
    setReviewToDelete(null);
    if (selectedReview?.id === targetId) {
      setReviewDialogOpen(false);
      setSelectedReview(null);
    }

    deleteMyReviewMutation(
      { id: targetId },
      {
        onSuccess: () => {
          showToast(
            "success",
            toastT("Success"),
            toastT("Deleted Successfully")
          );
          refetchMyReviews();
        },
        onError: (err) => {
          setMyReviews(prevReviews);
          showToast("error", toastT("Error"), toastT("Internal server error"));
          console.error("review delete error", err.message);
        },
      }
    );
  };

  const handleEditReview = (reviewId?: number) => {
    if (!reviewId || savingReview) return;
    const trimmed = reviewValue.trim();
    if (!trimmed) {
      showToast("warning", toastT("Warning"), "Review text cannot be empty.");
      return;
    }
    if (reviewRatingValue < 1 || reviewRatingValue > 5) {
      showToast("warning", toastT("Warning"), "Please select 1 to 5 stars.");
      return;
    }

    const prevReviews = myReviews;
    // Optimistically update review text & rating immediately
    setMyReviews((prev) =>
      prev.map((r) =>
        r.id === reviewId
          ? { ...r, review: trimmed, rating: reviewRatingValue }
          : r
      )
    );
    setIsEditingReview(false);
    setReviewDialogOpen(false);
    setSelectedReview(null);

    editMyReviewMutation(
      { id: reviewId, review: trimmed, rating: reviewRatingValue },
      {
        onSuccess: () => {
          showToast(
            "success",
            toastT("Success"),
            toastT("Edited Successfully")
          );
          refetchMyReviews();
        },
        onError: (err) => {
          setMyReviews(prevReviews);
          showToast("error", toastT("Error"), toastT("Internal server error"));
          console.error("review edit error", err.message);
        },
      }
    );
  };

  return (
    <div className="lg:px-[60px] md:px-[40px] sm:px-[30px] px-[20px] pt-4 pb-20 min-h-[calc(100svh-76px)]">
      <Breadcrumb items={[{ label: t("Profile") }]} />

      {/* Profile Hero Header Card */}
      <motion.section
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
        className="mt-5 rounded-3xl border border-primary/35 bg-gradient-to-br from-primary/14 via-varWhite to-varWhite p-5 sm:p-7 shadow-sm flex flex-col lg:flex-row lg:items-center justify-between gap-6"
      >
        <div className="flex items-center gap-4 sm:gap-5 min-w-0">
          <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl bg-primary text-black flex items-center justify-center font-extrabold text-2xl sm:text-3xl shadow-[0_0_20px_rgba(36,248,156,0.35)] shrink-0">
            {profileInitials}
          </div>

          <div className="flex flex-col gap-1 min-w-0 flex-1">
            {isEditing ? (
              <div className="flex flex-wrap items-center gap-2">
                <input
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") handleSaveName();
                    if (e.key === "Escape") {
                      setName(user.user.name || "");
                      setIsEditing(false);
                    }
                  }}
                  autoFocus
                  className="h-9 px-3 rounded-lg border border-primary bg-background text-base sm:text-lg font-bold focus:outline-none max-w-[240px]"
                  placeholder="Your display name"
                />
                <button
                  type="button"
                  disabled={savingName}
                  onClick={handleSaveName}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-primary text-black text-xs font-bold cursor-pointer disabled:opacity-60"
                >
                  <Check className="w-3.5 h-3.5" />
                  <span>{savingName ? "Saving..." : t("Save")}</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setName(user.user.name || "");
                    setIsEditing(false);
                  }}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-foreground/15 text-xs font-semibold hover:bg-foreground/5 cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                  <span>{t("Cancel")}</span>
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-2.5 flex-wrap">
                <h1 className="text-xl sm:text-3xl font-extrabold truncate">
                  {user.user.name || "Sneaker Member"}
                </h1>
                <button
                  type="button"
                  onClick={() => setIsEditing(true)}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-primary/40 bg-varWhite hover:bg-primary hover:text-black text-xs font-semibold transition-colors cursor-pointer"
                >
                  <Pencil className="w-3.5 h-3.5" />
                  <span>{t("Edit Name")}</span>
                </button>
              </div>
            )}

            <p className="text-xs sm:text-sm text-foreground/65 truncate">
              {user.user.email}
            </p>

            {/* Quick Account Stats */}
            <div className="flex flex-wrap items-center gap-2 pt-2">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-varWhite border border-foreground/10 text-xs font-semibold">
                <Heart className="w-3.5 h-3.5 text-primary fill-primary" />
                <span>{favourites.length} Favourites</span>
              </span>
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-varWhite border border-foreground/10 text-xs font-semibold">
                <MessageSquareText className="w-3.5 h-3.5 text-primary" />
                <span>{myReviews.length} Reviews</span>
              </span>
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <Link
            href="/ordering"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-foreground/15 bg-varWhite hover:border-primary text-sm font-semibold transition-colors"
          >
            <Package className="w-4 h-4 text-primary" />
            <span>My Orders</span>
          </Link>
          <Link
            href="/cart"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-primary text-black font-bold text-sm shadow-[0_0_14px_rgba(36,248,156,0.35)] hover:brightness-105 transition-all"
          >
            <ShoppingCart className="w-4 h-4" />
            <span>{t("Go to the Cart")}</span>
          </Link>
          <button
            type="button"
            onClick={requestLogout}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-red-500/35 bg-red-500/10 text-red-500 hover:bg-red-500 hover:text-white text-sm font-bold transition-colors cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            <span>Logout</span>
          </button>
        </div>
      </motion.section>

      {/* Segmented Tabs (works on all screen sizes) */}
      <div className="mt-6 inline-flex p-1 rounded-xl bg-varWhite border border-foreground/10 shadow-xs">
        <button
          type="button"
          onClick={() => {
            setSelected("favourites");
            router.push("/profile?mode=favourites");
          }}
          className={cn(
            "inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-bold transition-all cursor-pointer",
            selected === "favourites"
              ? "bg-primary text-black shadow-[0_0_12px_rgba(36,248,156,0.35)]"
              : "text-foreground/70 hover:text-foreground"
          )}
        >
          <Heart className="w-4 h-4" />
          <span>{t("Favourites")}</span>
          <span
            className={cn(
              "px-1.5 py-0.5 rounded-full text-[11px] font-bold",
              selected === "favourites"
                ? "bg-black/15 text-black"
                : "bg-foreground/10 text-foreground/70"
            )}
          >
            {favourites.length}
          </span>
        </button>

        <button
          type="button"
          onClick={() => {
            setSelected("myReviews");
            router.push("/profile?mode=myReviews");
          }}
          className={cn(
            "inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-bold transition-all cursor-pointer",
            selected === "myReviews"
              ? "bg-primary text-black shadow-[0_0_12px_rgba(36,248,156,0.35)]"
              : "text-foreground/70 hover:text-foreground"
          )}
        >
          <MessageSquareText className="w-4 h-4" />
          <span>{t("My Reviews")}</span>
          <span
            className={cn(
              "px-1.5 py-0.5 rounded-full text-[11px] font-bold",
              selected === "myReviews"
                ? "bg-black/15 text-black"
                : "bg-foreground/10 text-foreground/70"
            )}
          >
            {myReviews.length}
          </span>
        </button>
      </div>

      {/* Tab Content */}
      <AnimatePresence mode="wait">
        {selected === "favourites" ? (
          <motion.section
            key="favourites"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.2 }}
            className="mt-6"
          >
            {favourites.length > 0 ? (
              <div className="grid lg:grid-cols-4 md:grid-cols-3 grid-cols-2 md:gap-6 gap-3">
                {favourites.map((f: Product) => (
                  <div className="relative group" key={f.id}>
                    <ProductCard noAnimatedButtons={true} product={f} />

                    <button
                      type="button"
                      aria-label={`Remove ${f.title} from favourites`}
                      onClick={() => setFavouriteToRemove(f)}
                      className={cn(
                        "absolute top-2.5 right-2.5 z-40 w-8 h-8 rounded-full bg-varWhite/95 border border-red-500/40 text-red-500 hover:bg-red-500 hover:text-white shadow-md flex items-center justify-center transition-all cursor-pointer",
                        f.discount_type ? "sm:right-14 top-12 sm:top-2.5" : ""
                      )}
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            ) : (
              <div className="py-16 px-6 rounded-3xl border border-dashed border-primary/40 bg-varWhite/60 flex flex-col items-center text-center gap-3">
                <div className="w-16 h-16 rounded-2xl bg-primary/15 border border-primary/35 flex items-center justify-center">
                  <Heart className="w-8 h-8 text-primary" />
                </div>
                <h2 className="text-xl font-extrabold">
                  {t("No Favourites Yet")}
                </h2>
                <p className="text-sm text-foreground/65 max-w-sm">
                  Tap the heart icon on any sneaker while browsing to save your
                  favourite picks here.
                </p>
                <Link
                  href="/shop"
                  className="mt-1 px-5 py-2.5 rounded-xl bg-primary text-black font-bold text-sm shadow-[0_0_12px_rgba(36,248,156,0.35)]"
                >
                  Explore Shop
                </Link>
              </div>
            )}
          </motion.section>
        ) : (
          <motion.section
            key="myReviews"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.2 }}
            className="mt-6"
          >
            {myReviews.length > 0 ? (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                {myReviews.map((item: MyReview) => {
                  const createdAt = new Date(item.created_at);
                  const unitPrice = calcPrice(
                    Number(item.product.price),
                    Number(item.product.discount_value),
                    item.product.discount_type
                  );

                  return (
                    <article
                      key={item.id}
                      className="rounded-2xl border border-foreground/12 bg-varWhite p-4 sm:p-5 shadow-xs hover:border-primary/45 transition-colors flex flex-col gap-3"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <Link
                          href={`/shop/${item.product.id}`}
                          className="flex items-center gap-3 min-w-0 group"
                        >
                          <div className="w-16 h-16 rounded-xl border border-primary/30 bg-background/60 relative shrink-0 overflow-hidden">
                            <Image
                              src="/sneakers.png"
                              alt={item.product.title}
                              fill
                              className="object-contain p-1 group-hover:scale-105 transition-transform"
                            />
                          </div>
                          <div className="min-w-0">
                            <h3 className="font-extrabold text-base sm:text-lg group-hover:text-primary transition-colors truncate">
                              {item.product.title}
                            </h3>
                            <div className="flex items-center gap-2 mt-0.5">
                              <span className="text-xs font-bold text-primary">
                                ${unitPrice.toFixed(2)}
                              </span>
                              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-background border border-foreground/10 text-[11px] font-bold">
                                {Number(item.rating).toFixed(1)}
                                <Star className="w-3 h-3 text-yellow-400 fill-yellow-400" />
                              </span>
                            </div>
                          </div>
                        </Link>

                        <div className="flex items-center gap-1.5 shrink-0">
                          <button
                            type="button"
                            aria-label="Edit review"
                            onClick={() => {
                              setSelectedReview(item);
                              setReviewValue(item.review);
                              setReviewRatingValue(item.rating || 5);
                              setIsEditingReview(true);
                              setReviewDialogOpen(true);
                            }}
                            className="w-8 h-8 rounded-lg border border-foreground/15 hover:border-primary hover:text-primary flex items-center justify-center cursor-pointer transition-colors"
                          >
                            <Pencil className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            aria-label="Delete review"
                            onClick={() => setReviewToDelete(item)}
                            className="w-8 h-8 rounded-lg border border-red-500/30 bg-red-500/10 text-red-500 hover:bg-red-500 hover:text-white flex items-center justify-center cursor-pointer transition-colors"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => {
                          setSelectedReview(item);
                          setReviewValue(item.review);
                          setReviewRatingValue(item.rating || 5);
                          setIsEditingReview(false);
                          setReviewDialogOpen(true);
                        }}
                        className="text-left p-3.5 rounded-xl bg-background/70 border border-foreground/8 hover:border-primary/35 transition-colors cursor-pointer"
                      >
                        <p className="text-sm text-foreground/85 leading-relaxed line-clamp-3">
                          &ldquo;{item.review}&rdquo;
                        </p>
                      </button>

                      <div className="flex items-center justify-between text-xs text-foreground/55 pt-1">
                        <span className="inline-flex items-center gap-1.5">
                          <Calendar className="w-3.5 h-3.5 text-primary" />
                          {createdAt.toLocaleDateString()}
                        </span>
                        <span className="inline-flex items-center gap-1.5">
                          <Clock className="w-3.5 h-3.5 text-primary" />
                          {timeAgo(createdAt, t)}
                        </span>
                      </div>
                    </article>
                  );
                })}
              </div>
            ) : (
              <div className="py-16 px-6 rounded-3xl border border-dashed border-primary/40 bg-varWhite/60 flex flex-col items-center text-center gap-3">
                <div className="w-16 h-16 rounded-2xl bg-primary/15 border border-primary/35 flex items-center justify-center">
                  <MessageSquareText className="w-8 h-8 text-primary" />
                </div>
                <h2 className="text-xl font-extrabold">{t("No Reviews yet")}</h2>
                <p className="text-sm text-foreground/65 max-w-sm">
                  Share your thoughts and star ratings on sneakers you&apos;ve
                  tried — they&apos;ll appear here for easy editing.
                </p>
                <Link
                  href="/shop"
                  className="mt-1 px-5 py-2.5 rounded-xl bg-primary text-black font-bold text-sm shadow-[0_0_12px_rgba(36,248,156,0.35)]"
                >
                  Browse Sneakers
                </Link>
              </div>
            )}
          </motion.section>
        )}
      </AnimatePresence>

      {/* Rich Remove Favourite Confirmation Modal */}
      <Dialog
        open={Boolean(favouriteToRemove)}
        onOpenChange={(open) => {
          if (!open) setFavouriteToRemove(null);
        }}
      >
        <DialogContent className="!max-w-md !w-[90vw] p-6 rounded-2xl bg-varWhite border border-red-500/35 shadow-2xl">
          <DialogTitle className="text-xl font-extrabold flex items-center gap-2">
            <Trash2 className="w-5 h-5 text-red-500" />
            <span>Remove from Favourites?</span>
          </DialogTitle>

          {favouriteToRemove && (
            <div className="flex items-center gap-4 p-3.5 rounded-xl border border-foreground/12 bg-background/60">
              <div className="w-20 h-20 rounded-xl border border-primary/35 bg-varWhite relative shrink-0 overflow-hidden">
                <Image
                  src="/sneakers.png"
                  alt={favouriteToRemove.title}
                  fill
                  className="object-contain p-1.5"
                />
              </div>
              <div className="min-w-0 flex-1 flex flex-col gap-1">
                <h3 className="font-extrabold text-base truncate">
                  {favouriteToRemove.title}
                </h3>
                <div className="flex items-baseline gap-2">
                  <span className="text-lg font-black text-foreground">
                    $
                    {calcPrice(
                      Number(favouriteToRemove.price),
                      Number(favouriteToRemove.discount_value),
                      favouriteToRemove.discount_type
                    ).toFixed(2)}
                  </span>
                  {favouriteToRemove.discount_type && (
                    <span className="text-xs line-through text-foreground/45">
                      ${Number(favouriteToRemove.price).toFixed(2)}
                    </span>
                  )}
                </div>
                <div className="flex flex-wrap gap-1.5 text-[11px] font-semibold">
                  {favouriteToRemove.gender && (
                    <span className="px-2 py-0.5 rounded bg-primary/15 capitalize">
                      {favouriteToRemove.gender}
                    </span>
                  )}
                  {Array.isArray(favouriteToRemove.size) &&
                    favouriteToRemove.size.length > 0 && (
                      <span className="px-2 py-0.5 rounded bg-varWhite border border-foreground/10">
                        {favouriteToRemove.size.join(", ")}
                      </span>
                    )}
                </div>
              </div>
            </div>
          )}

          <p className="text-xs text-foreground/65">
            This sneaker will be removed from your saved list. You can always
            like it again anytime from the shop.
          </p>

          <div className="grid grid-cols-2 gap-2.5 pt-1">
            <button
              type="button"
              disabled={removingFav}
              onClick={() => setFavouriteToRemove(null)}
              className="py-2.5 px-4 rounded-xl border border-foreground/15 hover:bg-foreground/5 text-sm font-semibold cursor-pointer"
            >
              Keep Favourite
            </button>
            <button
              type="button"
              disabled={removingFav}
              onClick={handleConfirmRemoveFavourite}
              className="py-2.5 px-4 rounded-xl bg-red-500 hover:bg-red-600 text-white text-sm font-bold shadow-[0_0_12px_rgba(239,68,68,0.3)] cursor-pointer disabled:opacity-60"
            >
              {removingFav ? "Removing..." : "Remove"}
            </button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Rich Delete Review Confirmation Modal */}
      <Dialog
        open={Boolean(reviewToDelete)}
        onOpenChange={(open) => {
          if (!open) setReviewToDelete(null);
        }}
      >
        <DialogContent className="!max-w-md !w-[90vw] p-6 rounded-2xl bg-varWhite border border-red-500/35 shadow-2xl">
          <DialogTitle className="text-xl font-extrabold flex items-center gap-2">
            <Trash2 className="w-5 h-5 text-red-500" />
            <span>Delete this review?</span>
          </DialogTitle>

          {reviewToDelete && (
            <div className="p-3.5 rounded-xl border border-foreground/12 bg-background/60 flex flex-col gap-2">
              <div className="flex items-center justify-between gap-2">
                <div className="font-bold text-sm text-primary">
                  {reviewToDelete.product.title}
                </div>
                <span className="inline-flex items-center gap-1 text-xs font-bold">
                  {Number(reviewToDelete.rating).toFixed(1)}
                  <Star className="w-3.5 h-3.5 text-yellow-400 fill-yellow-400" />
                </span>
              </div>
              <p className="text-xs sm:text-sm text-foreground/80 line-clamp-3">
                &ldquo;{reviewToDelete.review}&rdquo;
              </p>
            </div>
          )}

          <div className="grid grid-cols-2 gap-2.5 pt-1">
            <button
              type="button"
              disabled={deletingReview}
              onClick={() => setReviewToDelete(null)}
              className="py-2.5 px-4 rounded-xl border border-foreground/15 hover:bg-foreground/5 text-sm font-semibold cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="button"
              disabled={deletingReview}
              onClick={handleConfirmDeleteReview}
              className="py-2.5 px-4 rounded-xl bg-red-500 hover:bg-red-600 text-white text-sm font-bold cursor-pointer disabled:opacity-60"
            >
              {deletingReview ? "Deleting..." : "Delete Review"}
            </button>
          </div>
        </DialogContent>
      </Dialog>

      {/* View / Edit Review Modal (with star rating editor!) */}
      <Dialog
        open={reviewDialogOpen}
        onOpenChange={(open) => {
          setReviewDialogOpen(open);
          if (!open) {
            setIsEditingReview(false);
            setSelectedReview(null);
            setReviewValue("");
          }
        }}
      >
        <DialogContent className="!w-[90vw] !max-w-lg p-6 rounded-2xl bg-varWhite border border-primary/40 shadow-2xl">
          <DialogTitle className="text-xl font-extrabold flex items-center gap-2">
            <MessageSquareText className="w-5 h-5 text-primary" />
            <span className="truncate">
              {selectedReview?.product.title || "My Review"}
            </span>
          </DialogTitle>

          {isEditingReview ? (
            <div className="flex flex-col gap-3">
              <div className="p-3 rounded-xl border border-foreground/12 bg-background/60 flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-foreground/75">
                  Your Rating
                </span>
                <div className="flex items-center gap-1">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setReviewRatingValue(star)}
                      className="p-0.5 cursor-pointer hover:scale-110 transition-transform"
                    >
                      <Star
                        className={cn(
                          "w-6 h-6 transition-colors",
                          reviewRatingValue >= star
                            ? "text-yellow-400 fill-yellow-400"
                            : "text-foreground/25"
                        )}
                      />
                    </button>
                  ))}
                </div>
              </div>
              <textarea
                value={reviewValue}
                onChange={(e) => setReviewValue(e.target.value)}
                rows={5}
                placeholder="Update your review..."
                className="w-full rounded-xl border border-primary/50 focus:border-primary bg-background/60 p-3.5 text-sm resize-none focus:outline-none"
              />
            </div>
          ) : (
            <div className="flex flex-col gap-2.5">
              <div className="inline-flex items-center gap-1.5 text-xs font-bold">
                <span>Rating:</span>
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-background border border-foreground/10">
                  {Number(selectedReview?.rating ?? 0).toFixed(1)}
                  <Star className="w-3.5 h-3.5 text-yellow-400 fill-yellow-400" />
                </span>
              </div>
              <div className="rounded-xl border border-foreground/12 bg-background/60 p-4 text-sm leading-relaxed text-foreground/85">
                &ldquo;{selectedReview?.review}&rdquo;
              </div>
            </div>
          )}

          <div className="flex items-center justify-between gap-2 pt-1">
            <button
              type="button"
              onClick={() => setReviewDialogOpen(false)}
              className="px-4 py-2 rounded-xl border border-foreground/15 hover:bg-foreground/5 text-sm font-semibold cursor-pointer"
            >
              {t("Close")}
            </button>

            <div className="flex items-center gap-2">
              {isEditingReview ? (
                <>
                  <button
                    type="button"
                    onClick={() => {
                      setIsEditingReview(false);
                      setReviewValue(selectedReview?.review || "");
                      setReviewRatingValue(selectedReview?.rating || 5);
                    }}
                    className="px-3.5 py-2 rounded-xl border border-foreground/15 text-sm font-semibold cursor-pointer"
                  >
                    {t("Cancel")}
                  </button>
                  <button
                    type="button"
                    disabled={savingReview}
                    onClick={() => handleEditReview(selectedReview?.id)}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-primary text-black font-bold text-sm shadow-[0_0_12px_rgba(36,248,156,0.35)] cursor-pointer disabled:opacity-60"
                  >
                    <Check className="w-4 h-4" />
                    <span>{savingReview ? "Saving..." : t("Save")}</span>
                  </button>
                </>
              ) : (
                <>
                  <button
                    type="button"
                    onClick={() => {
                      if (selectedReview) {
                        setReviewToDelete(selectedReview);
                      }
                    }}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-red-500/12 border border-red-500/35 text-red-500 hover:bg-red-500 hover:text-white text-sm font-bold cursor-pointer transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                    <span>{t("Delete")}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setReviewValue(selectedReview?.review || "");
                      setReviewRatingValue(selectedReview?.rating || 5);
                      setIsEditingReview(true);
                    }}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-primary text-black font-bold text-sm cursor-pointer"
                  >
                    <Pencil className="w-4 h-4" />
                    <span>{t("Edit")}</span>
                  </button>
                </>
              )}
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default Profile;
