"use client";
import { PhoneInput } from "@/components/PhoneInput";
import Breadcrumb from "@/components/ui/Breadcrumb";
import { Input } from "@/components/ui/input";
import { useAuth } from "@/context/AuthContext";
import { useCheckoutContext } from "@/context/CheckoutContext";
import { useCustomToast } from "@/context/CustomToastContext";
import { useApiMutation } from "@/hooks/useApiMutation";
import { Link, useRouter } from "@/i18n/navigation";
import { calcPrice, cn } from "@/lib/utils";
import { InCartProducts } from "@/types/types";
import { formatColorLabel } from "@/utils/colorPalette";
import {
  ArrowLeft,
  Check,
  CreditCard,
  MapPin,
  ShieldCheck,
  ShoppingBag,
  Truck,
} from "lucide-react";
import { useTranslations } from "next-intl";
import Image from "next/image";
import React, { useEffect, useState } from "react";

const PAYMENT_METHODS: Array<{
  id: "visa" | "mastercard" | "paypal";
  label: string;
  badge: string;
  desc: string;
}> = [
  {
    id: "visa",
    label: "Visa",
    badge: "VISA",
    desc: "Fast encrypted Visa checkout",
  },
  {
    id: "mastercard",
    label: "Mastercard",
    badge: "MC",
    desc: "Mastercard Identity Check",
  },
  {
    id: "paypal",
    label: "PayPal",
    badge: "PAYPAL",
    desc: "Pay safely with PayPal balance",
  },
];

