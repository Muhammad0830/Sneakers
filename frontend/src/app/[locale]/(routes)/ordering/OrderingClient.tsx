"use client";
import React from "react";
import Breadcrumb from "@/components/ui/Breadcrumb";
import useApiQuery from "@/hooks/useApiQuery";
import { UserOrder } from "@/types/types";
import { Link } from "@/i18n/navigation";
import Image from "next/image";
import { motion } from "framer-motion";
import {
  ArrowRight,
  Calendar,
  CheckCircle2,
  CreditCard,
  MapPin,
  Package,
} from "lucide-react";
import { calcPrice } from "@/lib/utils";
import { formatColorLabel, getColorMeta } from "@/utils/colorPalette";

const OrderingClient = () => {
  const {
    data: orders = [],
    isLoading,
    isError,
    refetch,
  } = useApiQuery<UserOrder[]>("/user/orders", {
    key: ["UserOrders"],
  });

  return (
    <div className="lg:px-[60px] md:px-[40px] sm:px-[30px] px-[20px] pt-4 pb-16 min-h-[calc(100vh-76px)]">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-6">
        <Breadcrumb items={[{ label: "My Orders" }]} />
        <Link
          href="/shop"
          className="text-xs sm:text-sm font-semibold text-primary hover:underline"
        >
          + Order More Sneakers
        </Link>
      </div>

      <div className="mb-6">
        <h1 className="text-2xl sm:text-3xl font-extrabold">Order History</h1>
        <p className="text-sm text-foreground/65">
          Track and review all sneakers you&apos;ve ordered.
        </p>
      </div>

      {isLoading ? (
        <div className="flex flex-col gap-4 animate-pulse">
          {[1, 2, 3].map((i) => (
            <div
              key={i}
              className="h-36 rounded-2xl bg-varWhite border border-foreground/10"
            />
          ))}
        </div>
      ) : isError ? (
        <div className="p-6 rounded-2xl border border-red-500/40 bg-red-500/10 flex flex-col sm:flex-row items-center justify-between gap-4">
          <span className="text-sm sm:text-base text-red-600 dark:text-red-400">
            Unable to load your orders right now.
          </span>
          <button
            type="button"
            onClick={() => refetch()}
            className="px-4 py-2 rounded-lg bg-primary text-black font-bold text-sm cursor-pointer"
          >
            Retry
          </button>
        </div>
      ) : orders.length === 0 ? (
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          className="max-w-lg mx-auto my-10 p-8 rounded-3xl border border-primary/30 bg-varWhite shadow-lg flex flex-col items-center text-center gap-4"
        >
          <div className="w-18 h-18 rounded-2xl bg-primary/15 border border-primary/35 flex items-center justify-center">
            <Package className="w-9 h-9 text-primary" />
          </div>
          <h2 className="text-2xl font-extrabold">No orders placed yet</h2>
          <p className="text-sm text-foreground/65">
            Once you check out from your cart, your confirmed orders will appear
            here.
          </p>
          <Link
            href="/shop"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-primary text-black font-extrabold text-sm shadow-[0_0_16px_rgba(36,248,156,0.4)]"
          >
            <span>Explore Sneakers</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </motion.div>
      ) : (
        <div className="flex flex-col gap-4">
          {orders.map((order, idx) => {
            const unitPrice = calcPrice(
              Number(order.product.price),
              Number(order.product.discount_value),
              order.product.discount_type
            );
            const lineTotal = (unitPrice * order.quantity).toFixed(2);
            const colorMeta = getColorMeta(order.color);
            const dateStr = new Date(order.created_at).toLocaleDateString(
              undefined,
              {
                year: "numeric",
                month: "short",
                day: "numeric",
              }
            );

            return (
              <motion.div
                key={order.id}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.22, delay: idx * 0.04 }}
                className="rounded-2xl border border-foreground/12 bg-varWhite p-4 sm:p-5 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4"
              >
                <div className="flex items-center gap-4 min-w-0">
                  <Link
                    href={`/shop/${order.product.id}`}
                    className="w-20 h-20 sm:w-24 sm:h-24 rounded-xl border border-primary/35 bg-background/60 relative shrink-0 overflow-hidden"
                  >
                    <Image
                      src="/sneakers.png"
                      alt={order.product.title}
                      fill
                      className="object-contain p-1.5"
                    />
                  </Link>

                  <div className="flex flex-col gap-1.5 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-xs font-bold px-2 py-0.5 rounded bg-foreground/8 text-foreground/70">
                        Order #{order.id}
                      </span>
                      <span className="inline-flex items-center gap-1 text-xs font-bold px-2.5 py-0.5 rounded-full bg-primary/18 text-foreground">
                        <CheckCircle2 className="w-3.5 h-3.5 text-primary" />
                        Confirmed
                      </span>
                      <span className="inline-flex items-center gap-1 text-xs text-foreground/55">
                        <Calendar className="w-3.5 h-3.5" />
                        {dateStr}
                      </span>
                    </div>

                    <Link
                      href={`/shop/${order.product.id}`}
                      className="text-lg font-extrabold hover:text-primary transition-colors truncate"
                    >
                      {order.product.title}
                    </Link>

                    <div className="flex flex-wrap items-center gap-2 text-xs text-foreground/75">
                      <span className="px-2 py-0.5 rounded bg-background border border-foreground/10 font-semibold">
                        Size: {order.size}
                      </span>
                      <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded bg-background border border-foreground/10 font-semibold">
                        <span
                          style={{ backgroundColor: colorMeta.hex }}
                          className="w-2.5 h-2.5 rounded-full border border-foreground/25"
                        />
                        {formatColorLabel(order.color)}
                      </span>
                      <span className="px-2 py-0.5 rounded bg-background border border-foreground/10 font-semibold">
                        Qty: {order.quantity}
                      </span>
                    </div>

                    {order.orderDetail && (
                      <div className="flex flex-wrap items-center gap-3 text-xs text-foreground/60 pt-0.5">
                        <span className="inline-flex items-center gap-1">
                          <MapPin className="w-3.5 h-3.5 text-primary" />
                          {order.orderDetail.address}
                        </span>
                        <span className="inline-flex items-center gap-1 uppercase font-semibold">
                          <CreditCard className="w-3.5 h-3.5 text-primary" />
                          {order.orderDetail.paymentMethod}
                        </span>
                      </div>
                    )}
                  </div>
                </div>

                <div className="flex md:flex-col items-center md:items-end justify-between border-t md:border-t-0 pt-3 md:pt-0 border-foreground/10 shrink-0">
                  <span className="text-xs font-bold uppercase tracking-wider text-foreground/55">
                    Order Total
                  </span>
                  <span className="text-2xl font-black text-foreground tabular-nums">
                    ${lineTotal}
                  </span>
                </div>
              </motion.div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default OrderingClient;
