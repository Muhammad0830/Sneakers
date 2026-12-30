"use client";
import { useAuth } from "@/context/AuthContext";
import { Link } from "@/i18n/navigation";
import { cn } from "@/lib/utils";
import { User } from "@/types/types";
import {
  Heart,
  Home,
  LogOut,
  Mail,
  MessageSquareQuote,
  Package,
  ShoppingCart,
  Store,
  User as UserIcon,
} from "lucide-react";
import { useTranslations } from "next-intl";
import React, { useEffect, useRef, useState } from "react";

const ProfileButton = ({
  user,
  onClickOverride,
}: {
  user: User;
  onClickOverride?: () => void;
}) => {
  const [open, setOpen] = useState(false);

  const dropDownRef = useRef<HTMLDivElement>(null);
  const { requestLogout } = useAuth();
  const t = useTranslations("NavBar");

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        dropDownRef.current &&
        !dropDownRef.current.contains(event.target as Node)
      ) {
        setOpen(false);
      }
    }

    if (open) {
      document.addEventListener("mouseup", handleClickOutside);
    }
    return () => {
      document.removeEventListener("mouseup", handleClickOutside);
    };
  }, [open]);

  const profileText = (user?.user?.name || user?.user?.email || "U")
    .split(" ")
    .map((n: string, index: number) => (index < 2 ? n[0]?.toUpperCase() : null))
    .filter(Boolean)
    .join("");

  const handleLogout = () => {
    setOpen(false);
    requestLogout();
  };

  return (
    <div className="relative" ref={dropDownRef}>
      <button
        type="button"
        aria-label="Open profile menu"
        onClick={() => {
          if (onClickOverride) {
            onClickOverride();
          } else {
            setOpen((prev) => !prev);
          }
        }}
        className="aspect-square h-9 rounded-full flex items-center justify-center cursor-pointer bg-primary text-black ring-2 ring-primary/30 hover:shadow-[0_0_12px_rgba(36,248,156,0.45)] transition-all"
      >
        <span
          className={cn(
            "font-extrabold",
            profileText?.length === 1 ? "text-[15px]" : "text-[13px]"
          )}
        >
          {profileText}
        </span>
      </button>

      {!onClickOverride && (
        <div
          className={cn(
            "absolute right-0 w-64 p-2.5 rounded-xl border border-primary/40 bg-varWhite shadow-2xl transition-all duration-200 origin-top-right z-50",
            open
              ? "scale-100 opacity-100 top-[120%] pointer-events-auto"
              : "scale-95 opacity-0 top-[95%] pointer-events-none"
          )}
        >
          <Link
            href="/profile"
            onClick={() => setOpen(false)}
            className="flex gap-2.5 items-center p-2 cursor-pointer rounded-lg border border-primary/30 bg-primary/10 hover:bg-primary/20 w-full transition-colors"
          >
            <div className="aspect-square h-9 rounded-full flex items-center justify-center bg-primary text-black shrink-0 font-extrabold text-sm">
              {profileText}
            </div>
            <div className="flex flex-col items-start min-w-0 flex-1">
              <span className="text-sm font-bold w-full truncate">
                {user.user.name || "Sneaker Member"}
              </span>
              <span className="text-xs text-foreground/65 w-full truncate">
                {user.user.email}
              </span>
            </div>
          </Link>

          <div className="mt-2 flex flex-col gap-1 text-sm">
            <Link
              href="/home"
              onClick={() => setOpen(false)}
              className="flex items-center gap-2.5 px-2.5 py-1.5 rounded-lg hover:bg-foreground/5 transition-colors"
            >
              <Home className="w-4 h-4 text-primary" />
              <span>{t("home")}</span>
            </Link>
            <Link
              href="/shop"
              onClick={() => setOpen(false)}
              className="flex items-center gap-2.5 px-2.5 py-1.5 rounded-lg hover:bg-foreground/5 transition-colors"
            >
              <Store className="w-4 h-4 text-primary" />
              <span>{t("shop")}</span>
            </Link>
            <Link
              href="/profile"
              onClick={() => setOpen(false)}
              className="flex items-center gap-2.5 px-2.5 py-1.5 rounded-lg hover:bg-foreground/5 transition-colors"
            >
              <UserIcon className="w-4 h-4 text-primary" />
              <span>My Profile</span>
            </Link>
            <Link
              href="/profile?mode=favourites"
              onClick={() => setOpen(false)}
              className="flex items-center gap-2.5 px-2.5 py-1.5 rounded-lg hover:bg-foreground/5 transition-colors"
            >
              <Heart className="w-4 h-4 text-primary" />
              <span>Favourites</span>
            </Link>
            <Link
              href="/cart"
              onClick={() => setOpen(false)}
              className="flex items-center gap-2.5 px-2.5 py-1.5 rounded-lg hover:bg-foreground/5 transition-colors"
            >
              <ShoppingCart className="w-4 h-4 text-primary" />
              <span>{t("Cart")}</span>
            </Link>
            <Link
              href="/ordering"
              onClick={() => setOpen(false)}
              className="flex items-center gap-2.5 px-2.5 py-1.5 rounded-lg hover:bg-foreground/5 transition-colors"
            >
              <Package className="w-4 h-4 text-primary" />
              <span>My Orders</span>
            </Link>
            <Link
              href="/testimonials"
              onClick={() => setOpen(false)}
              className="flex items-center gap-2.5 px-2.5 py-1.5 rounded-lg hover:bg-foreground/5 transition-colors"
            >
              <MessageSquareQuote className="w-4 h-4 text-primary" />
              <span>Testimonials</span>
            </Link>
            <Link
              href="/contact"
              onClick={() => setOpen(false)}
              className="flex items-center gap-2.5 px-2.5 py-1.5 rounded-lg hover:bg-foreground/5 transition-colors"
            >
              <Mail className="w-4 h-4 text-primary" />
              <span>{t("contact")}</span>
            </Link>
          </div>

          <div className="mt-2 pt-2 border-t border-foreground/10">
            <button
              type="button"
              onClick={() => {
                handleLogout();
                setOpen(false);
              }}
              className="flex items-center gap-2.5 cursor-pointer w-full px-2.5 py-1.5 rounded-lg bg-red-500/10 text-red-500 hover:bg-red-500 hover:text-white font-semibold text-sm transition-colors"
            >
              <LogOut className="w-4 h-4" />
              <span>{t("Logout")}</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default ProfileButton;
