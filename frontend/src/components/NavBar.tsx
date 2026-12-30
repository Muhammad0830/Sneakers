"use client";
import React, { useEffect, useState } from "react";
import {
  Search,
  ShoppingCart,
  Moon,
  Sun,
  Menu,
  X,
  Home,
  Store,
  Heart,
  Package,
  User as UserIcon,
  MessageSquareQuote,
  Mail,
  LogOut,
  LogIn,
  UserPlus,
  ChevronRight,
} from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import { useTranslations } from "next-intl";
import LinkComponent from "./ui/Link";
import { Link } from "@/i18n/navigation";
import { usePathname } from "next/navigation";
import { useTheme } from "next-themes";
import { useAuth } from "@/context/AuthContext";
import { cn } from "@/lib/utils";
import { useCustomToast } from "@/context/CustomToastContext";
import ProfileButton from "./ProfileButton";
import AllPagesLinks from "./AllPagesLinks";

const logo = "SNEAKER";

const NavBar = () => {
  const t = useTranslations("NavBar");
  const toastT = useTranslations("Toast");
  const [drawerOpen, setDrawerOpen] = useState(false);
  const pathname = usePathname();
  const { resolvedTheme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  const { user, loading: authLoading, requestLogout } = useAuth();
  const { showToast } = useCustomToast();

  const currentSection = pathname?.split("/")[2] || "home";
  const isDark = mounted && resolvedTheme === "dark";

  useEffect(() => {
    setMounted(true);
  }, []);

  // Close drawer automatically whenever route changes
  useEffect(() => {
    setDrawerOpen(false);
  }, [pathname]);

  // Lock body scroll and close on Escape when right-side drawer is open
  useEffect(() => {
    if (!drawerOpen) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setDrawerOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [drawerOpen]);

  const profileInitials = (user?.user?.name || user?.user?.email || "U")
    .split(" ")
    .map((n: string, idx: number) => (idx < 2 ? n[0]?.toUpperCase() : null))
    .filter(Boolean)
    .join("");

  const drawerLinks = [
    { label: t("home"), href: "/home", section: "home", icon: Home },
    { label: t("shop"), href: "/shop", section: "shop", icon: Store },
    ...(user
      ? [
          {
            label: t("Cart"),
            href: "/cart",
            section: "cart",
            icon: ShoppingCart,
          },
          {
            label: "Favourites",
            href: "/profile?mode=favourites",
            section: "favourites",
            icon: Heart,
          },
          {
            label: "My Orders",
            href: "/ordering",
            section: "ordering",
            icon: Package,
          },
          {
            label: t("Profile"),
            href: "/profile",
            section: "profile",
            icon: UserIcon,
          },
        ]
      : []),
    {
      label: "Testimonials",
      href: "/testimonials",
      section: "testimonials",
      icon: MessageSquareQuote,
    },
    { label: t("contact"), href: "/contact", section: "contact", icon: Mail },
  ];

  const handleDrawerLogout = () => {
    setDrawerOpen(false);
    requestLogout();
  };

  return (
    <>
      <header className="z-50 fixed left-0 right-0 top-0 bg-varWhite/75 backdrop-blur-md border-b border-foreground/10 py-3.5 lg:px-8 md:px-5 px-4 flex items-center justify-between shadow-sm">
        <div className="flex-1 flex items-center justify-between lg:gap-10 sm:gap-4 gap-3">
          {/* Desktop All Pages quick menu */}
          <AllPagesLinks />

          {/* Tablet left menu trigger -> opens the unified right-side drawer */}
          <button
            type="button"
            aria-label="Open navigation drawer"
            onClick={() => setDrawerOpen(true)}
            className="p-2 rounded-lg border border-primary/50 bg-varWhite hover:border-primary lg:hidden sm:flex hidden justify-center items-center cursor-pointer transition-colors"
          >
            <Menu className="w-5 h-5 text-primary" />
          </button>

          {/* Left nav links | Tablet & Desktop */}
          <nav className="flex-1 sm:flex lg:gap-10 sm:gap-5 justify-end hidden">
            <div className="lg:text-lg text-base font-medium">
              <LinkComponent
                animated={"home" === currentSection}
                href="/home"
              >
                {t("home")}
              </LinkComponent>
            </div>
            <div className="lg:text-lg text-base font-medium">
              <LinkComponent
                animated={"shop" === currentSection}
                href="/shop"
              >
                {t("shop")}
              </LinkComponent>
            </div>
          </nav>

          {/* Brand Logo -> links to /home */}
          <Link
            href="/home"
            className="inline-flex items-center gap-1.5 lg:text-3xl md:text-2xl text-xl font-extrabold tracking-tight hover:opacity-90 transition-opacity"
          >
            <span className="w-2.5 h-2.5 rounded-full bg-primary shadow-[0_0_8px_var(--primary)]" />
            <span>{logo}</span>
          </Link>

          <div className="flex-1 flex lg:gap-6 sm:gap-4 gap-2 justify-end sm:justify-between items-center">
            {/* Right nav links | Tablet & Desktop */}
            <nav className="sm:flex hidden lg:gap-10 sm:gap-5 items-center">
              <div className="lg:text-lg text-base font-medium">
                <LinkComponent
                  animated={"contact" === currentSection}
                  href="/contact"
                >
                  {t("contact")}
                </LinkComponent>
              </div>
              <div className="lg:text-lg text-base font-medium">
                {user ? (
                  <LinkComponent
                    animated={"cart" === currentSection}
                    href="/cart"
                  >
                    {t("Cart")}
                  </LinkComponent>
                ) : (
                  <div className="relative group/child">
                    <LinkComponent
                      animated={"auth" === currentSection}
                      href="/auth?mode=signup"
                      className="z-30"
                    >
                      {t("signup")}
                    </LinkComponent>

                    {currentSection !== "auth" && (
                      <div
                        className={cn(
                          "absolute inset-[50%] opacity-0 bg-varWhite border-primary border rounded-md transition-all duration-300 pointer-events-none group-hover/child:pointer-events-auto",
                          "group-hover/child:-inset-2 group-hover/child:-bottom-10 group-hover/child:opacity-100"
                        )}
                      >
                        <div
                          className={cn(
                            "absolute bottom-2 -inset-x-8 flex justify-center z-30 translate-y-[100%] transition-all duration-300",
                            "group-hover/child:translate-y-0"
                          )}
                        >
                          <LinkComponent
                            animated={"auth" === currentSection}
                            href="/auth?mode=signin"
                          >
                            {t("signin")}
                          </LinkComponent>
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </nav>

            {/* Desktop Utility Icons + Desktop Profile Dropdown */}
            <div className="hidden lg:flex items-center justify-end gap-3">
              <div className="flex gap-1 bg-background/80 border border-foreground/10 rounded-full px-1.5 py-1 items-center">
                <Link
                  href="/shop"
                  aria-label="Search sneakers"
                  className="p-1.5 cursor-pointer rounded-full hover:bg-foreground/10 transition-colors"
                >
                  <Search size={18} />
                </Link>
                {user ? (
                  <Link
                    href="/cart"
                    aria-label="Shopping cart"
                    className="p-1.5 cursor-pointer rounded-full hover:bg-foreground/10 transition-colors"
                  >
                    <ShoppingCart size={18} />
                  </Link>
                ) : (
                  <button
                    type="button"
                    aria-label="Shopping cart"
                    onClick={() =>
                      showToast(
                        "warning",
                        toastT("Please sign in or sign up first")
                      )
                    }
                    className="p-1.5 cursor-pointer rounded-full hover:bg-foreground/10 transition-colors"
                  >
                    <ShoppingCart size={18} />
                  </button>
                )}
                {mounted && (
                  <button
                    type="button"
                    aria-label="Toggle theme"
                    onClick={() => setTheme(isDark ? "light" : "dark")}
                    className="p-1.5 cursor-pointer rounded-full hover:bg-foreground/10 transition-colors"
                  >
                    {isDark ? <Sun size={18} /> : <Moon size={18} />}
                  </button>
                )}
              </div>

              {authLoading ? (
                <div className="w-9 h-9 rounded-full bg-primary/25 animate-pulse" />
              ) : user ? (
                <ProfileButton user={user} />
              ) : null}
            </div>

            {/* Mobile & Tablet (< 1024px) Right Controls -> opens Right-Side Drawer */}
            <div className="flex items-center gap-2 justify-end lg:hidden">
              {mounted && (
                <button
                  type="button"
                  aria-label="Toggle theme"
                  onClick={() => setTheme(isDark ? "light" : "dark")}
                  className="p-2 rounded-lg border border-foreground/10 bg-background/60 hover:border-primary transition-colors cursor-pointer"
                >
                  {isDark ? <Sun size={18} /> : <Moon size={18} />}
                </button>
              )}

              {authLoading ? (
                <div className="w-9 h-9 rounded-full bg-primary/25 animate-pulse" />
              ) : user ? (
                /* Tablet & Mobile Profile Button opens the right-side drawer instead of dropdown! */
                <ProfileButton
                  user={user}
                  onClickOverride={() => setDrawerOpen(true)}
                />
              ) : null}

              <button
                type="button"
                aria-label="Open menu drawer"
                onClick={() => setDrawerOpen(true)}
                className="sm:hidden p-2 rounded-lg border border-primary/50 bg-varWhite text-foreground hover:border-primary flex items-center justify-center cursor-pointer"
              >
                <Menu size={22} className="text-primary" />
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* RIGHT-SIDE SLIDE-OVER DRAWER (70% width on mobile with 30% close overlay; 280px on tablet) */}
      <AnimatePresence>
        {drawerOpen && (
          <div className="fixed inset-0 z-[100] lg:hidden">
            {/* Left Overlay (30% on mobile, full remaining viewport on tablet) -> tap to close */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.22 }}
              onClick={() => setDrawerOpen(false)}
              aria-label="Close navigation drawer"
              className="absolute inset-0 bg-black/55 backdrop-blur-[2px] cursor-pointer"
            />

            {/* Right Drawer Panel: 70% width on mobile, 280px (within 200-300px) on tablet */}
            <motion.aside
              role="dialog"
              aria-modal="true"
              aria-label="Navigation menu"
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ type: "spring", stiffness: 360, damping: 34 }}
              className="absolute top-0 right-0 bottom-0 w-[70vw] sm:w-[280px] bg-varWhite border-l border-primary/35 shadow-2xl flex flex-col justify-between overflow-y-auto"
            >
              <div>
                {/* Drawer Top Bar */}
                <div className="flex items-center justify-between px-4 py-3.5 border-b border-foreground/10">
                  <Link
                    href="/home"
                    onClick={() => setDrawerOpen(false)}
                    className="inline-flex items-center gap-1.5 text-lg font-extrabold"
                  >
                    <span className="w-2.5 h-2.5 rounded-full bg-primary shadow-[0_0_8px_var(--primary)]" />
                    <span>{logo}</span>
                  </Link>
                  <button
                    type="button"
                    aria-label="Close menu"
                    onClick={() => setDrawerOpen(false)}
                    className="w-8 h-8 rounded-lg border border-foreground/15 hover:border-red-500 hover:text-red-500 flex items-center justify-center transition-colors cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                {/* User Account Card or Guest Auth CTAs */}
                <div className="p-4 border-b border-foreground/10">
                  {user ? (
                    <Link
                      href="/profile"
                      onClick={() => setDrawerOpen(false)}
                      className="flex items-center gap-3 p-2.5 rounded-xl border border-primary/35 bg-primary/10 hover:bg-primary/15 transition-colors"
                    >
                      <div className="w-10 h-10 rounded-full bg-primary text-black font-extrabold text-sm flex items-center justify-center shrink-0">
                        {profileInitials}
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="text-sm font-bold truncate">
                          {user.user.name || "Sneaker Member"}
                        </div>
                        <div className="text-xs text-foreground/65 truncate">
                          {user.user.email}
                        </div>
                      </div>
                      <ChevronRight className="w-4 h-4 text-primary shrink-0" />
                    </Link>
                  ) : (
                    <div className="flex flex-col gap-2">
                      <p className="text-xs text-foreground/65 font-medium">
                        Sign in to save favourites, manage your cart, and track
                        orders.
                      </p>
                      <div className="grid grid-cols-2 gap-2">
                        <Link
                          href="/auth?mode=signin"
                          onClick={() => setDrawerOpen(false)}
                          className="inline-flex items-center justify-center gap-1.5 py-2 px-2.5 rounded-lg border border-primary/60 text-xs font-bold hover:bg-primary/10 transition-colors"
                        >
                          <LogIn className="w-3.5 h-3.5 text-primary" />
                          <span>{t("signin")}</span>
                        </Link>
                        <Link
                          href="/auth?mode=signup"
                          onClick={() => setDrawerOpen(false)}
                          className="inline-flex items-center justify-center gap-1.5 py-2 px-2.5 rounded-lg bg-primary text-black text-xs font-bold shadow-[0_0_10px_rgba(36,248,156,0.3)] transition-all"
                        >
                          <UserPlus className="w-3.5 h-3.5" />
                          <span>{t("signup")}</span>
                        </Link>
                      </div>
                    </div>
                  )}
                </div>

                {/* All Navigation Routes */}
                <nav className="p-3 flex flex-col gap-1">
                  <div className="px-2.5 pb-1 text-[11px] font-bold uppercase tracking-wider text-foreground/45">
                    Navigation
                  </div>
                  {drawerLinks.map((item) => {
                    const Icon = item.icon;
                    const isActive =
                      currentSection === item.section &&
                      !(
                        item.section === "profile" &&
                        typeof window !== "undefined" &&
                        window.location.search.includes("mode=favourites")
                      );
                    return (
                      <Link
                        key={item.href}
                        href={item.href}
                        onClick={() => setDrawerOpen(false)}
                        className={cn(
                          "flex items-center justify-between px-3 py-2.5 rounded-xl text-sm font-semibold transition-all",
                          isActive
                            ? "bg-primary text-black shadow-[0_0_12px_rgba(36,248,156,0.3)]"
                            : "text-foreground/85 hover:bg-foreground/5"
                        )}
                      >
                        <span className="flex items-center gap-3">
                          <Icon
                            className={cn(
                              "w-4 h-4",
                              isActive ? "text-black" : "text-primary"
                            )}
                          />
                          <span>{item.label}</span>
                        </span>
                        <ChevronRight
                          className={cn(
                            "w-4 h-4 opacity-50",
                            isActive ? "opacity-100" : ""
                          )}
                        />
                      </Link>
                    );
                  })}
                </nav>
              </div>

              {/* Bottom Controls (Theme + Logout) */}
              <div className="p-3 border-t border-foreground/10 flex flex-col gap-2">
                {mounted && (
                  <button
                    type="button"
                    onClick={() => setTheme(isDark ? "light" : "dark")}
                    className="flex items-center justify-between w-full px-3 py-2 rounded-xl border border-foreground/10 bg-background/60 text-xs font-semibold cursor-pointer hover:border-primary/50 transition-colors"
                  >
                    <span className="flex items-center gap-2">
                      {isDark ? (
                        <Sun className="w-4 h-4 text-primary" />
                      ) : (
                        <Moon className="w-4 h-4 text-primary" />
                      )}
                      <span>{isDark ? "Light Mode" : "Dark Mode"}</span>
                    </span>
                    <span className="text-[11px] text-foreground/55">
                      Switch
                    </span>
                  </button>
                )}

                {user && (
                  <button
                    type="button"
                    onClick={handleDrawerLogout}
                    className="flex items-center justify-center gap-2 w-full py-2.5 px-3 rounded-xl bg-red-500/12 text-red-500 hover:bg-red-500 hover:text-white text-sm font-bold transition-colors cursor-pointer"
                  >
                    <LogOut className="w-4 h-4" />
                    <span>{t("Logout")}</span>
                  </button>
                )}
              </div>
            </motion.aside>
          </div>
        )}
      </AnimatePresence>
    </>
  );
};

export default NavBar;
