"use client";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import Breadcrumb from "@/components/ui/Breadcrumb";
import { Link, useRouter } from "@/i18n/navigation";
import {
  ArrowRight,
  Heart,
  PackageOpen,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Trash2,
  Truck,
} from "lucide-react";
import { useTranslations } from "next-intl";
import Image from "next/image";
import React, { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  InCartProducts,
  ProductIdClientMutateProps,
  ResponseProps,
} from "@/types/types";
import useApiQuery from "@/hooks/useApiQuery";
import { useApiMutation } from "@/hooks/useApiMutation";
import { useCustomToast } from "@/context/CustomToastContext";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import AddToCartComponent from "@/components/AddToCartComponent";
import { calcPrice, cn } from "@/lib/utils";
import { useCheckoutContext } from "@/context/CheckoutContext";
import { formatColorLabel, getColorMeta } from "@/utils/colorPalette";

const CartClient = () => {
  const [onCartProducts, setOnCartProducts] = useState<InCartProducts[]>([]);
  const [selected, setSelected] = useState<number[]>([]);
  const [pendingLikeIds, setPendingLikeIds] = useState<Record<number, boolean>>(
    {}
  );
  const [pendingQtyIds, setPendingQtyIds] = useState<Record<number, boolean>>(
    {}
  );
  const [pendingDeleteIds, setPendingDeleteIds] = useState<
    Record<number, boolean>
  >({});
  const hasInitializedSelection = useRef(false);

  const router = useRouter();
  const { setCartItems } = useCheckoutContext();
  const { showToast } = useCustomToast();
  const toastT = useTranslations("Toast");
  const t = useTranslations("cart");

  const {
    data,
    isLoading: onCartProductsLoading,
    isError,
    refetch,
  } = useApiQuery<InCartProducts[]>("/sneakers/products/cart", {
    key: ["onCartProducts"],
  });

  const { mutate: removeFromCart } = useApiMutation<
    { message: string },
    { id: number }
  >(({ id }) => `/user/onCartProduct/${id}`, "delete");

  const { mutate: likeProduct } = useApiMutation<
    { message: string },
    { id: number }
  >("/sneakers/product/likeUnlike", "post");

  const { mutate: addToCart } = useApiMutation<
    ResponseProps,
    ProductIdClientMutateProps
  >("/sneakers/product/addtocart", "post");

  // Select ALL existing cart products by default when the user arrives on the Cart page
  useEffect(() => {
    if (data) {
      setOnCartProducts(data);
      if (!hasInitializedSelection.current) {
        setSelected(data.map((p) => p.id));
        hasInitializedSelection.current = true;
      } else {
        // Keep currently selected valid IDs
        setSelected((prev) =>
          prev.filter((id) => data.some((item) => item.id === id))
        );
      }
    }
  }, [data]);

  // Keep CheckoutContext and localStorage synced with selected items
  useEffect(() => {
    const selectedOnCartProducts = onCartProducts.filter((p) =>
      selected.includes(p.id)
    );
    localStorage.setItem(
      "cartItems",
      JSON.stringify(selectedOnCartProducts || [])
    );
    setCartItems(selectedOnCartProducts || []);
  }, [selected, onCartProducts, setCartItems]);

  const handleDelete = (id: number) => {
    if (pendingDeleteIds[id]) return;

    const prevProducts = onCartProducts;
    const prevSelected = selected;

    // Optimistically remove item from cart immediately
    setPendingDeleteIds((prev) => ({ ...prev, [id]: true }));
    setOnCartProducts((prev) => prev.filter((p) => p.id !== id));
    setSelected((prev) => prev.filter((selId) => selId !== id));

    removeFromCart(
      { id },
      {
        onSuccess: () => {
          showToast(
            "success",
            toastT("Success"),
            toastT("Deleted Successfully")
          );
          refetch();
        },
        onError: (err) => {
          setOnCartProducts(prevProducts);
          setSelected(prevSelected);
          showToast("error", toastT("Error"), toastT("Internal server error"));
          console.error("cart error", err.message);
        },
        onSettled: () => {
          setPendingDeleteIds((prev) => {
            const next = { ...prev };
            delete next[id];
            return next;
          });
        },
      }
    );
  };

  const handleLikeAction = (productId: number) => {
    if (pendingLikeIds[productId]) return;

    const prevProducts = onCartProducts;
    setPendingLikeIds((prev) => ({ ...prev, [productId]: true }));

    // Optimistically toggle heart state immediately
    setOnCartProducts((prev) =>
      prev.map((p) =>
        p.product.id === productId
          ? {
              ...p,
              product: { ...p.product, is_liked: !p.product.is_liked },
            }
          : p
      )
    );

    likeProduct(
      { id: productId },
      {
        onSuccess: (res) => {
          refetch();
          showToast(
            "success",
            toastT(
              res.message === "liked"
                ? "Liked successfully"
                : "Unliked successfully"
            )
          );
        },
        onError: (err) => {
          setOnCartProducts(prevProducts);
          showToast("error", toastT("Error"), toastT("Internal server error"));
          console.error("liking error", err.message);
        },
        onSettled: () => {
          setPendingLikeIds((prev) => {
            const next = { ...prev };
            delete next[productId];
            return next;
          });
        },
      }
    );
  };

  const handleAddToCart = (
    cartId: number,
    productId: number,
    newQuantity: number,
    size: string,
    color: string
  ) => {
    if (pendingQtyIds[cartId]) return;

    const prevProducts = onCartProducts;
    setPendingQtyIds((prev) => ({ ...prev, [cartId]: true }));
    setOnCartProducts((prev) =>
      prev.map((p) =>
        p.id === cartId
          ? {
              ...p,
              quantity: newQuantity,
            }
          : p
      )
    );

    addToCart(
      {
        id: productId,
        quantity: newQuantity,
        size,
        color,
      },
      {
        onError: (err) => {
          setOnCartProducts(prevProducts);
          showToast("error", toastT("Error"), toastT("Internal server error"));
          console.error("adding to cart error", err.message);
        },
        onSettled: () => {
          setPendingQtyIds((prev) => {
            const next = { ...prev };
            delete next[cartId];
            return next;
          });
        },
      }
    );
  };

  const allSelected =
    onCartProducts.length > 0 &&
    onCartProducts.every((p) => selected.includes(p.id));

  const selectedItems = onCartProducts.filter((p) => selected.includes(p.id));

  const totalNumberProducts = selectedItems.reduce(
    (acc, curr) => acc + curr.quantity,
    0
  );

  const originalSubtotal = selectedItems.reduce(
    (acc, curr) => acc + curr.quantity * Number(curr.product.price),
    0
  );

  const discountedTotal = selectedItems.reduce(
    (acc, curr) =>
      acc +
      curr.quantity *
        calcPrice(
          Number(curr.product.price),
          Number(curr.product.discount_value),
          curr.product.discount_type
        ),
    0
  );

  const totalSavings = Math.max(0, originalSubtotal - discountedTotal);

  const handleProceedToCheckout = () => {
    if (selectedItems.length === 0) {
      showToast(
        "warning",
        toastT("Warning"),
        "Please select at least one sneaker to proceed to checkout."
      );
      return;
    }
    router.push("/checkout");
  };

  return (
    <div className="lg:px-[60px] md:px-[40px] sm:px-[30px] px-[20px] pt-4 pb-28 md:pb-16 min-h-[calc(100vh-76px)]">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-6">
        <Breadcrumb items={[{ label: t("Cart") }]} />
        {!onCartProductsLoading && onCartProducts.length > 0 && (
          <Link
            href="/shop"
            className="text-xs sm:text-sm font-semibold text-primary hover:underline"
          >
            ← Continue Shopping
          </Link>
        )}
      </div>

      {/* Loading Skeleton State */}
      {onCartProductsLoading ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 animate-pulse">
          <div className="lg:col-span-8 flex flex-col gap-3">
            <div className="h-12 rounded-xl bg-varWhite border border-foreground/10" />
            {[1, 2, 3].map((i) => (
              <div
                key={i}
                className="h-32 rounded-2xl bg-varWhite border border-foreground/10"
              />
            ))}
          </div>
          <div className="lg:col-span-4 h-72 rounded-2xl bg-varWhite border border-primary/30" />
        </div>
      ) : isError ? (
        <div className="p-6 rounded-2xl border border-red-500/40 bg-red-500/10 flex flex-col sm:flex-row items-center justify-between gap-4">
          <span className="text-sm sm:text-base font-medium text-red-600 dark:text-red-400">
            Unable to load your shopping cart. Please try again.
          </span>
          <button
            type="button"
            onClick={() => refetch()}
            className="px-4 py-2 rounded-lg bg-primary text-black font-bold text-sm cursor-pointer"
          >
            Retry
          </button>
        </div>
      ) : onCartProducts.length === 0 ? (
        /* Polished Empty Cart State */
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          className="max-w-lg mx-auto my-10 p-8 sm:p-10 rounded-3xl border border-primary/30 bg-varWhite shadow-lg flex flex-col items-center text-center gap-4"
        >
          <div className="w-20 h-20 rounded-2xl bg-primary/15 border border-primary/35 flex items-center justify-center">
            <ShoppingBag className="w-10 h-10 text-primary" />
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold">
            Your cart is empty
          </h1>
          <p className="text-sm sm:text-base text-foreground/65 leading-relaxed">
            Looks like you haven&apos;t added any sneakers yet. Explore our
            collection to find your perfect fit and colorway.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <Link
              href="/shop"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-primary text-black font-extrabold text-sm shadow-[0_0_16px_rgba(36,248,156,0.4)] hover:brightness-105 transition-all"
            >
              <span>Browse Sneakers</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              href="/profile?mode=favourites"
              className="inline-flex items-center gap-2 px-5 py-3 rounded-xl border border-foreground/15 bg-background hover:border-primary text-sm font-semibold transition-colors"
            >
              <Heart className="w-4 h-4 text-primary" />
              <span>View Favourites</span>
            </Link>
          </div>
        </motion.div>
      ) : (
        /* Cart Items + Eye-Catching Sticky Order Summary */
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left Column: Select All Bar + Cart Item Cards */}
          <div className="lg:col-span-8 flex flex-col gap-3">
            <div className="rounded-xl border border-foreground/10 bg-varWhite px-4 py-3 flex items-center justify-between gap-2 shadow-xs">
              <Label
                htmlFor="allProducts"
                className="cursor-pointer text-sm sm:text-base font-semibold flex items-center gap-2.5"
              >
                <Checkbox
                  checked={allSelected}
                  onCheckedChange={(value) => {
                    if (value) setSelected(onCartProducts.map((p) => p.id));
                    else setSelected([]);
                  }}
                  id="allProducts"
                  className="rounded cursor-pointer"
                />
                <span>
                  {t("All products")} ({selectedItems.length}/
                  {onCartProducts.length} selected)
                </span>
              </Label>

              <span className="text-xs sm:text-sm font-medium text-foreground/65">
                {t("Products Number", { count: onCartProducts.length })}
              </span>
            </div>

            <AnimatePresence initial={false}>
              {onCartProducts.map((cart) => {
                const isSelected = selected.includes(cart.id);
                const unitPrice = calcPrice(
                  Number(cart.product.price),
                  Number(cart.product.discount_value),
                  cart.product.discount_type
                );
                const lineTotal = (unitPrice * cart.quantity).toFixed(2);
                const origLineTotal = (
                  Number(cart.product.price) * cart.quantity
                ).toFixed(2);
                const colorMeta = getColorMeta(cart.color);

                return (
                  <motion.div
                    key={cart.id}
                    layout
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.96 }}
                    transition={{ duration: 0.2 }}
                    className={cn(
                      "rounded-2xl border p-3.5 sm:p-4 bg-varWhite transition-all relative",
                      isSelected
                        ? "border-primary/60 shadow-[0_0_14px_rgba(36,248,156,0.12)]"
                        : "border-foreground/10 opacity-75"
                    )}
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                      {/* Checkbox + Thumbnail + Product Details */}
                      <div className="flex items-center gap-3 sm:gap-4 min-w-0">
                        <Checkbox
                          checked={isSelected}
                          onCheckedChange={(value) => {
                            if (value)
                              setSelected((prev) => [...prev, cart.id]);
                            else
                              setSelected((prev) =>
                                prev.filter((id) => id !== cart.id)
                              );
                          }}
                          id={`cart-${cart.id}`}
                          className="rounded cursor-pointer shrink-0"
                        />

                        <Link
                          href={`/shop/${cart.product.id}`}
                          className="w-20 h-20 sm:w-24 sm:h-24 shrink-0 rounded-xl border border-primary/35 bg-background/60 relative overflow-hidden group"
                        >
                          <Image
                            src="/sneakers.png"
                            alt={cart.product.title}
                            fill
                            className="object-contain p-1.5 group-hover:scale-105 transition-transform"
                          />
                          {cart.product.discount_type && (
                            <span className="absolute top-1 right-1 px-1.5 py-0.5 rounded-md bg-yellow-400 text-black text-[10px] font-extrabold">
                              -
                              {Number(cart.product.discount_value).toFixed(0)}
                              {cart.product.discount_type === "percentage"
                                ? "%"
                                : "$"}
                            </span>
                          )}
                        </Link>

                        <div className="flex flex-col gap-1.5 min-w-0">
                          <Link
                            href={`/shop/${cart.product.id}`}
                            className="text-base sm:text-lg font-extrabold hover:text-primary transition-colors truncate"
                          >
                            {cart.product.title}
                          </Link>

                          <div className="flex flex-wrap items-center gap-1.5 text-xs">
                            <span className="px-2 py-0.5 rounded-md bg-background border border-foreground/10 font-semibold">
                              {t("Size")}: {cart.size}
                            </span>
                            <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md bg-background border border-foreground/10 font-semibold">
                              <span
                                style={{ backgroundColor: colorMeta.hex }}
                                className="w-3 h-3 rounded-full border border-foreground/25"
                              />
                              <span>{formatColorLabel(cart.color)}</span>
                            </span>
                            {cart.product.gender && (
                              <span className="px-2 py-0.5 rounded-md bg-primary/15 text-foreground font-semibold capitalize">
                                {cart.product.gender}
                              </span>
                            )}
                          </div>

                          <div className="text-xs text-foreground/65 font-medium">
                            Unit price:{" "}
                            <strong className="text-foreground">
                              ${unitPrice.toFixed(2)}
                            </strong>
                            {cart.product.discount_type && (
                              <span className="ml-1.5 line-through text-foreground/40">
                                ${Number(cart.product.price).toFixed(2)}
                              </span>
                            )}
                          </div>
                        </div>
                      </div>

                      {/* Quantity Controls + Eye-Catching Line Total + Actions */}
                      <div className="flex items-center justify-between sm:justify-end gap-4 pl-7 sm:pl-0 pt-2 sm:pt-0 border-t sm:border-t-0 border-foreground/10">
                        <AddToCartComponent
                          cart={cart}
                          handleDelete={handleDelete}
                          handleAddToCart={handleAddToCart}
                          isPending={Boolean(
                            pendingQtyIds[cart.id] || pendingDeleteIds[cart.id]
                          )}
                          t={t}
                        />

                        {/* Eye-Catching Price Highlight Box */}
                        <div className="px-3 py-1.5 rounded-xl bg-primary/12 border border-primary/35 text-right min-w-[96px]">
                          <div className="text-[10px] font-bold uppercase tracking-wider text-foreground/55">
                            Subtotal
                          </div>
                          {cart.product.discount_type && (
                            <div className="text-xs line-through text-foreground/45 leading-none">
                              ${origLineTotal}
                            </div>
                          )}
                          <div className="text-xl sm:text-2xl font-black text-foreground tabular-nums">
                            ${lineTotal}
                          </div>
                        </div>

                        <div className="flex sm:flex-col items-center gap-1.5">
                          <motion.button
                            type="button"
                            disabled={Boolean(pendingLikeIds[cart.product.id])}
                            whileTap={{
                              scale: pendingLikeIds[cart.product.id] ? 1 : 0.88,
                            }}
                            onClick={() => handleLikeAction(cart.product.id)}
                            aria-label="Toggle favourite"
                            className="w-8 h-8 rounded-lg border border-foreground/10 hover:border-primary flex items-center justify-center cursor-pointer transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                          >
                            <Heart
                              className="w-4 h-4 text-primary"
                              fill={
                                cart.product.is_liked
                                  ? "#24f89c"
                                  : "transparent"
                              }
                            />
                          </motion.button>

                          <Dialog>
                            <DialogTrigger asChild>
                              <button
                                type="button"
                                disabled={Boolean(pendingDeleteIds[cart.id])}
                                aria-label="Remove item"
                                className="w-8 h-8 rounded-lg border border-red-500/25 text-red-500 hover:bg-red-500 hover:text-white flex items-center justify-center cursor-pointer transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </DialogTrigger>
                            <DialogContent
                              aria-describedby="confirm-cart-delete"
                              className="!max-w-md !w-[88vw] p-5 rounded-2xl bg-varWhite border border-primary/40"
                            >
                              <DialogTitle className="text-lg font-bold">
                                {t("Are you sure to delete?")}
                              </DialogTitle>
                              <p className="text-xs text-foreground/65">
                                Remove{" "}
                                <strong>{cart.product.title}</strong> (
                                {cart.size}, {formatColorLabel(cart.color)}) from
                                your cart?
                              </p>
                              <div className="w-full justify-end gap-2.5 flex items-center pt-2">
                                <DialogClose asChild>
                                  <button
                                    type="button"
                                    className="px-4 py-2 rounded-lg text-sm font-semibold border border-foreground/15 hover:bg-foreground/5 cursor-pointer"
                                  >
                                    {t("Cancel")}
                                  </button>
                                </DialogClose>
                                <DialogClose asChild>
                                  <button
                                    type="button"
                                    onClick={() => handleDelete(cart.id)}
                                    className="px-4 py-2 rounded-lg text-sm font-bold bg-red-500 text-white hover:bg-red-600 cursor-pointer"
                                  >
                                    {t("Delete")}
                                  </button>
                                </DialogClose>
                              </div>
                            </DialogContent>
                          </Dialog>
                        </div>
                      </div>
                    </div>
                  </motion.div>
                );
              })}
            </AnimatePresence>
          </div>

          {/* Right Column: Prominent Sticky Order Summary Card */}
          <aside className="lg:col-span-4 lg:sticky lg:top-24 rounded-2xl border-2 border-primary/50 bg-varWhite p-5 shadow-xl flex flex-col gap-4">
            <div className="flex items-center justify-between border-b border-foreground/10 pb-3">
              <h2 className="text-xl font-extrabold">{t("Your order")}</h2>
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-primary/15 text-xs font-bold">
                <PackageOpen className="w-3.5 h-3.5 text-primary" />
                {totalNumberProducts} {t("Products")}
              </span>
            </div>

            <div className="flex flex-col gap-2.5 text-sm">
              <div className="flex items-center justify-between text-foreground/75">
                <span>Selected items ({selectedItems.length})</span>
                <span className="font-semibold tabular-nums">
                  ${originalSubtotal.toFixed(2)}
                </span>
              </div>

              {totalSavings > 0 && (
                <div className="flex items-center justify-between text-emerald-500 font-semibold">
                  <span className="inline-flex items-center gap-1">
                    <Sparkles className="w-3.5 h-3.5" />
                    Sale savings
                  </span>
                  <span className="tabular-nums">
                    -${totalSavings.toFixed(2)}
                  </span>
                </div>
              )}

              <div className="flex items-center justify-between text-foreground/75">
                <span className="inline-flex items-center gap-1.5">
                  <Truck className="w-4 h-4 text-primary" />
                  Shipping
                </span>
                <span className="font-bold text-primary">FREE</span>
              </div>
            </div>

            {/* Eye-Catching Highlighted Total Banner */}
            <div className="rounded-xl border border-primary/50 bg-gradient-to-r from-primary/20 via-primary/10 to-primary/20 p-4 flex items-center justify-between">
              <div>
                <div className="text-xs font-bold uppercase tracking-wider text-foreground/65">
                  {t("Total")} Payable
                </div>
                <div className="text-[11px] text-foreground/55">
                  Taxes & shipping included
                </div>
              </div>
              <div className="text-3xl font-black text-foreground tabular-nums">
                ${discountedTotal.toFixed(2)}
              </div>
            </div>

            <button
              type="button"
              disabled={selectedItems.length === 0}
              onClick={handleProceedToCheckout}
              className={cn(
                "w-full py-3.5 px-4 rounded-xl font-extrabold text-base inline-flex items-center justify-center gap-2 transition-all",
                selectedItems.length === 0
                  ? "bg-foreground/15 text-foreground/40 cursor-not-allowed"
                  : "bg-primary text-black shadow-[0_0_18px_rgba(36,248,156,0.45)] hover:brightness-105 cursor-pointer"
              )}
            >
              <span>{t("To order")}</span>
              <ArrowRight className="w-4 h-4 stroke-[2.5]" />
            </button>

            <div className="flex items-center justify-center gap-1.5 text-xs text-foreground/55">
              <ShieldCheck className="w-4 h-4 text-primary" />
              <span>Secure checkout · 30-day money-back guarantee</span>
            </div>
          </aside>
        </div>
      )}

      {/* Mobile Sticky Bottom Checkout Bar */}
      {!onCartProductsLoading && onCartProducts.length > 0 && (
        <div className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-varWhite/95 backdrop-blur-md border-t border-primary/40 px-4 py-3 shadow-2xl flex items-center justify-between gap-3">
          <div>
            <div className="text-[11px] font-semibold text-foreground/60">
              {totalNumberProducts} {t("Products")} · {t("Total")}
            </div>
            <div className="text-2xl font-black text-foreground tabular-nums">
              ${discountedTotal.toFixed(2)}
            </div>
          </div>
          <button
            type="button"
            disabled={selectedItems.length === 0}
            onClick={handleProceedToCheckout}
            className={cn(
              "px-6 py-3 rounded-xl font-extrabold text-sm inline-flex items-center gap-2",
              selectedItems.length === 0
                ? "bg-foreground/15 text-foreground/40 cursor-not-allowed"
                : "bg-primary text-black shadow-[0_0_14px_rgba(36,248,156,0.4)] cursor-pointer"
            )}
          >
            <span>{t("To order")}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      )}
    </div>
  );
};

export default CartClient;