const Page = () => {
  const [name, setName] = useState("");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [address, setAddress] = useState("");
  const [selectedMethod, setSelectedMethod] = useState<
    "visa" | "mastercard" | "paypal"
  >("visa");

  const router = useRouter();
  const { showToast } = useCustomToast();
  const { user } = useAuth();
  const { cartItems, setCartItems } = useCheckoutContext();
  const toastT = useTranslations("Toast");
  const t = useTranslations("Checkout");

  useEffect(() => {
    if (user?.user?.name && !name) {
      setName(user.user.name);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);

  useEffect(() => {
    if (cartItems.length <= 0) {
      const localStorageCartItems = localStorage.getItem("cartItems") || "[]";
      try {
        const parsed = JSON.parse(localStorageCartItems);
        if (Array.isArray(parsed) && parsed.length > 0) {
          setCartItems(parsed);
        }
      } catch {
        // ignore malformed cache
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const { mutate: placeOrder, isPending } = useApiMutation<
    { message: string },
    {
      name: string;
      phoneNumber: string;
      address: string;
      selectedMethod: string;
      cartItems: InCartProducts[];
    }
  >("/sneakers/placeOrder", "post");

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (isFormIncomplete) return;

    placeOrder(
      {
        name: name.trim(),
        phoneNumber: phoneNumber.trim(),
        address: address.trim(),
        selectedMethod,
        cartItems,
      },
      {
        onSuccess: () => {
          setName("");
          setPhoneNumber("");
          setAddress("");
          setSelectedMethod("visa");
          setCartItems([]);
          localStorage.removeItem("cartItems");
          showToast(
            "success",
            toastT("Successfull"),
            toastT("Your order is placed")
          );
          router.push("/ordering");
        },
        onError: (err) => {
          showToast("error", toastT("Error"), toastT("Internal server error"));
          console.error("placing order error", err.message);
        },
      }
    );
  };

  const selectedProducts = cartItems.map((p) => ({
    quantity: p.quantity,
    price: calcPrice(
      Number(p.product.price),
      Number(p.product.discount_value),
      p.product.discount_type
    ),
  }));

  const totalNumberProducts = selectedProducts.reduce(
    (acc, curr) => acc + curr.quantity,
    0
  );
  const totalPrice = selectedProducts
    .reduce((acc, curr) => acc + curr.quantity * curr.price, 0)
    .toFixed(2);

  const isFormIncomplete =
    cartItems.length === 0 ||
    !name.trim() ||
    !phoneNumber.trim() ||
    !address.trim() ||
    !selectedMethod;

  return (
    <div className="lg:px-[60px] md:px-10 sm:px-[30px] px-5 pt-4 pb-16 min-h-[calc(100vh-76px)]">
      <div className="flex items-center justify-between gap-2 mb-6">
        <Breadcrumb
          items={[{ label: "Cart", href: "/cart" }, { label: "Checkout" }]}
        />
        <Link
          href="/cart"
          className="inline-flex items-center gap-1 text-xs sm:text-sm font-semibold text-primary hover:underline"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Cart</span>
        </Link>
      </div>

      {cartItems.length === 0 ? (
        <div className="max-w-lg mx-auto my-10 p-8 rounded-3xl border border-primary/30 bg-varWhite shadow-lg flex flex-col items-center text-center gap-4">
          <div className="w-16 h-16 rounded-2xl bg-primary/15 border border-primary/35 flex items-center justify-center">
            <ShoppingBag className="w-8 h-8 text-primary" />
          </div>
          <h1 className="text-2xl font-extrabold">{t("No Products Chosen")}</h1>
          <p className="text-sm text-foreground/65">
            Select items in your shopping cart first to complete checkout.
          </p>
          <Link
            href="/cart"
            className="px-6 py-2.5 rounded-xl bg-primary text-black font-extrabold text-sm shadow-[0_0_14px_rgba(36,248,156,0.35)]"
          >
            Return to Cart
          </Link>
        </div>
      ) : (
        <form
          onSubmit={handleSubmit}
          id="checkoutForm"
          className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start"
        >
          {/* Left Column: Shipping Info + Payment Method */}
          <div className="lg:col-span-7 flex flex-col gap-6">
            {/* Shipping Section */}
            <section className="rounded-2xl border border-foreground/10 bg-varWhite p-5 sm:p-6 shadow-xs flex flex-col gap-4">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-primary/15 border border-primary/35 flex items-center justify-center">
                  <MapPin className="w-5 h-5 text-primary" />
                </div>
                <div>
                  <h2 className="text-lg sm:text-xl font-extrabold">
                    {t("Shipping info")}
                  </h2>
                  <p className="text-xs text-foreground/60">
                    Where should we deliver your sneakers?
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-bold uppercase tracking-wider text-foreground/70">
                    {t("Name")}
                  </label>
                  <Input
                    className="h-11 w-full text-sm rounded-xl border border-foreground/15 focus:border-primary bg-background/60"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder={t("Name")}
                    required
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-bold uppercase tracking-wider text-foreground/70">
                    {t("Phone Number")}
                  </label>
                  <PhoneInput
                    value={phoneNumber}
                    onChange={(value) => setPhoneNumber(value || "")}
                    className="h-11 w-full rounded-xl border border-foreground/15 bg-background/60"
                    placeholder={t("Phone Number")}
                  />
                </div>
                <div className="sm:col-span-2 flex flex-col gap-1.5">
                  <label className="text-xs font-bold uppercase tracking-wider text-foreground/70">
                    {t("Address")}
                  </label>
                  <Input
                    className="h-11 w-full text-sm rounded-xl border border-foreground/15 focus:border-primary bg-background/60"
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    placeholder="Street address, apartment, city, postal code"
                    required
                  />
                </div>
              </div>
            </section>

            {/* Payment Method Section */}
            <section className="rounded-2xl border border-foreground/10 bg-varWhite p-5 sm:p-6 shadow-xs flex flex-col gap-4">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-primary/15 border border-primary/35 flex items-center justify-center">
                  <CreditCard className="w-5 h-5 text-primary" />
                </div>
                <div>
                  <h2 className="text-lg sm:text-xl font-extrabold">
                    {t("Payment Method")}
                  </h2>
                  <p className="text-xs text-foreground/60">
                    No raw card numbers or CVV codes are ever stored on our
                    servers.
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {PAYMENT_METHODS.map((pm) => {
                  const active = selectedMethod === pm.id;
                  return (
                    <button
                      key={pm.id}
                      type="button"
                      onClick={() => setSelectedMethod(pm.id)}
                      className={cn(
                        "p-4 rounded-xl border-2 text-left flex flex-col justify-between gap-3 transition-all cursor-pointer",
                        active
                          ? "border-primary bg-primary/12 shadow-[0_0_14px_rgba(36,248,156,0.2)]"
                          : "border-foreground/15 bg-background/40 hover:border-primary/50"
                      )}
                    >
                      <div className="flex items-center justify-between">
                        <span className="px-2 py-0.5 rounded bg-orange-500 text-white text-[10px] font-extrabold">
                          {pm.badge}
                        </span>
                        <span
                          className={cn(
                            "w-5 h-5 rounded-full border flex items-center justify-center",
                            active
                              ? "border-primary bg-primary text-black"
                              : "border-foreground/30"
                          )}
                        >
                          {active && <Check className="w-3 h-3 stroke-[3]" />}
                        </span>
                      </div>
                      <div>
                        <div className="font-bold text-sm">{pm.label}</div>
                        <div className="text-[11px] text-foreground/60">
                          {pm.desc}
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </section>
          </div>

          {/* Right Column: Order Review & Prominent Total */}
          <aside className="lg:col-span-5 lg:sticky lg:top-24 rounded-2xl border-2 border-primary/50 bg-varWhite p-5 sm:p-6 shadow-xl flex flex-col gap-4">
            <h2 className="text-xl font-extrabold border-b border-foreground/10 pb-3">
              {t("My Orders")} ({totalNumberProducts})
            </h2>

            <div className="flex flex-col gap-3 max-h-72 overflow-y-auto pr-1">
              {cartItems.map((cart) => {
                const unitPrice = calcPrice(
                  Number(cart.product.price),
                  Number(cart.product.discount_value),
                  cart.product.discount_type
                );
                return (
                  <div
                    key={cart.id}
                    className="flex items-center justify-between gap-3 p-2.5 rounded-xl border border-foreground/10 bg-background/50"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-14 h-14 rounded-lg border border-primary/30 bg-varWhite relative shrink-0 overflow-hidden">
                        <Image
                          src="/sneakers.png"
                          alt={cart.product.title}
                          fill
                          className="object-contain p-1"
                        />
                      </div>
                      <div className="min-w-0">
                        <div className="font-bold text-sm truncate">
                          {cart.product.title}
                        </div>
                        <div className="text-xs text-foreground/65">
                          Size {cart.size} · {formatColorLabel(cart.color)} ·
                          Qty {cart.quantity}
                        </div>
                      </div>
                    </div>

                    <div className="text-right shrink-0">
                      <div className="font-black text-base tabular-nums">
                        ${(unitPrice * cart.quantity).toFixed(2)}
                      </div>
                      <div className="text-[11px] text-foreground/55 tabular-nums">
                        ${unitPrice.toFixed(2)} ea
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="flex items-center justify-between text-sm text-foreground/75 pt-2 border-t border-foreground/10">
              <span className="inline-flex items-center gap-1.5">
                <Truck className="w-4 h-4 text-primary" />
                Express Delivery
              </span>
              <span className="font-bold text-primary">FREE</span>
            </div>

            <div className="rounded-xl border border-primary/50 bg-gradient-to-r from-primary/20 via-primary/10 to-primary/20 p-4 flex items-center justify-between">
              <div>
                <div className="text-xs font-bold uppercase tracking-wider text-foreground/65">
                  {t("Total")} Due
                </div>
                <div className="text-[11px] text-foreground/55">
                  {totalNumberProducts} items
                </div>
              </div>
              <div className="text-3xl font-black text-foreground tabular-nums">
                ${totalPrice}
              </div>
            </div>

            <button
              disabled={isFormIncomplete || isPending}
              type="submit"
              className={cn(
                "w-full py-3.5 px-4 rounded-xl font-extrabold text-base transition-all",
                isFormIncomplete || isPending
                  ? "bg-foreground/15 text-foreground/40 cursor-not-allowed"
                  : "bg-primary text-black shadow-[0_0_18px_rgba(36,248,156,0.45)] hover:brightness-105 cursor-pointer"
              )}
            >
              {isPending ? "Placing Order..." : t("Place an Order")}
            </button>

            <div className="flex items-center justify-center gap-1.5 text-xs text-foreground/55">
              <ShieldCheck className="w-4 h-4 text-primary" />
              <span>Protected order · Instant confirmation</span>
            </div>
          </aside>
        </form>
      )}
    </div>
  );
};

export default Page;
