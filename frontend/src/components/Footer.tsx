"use client";
import React, { useState } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faXTwitter,
  faFacebookF,
  faInstagram,
  faTelegram,
} from "@fortawesome/free-brands-svg-icons";
import {
  ArrowUp,
  ChevronDown,
  Mail,
  MapPin,
  Phone,
  Send,
  ShieldCheck,
  Sparkles,
  Truck,
} from "lucide-react";
import { motion } from "framer-motion";
import { Link } from "@/i18n/navigation";
import { useCustomToast } from "@/context/CustomToastContext";
import { useTranslations } from "next-intl";
import { useAuth } from "@/context/AuthContext";
import { cn } from "@/lib/utils";

const SOCIALS = [
  { icon: faInstagram, label: "Instagram", href: "https://instagram.com" },
  { icon: faFacebookF, label: "Facebook", href: "https://facebook.com" },
  { icon: faXTwitter, label: "X / Twitter", href: "https://x.com" },
  { icon: faTelegram, label: "Telegram", href: "https://t.me" },
];

const Footer = () => {
  const { showToast } = useCustomToast();
  const toastT = useTranslations("Toast");
  const { user } = useAuth();
  const [email, setEmail] = useState("");
  const [openMobileSection, setOpenMobileSection] = useState<string | null>(
    "shop"
  );

  const toggleSection = (key: string) => {
    setOpenMobileSection((prev) => (prev === key ? null : key));
  };

  const handleNewsletterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !email.includes("@")) {
      showToast("warning", "Invalid email", "Please enter a valid email address.");
      return;
    }
    showToast(
      "success",
      toastT("Success"),
      "You're subscribed to upcoming sneaker drops & exclusive offers!"
    );
    setEmail("");
  };

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <footer className="w-full mt-auto border-t border-foreground/10 bg-varWhite text-foreground relative overflow-hidden">
      {/* Subtle decorative glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 left-1/2 -translate-x-1/2 w-[520px] h-48 rounded-full bg-primary/15 blur-3xl"
      />

      <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-12 pt-10 pb-6 relative z-10">
        {/* Top Drop-Alert & Trust Strip */}
        <div className="rounded-2xl border border-primary/30 bg-gradient-to-r from-primary/15 via-background/80 to-primary/10 p-5 sm:p-6 mb-10 flex flex-col lg:flex-row lg:items-center justify-between gap-5">
          <div className="flex flex-col gap-1.5 max-w-xl">
            <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-primary">
              <Sparkles className="w-3.5 h-3.5" />
              <span>VIP Drop Alerts</span>
            </div>
            <h3 className="text-lg sm:text-2xl font-bold">
              Never miss a limited sneaker release
            </h3>
            <p className="text-xs sm:text-sm text-foreground/70">
              Get early access to seasonal colorways, member-only discounts, and
              restock alerts.
            </p>
          </div>

          <form
            onSubmit={handleNewsletterSubmit}
            className="flex flex-col sm:flex-row gap-2.5 w-full lg:w-auto lg:min-w-[380px]"
          >
            <div className="relative flex-1">
              <Mail className="w-4 h-4 text-foreground/45 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter your email"
                className="w-full h-11 pl-9 pr-3 rounded-xl border border-foreground/15 bg-varWhite text-sm focus:outline-none focus:border-primary transition-colors"
              />
            </div>
            <button
              type="submit"
              className="h-11 px-5 rounded-xl bg-primary text-black font-bold text-sm inline-flex items-center justify-center gap-2 hover:brightness-105 shadow-[0_0_15px_rgba(36,248,156,0.35)] transition-all cursor-pointer shrink-0"
            >
              <span>Subscribe</span>
              <Send className="w-3.5 h-3.5" />
            </button>
          </form>
        </div>

        {/* Main Columns (Desktop Grid + Mobile Accordions) */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-8 pb-8 border-b border-foreground/10">
          {/* Brand Column */}
          <div className="lg:col-span-4 flex flex-col gap-4">
            <Link
              href="/home"
              className="inline-flex items-center gap-2 text-2xl font-extrabold tracking-tight w-fit"
            >
              <span className="w-3 h-3 rounded-full bg-primary shadow-[0_0_10px_var(--primary)]" />
              <span>SNEAKER</span>
            </Link>
            <p className="text-sm text-foreground/70 leading-relaxed max-w-sm">
              Engineered for comfort, curated for street culture. Discover
              authentic performance and lifestyle sneakers with fast global
              delivery.
            </p>
            <div className="flex flex-wrap gap-2 text-xs font-medium text-foreground/80">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-background border border-foreground/10">
                <ShieldCheck className="w-3.5 h-3.5 text-primary" />
                100% Authentic
              </span>
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-background border border-foreground/10">
                <Truck className="w-3.5 h-3.5 text-primary" />
                Free Shipping
              </span>
            </div>
            <div className="flex items-center gap-2.5 pt-1">
              {SOCIALS.map((s) => (
                <motion.a
                  key={s.label}
                  href={s.href}
                  target="_blank"
                  rel="noreferrer"
                  aria-label={s.label}
                  whileHover={{ y: -3, scale: 1.06 }}
                  whileTap={{ scale: 0.95 }}
                  className="w-9 h-9 rounded-lg border border-foreground/15 bg-background flex items-center justify-center text-foreground/80 hover:border-primary hover:text-primary transition-colors"
                >
                  <FontAwesomeIcon icon={s.icon} />
                </motion.a>
              ))}
            </div>
          </div>

          {/* Shop Column */}
          <div className="lg:col-span-2">
            <button
              type="button"
              onClick={() => toggleSection("shop")}
              className="w-full sm:pointer-events-none flex items-center justify-between text-base font-bold mb-3 cursor-pointer sm:cursor-default"
            >
              <span>Shop</span>
              <ChevronDown
                className={cn(
                  "w-4 h-4 sm:hidden transition-transform",
                  openMobileSection === "shop" ? "rotate-180" : ""
                )}
              />
            </button>
            <ul
              className={cn(
                "flex-col gap-2.5 text-sm text-foreground/75",
                openMobileSection === "shop" ? "flex" : "hidden sm:flex"
              )}
            >
              <li>
                <Link
                  href="/shop"
                  className="hover:text-primary transition-colors"
                >
                  All Sneakers
                </Link>
              </li>
              <li>
                <Link
                  href="/shop?gender=men"
                  className="hover:text-primary transition-colors"
                >
                  Men&apos;s Collection
                </Link>
              </li>
              <li>
                <Link
                  href="/shop?gender=women"
                  className="hover:text-primary transition-colors"
                >
                  Women&apos;s Collection
                </Link>
              </li>
              <li>
                <Link
                  href="/shop?gender=kids"
                  className="hover:text-primary transition-colors"
                >
                  Kids&apos; Collection
                </Link>
              </li>
            </ul>
          </div>

          {/* Account Column */}
          <div className="lg:col-span-3">
            <button
              type="button"
              onClick={() => toggleSection("account")}
              className="w-full sm:pointer-events-none flex items-center justify-between text-base font-bold mb-3 cursor-pointer sm:cursor-default"
            >
              <span>Account</span>
              <ChevronDown
                className={cn(
                  "w-4 h-4 sm:hidden transition-transform",
                  openMobileSection === "account" ? "rotate-180" : ""
                )}
              />
            </button>
            <ul
              className={cn(
                "flex-col gap-2.5 text-sm text-foreground/75",
                openMobileSection === "account" ? "flex" : "hidden sm:flex"
              )}
            >
              <li>
                {user ? (
                  <Link
                    href="/profile"
                    className="hover:text-primary transition-colors"
                  >
                    My Profile
                  </Link>
                ) : (
                  <button
                    type="button"
                    onClick={() =>
                      showToast(
                        "warning",
                        toastT("Please sign in or sign up first")
                      )
                    }
                    className="hover:text-primary transition-colors cursor-pointer"
                  >
                    My Profile
                  </button>
                )}
              </li>
              <li>
                {user ? (
                  <Link
                    href="/cart"
                    className="hover:text-primary transition-colors"
                  >
                    Shopping Cart
                  </Link>
                ) : (
                  <button
                    type="button"
                    onClick={() =>
                      showToast(
                        "warning",
                        toastT("Please sign in or sign up first")
                      )
                    }
                    className="hover:text-primary transition-colors cursor-pointer"
                  >
                    Shopping Cart
                  </button>
                )}
              </li>
              <li>
                {user ? (
                  <Link
                    href="/profile?mode=favourites"
                    className="hover:text-primary transition-colors"
                  >
                    Saved Favourites
                  </Link>
                ) : (
                  <Link
                    href="/auth?mode=signin"
                    className="hover:text-primary transition-colors"
                  >
                    Sign In
                  </Link>
                )}
              </li>
              <li>
                {user ? (
                  <Link
                    href="/ordering"
                    className="hover:text-primary transition-colors"
                  >
                    Order History
                  </Link>
                ) : (
                  <Link
                    href="/auth?mode=signup"
                    className="hover:text-primary transition-colors"
                  >
                    Create Account
                  </Link>
                )}
              </li>
            </ul>
          </div>

          {/* Support & Contact Column */}
          <div className="lg:col-span-3">
            <button
              type="button"
              onClick={() => toggleSection("support")}
              className="w-full sm:pointer-events-none flex items-center justify-between text-base font-bold mb-3 cursor-pointer sm:cursor-default"
            >
              <span>Support & Contact</span>
              <ChevronDown
                className={cn(
                  "w-4 h-4 sm:hidden transition-transform",
                  openMobileSection === "support" ? "rotate-180" : ""
                )}
              />
            </button>
            <ul
              className={cn(
                "flex-col gap-3 text-sm text-foreground/75",
                openMobileSection === "support" ? "flex" : "hidden sm:flex"
              )}
            >
              <li className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-primary shrink-0 mt-0.5" />
                <span>111 Bijoy Sarani, Dhaka, DH 1515</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail className="w-4 h-4 text-primary shrink-0" />
                <a
                  href="mailto:abduqayumovm1@gmail.com"
                  className="hover:text-primary transition-colors truncate"
                >
                  abduqayumovm1@gmail.com
                </a>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone className="w-4 h-4 text-primary shrink-0" />
                <a
                  href="tel:+998944101551"
                  className="hover:text-primary transition-colors"
                >
                  +998 94 410 15 51
                </a>
              </li>
              <li className="flex items-center gap-3 pt-1">
                <Link
                  href="/contact"
                  className="text-xs font-semibold text-primary hover:underline"
                >
                  Contact Form →
                </Link>
                <Link
                  href="/testimonials"
                  className="text-xs font-semibold text-foreground/70 hover:text-primary hover:underline"
                >
                  Reviews →
                </Link>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Copyright + Payment Chips + Back to Top */}
        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-foreground/60">
          <p>© {new Date().getFullYear()} SNEAKER. All rights reserved.</p>

          <div className="flex items-center gap-2">
            <span className="px-2 py-0.5 rounded border border-foreground/15 bg-background font-bold text-[11px] text-foreground/80">
              VISA
            </span>
            <span className="px-2 py-0.5 rounded border border-foreground/15 bg-background font-bold text-[11px] text-foreground/80">
              Mastercard
            </span>
            <span className="px-2 py-0.5 rounded border border-foreground/15 bg-background font-bold text-[11px] text-foreground/80">
              PayPal
            </span>
            <button
              type="button"
              onClick={scrollToTop}
              aria-label="Back to top"
              className="ml-2 w-8 h-8 rounded-lg border border-primary/50 bg-primary/10 hover:bg-primary hover:text-black text-foreground flex items-center justify-center transition-colors cursor-pointer"
            >
              <ArrowUp className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
