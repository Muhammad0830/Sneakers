"use client";
import React, { useEffect, useRef, useState } from "react";
import { useTranslations } from "next-intl";
import Button from "@/components/ui/CustomButton";
import { Link } from "@/i18n/navigation";
import SVGpathComponent, { SVGPathHandle } from "@/components/SVGpathComponent";
import Image from "next/image";
import SimpleButton from "@/components/ui/SimpleButton";
import useApiQuery from "@/hooks/useApiQuery";
import EmblaCarousel from "@/components/MobileTrending";
import AboutCard from "@/components/AboutCard";
import {
  Truck,
  Headset,
  ShieldCheck,
  CircleDollarSign,
  Coins,
  Sparkle,
  Star,
  ChevronRight,
  ChevronUp,
  ChevronDown,
  Check,
  PhoneCall,
  MailCheck,
  Pencil,
  Zap,
  Award,
  Flame,
  ArrowUpRight,
} from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import TestimonialCard from "@/components/TestimonialCard";
import { AboutCardType, TestimonialType, Trending } from "@/types/types";
import { useApiMutation } from "@/hooks/useApiMutation";
import { useCustomToast } from "@/context/CustomToastContext";
import { useAuth } from "@/context/AuthContext";

const AboutUsData = [
  {
    id: 1,
    title: "Free and Fast Delivery",
    thesis: "Free delivery for all orders over $100 - $200",
    icon: <Truck size={36} color="white" />,
  },
  {
    id: 2,
    title: "24/7 Customer Service",
    thesis: "Friendly 24/7 customer support",
    icon: <Headset size={36} color="white" />,
  },
  {
    id: 3,
    title: "Money Back Guarantee",
    thesis: "We return your money within 14-30 days",
    icon: <ShieldCheck size={36} color="white" />,
  },
  {
    id: 4,
    title: "Unbeatable Prices",
    thesis: "Get the best deals on all products every day",
    icon: <CircleDollarSign size={36} color="white" />,
  },
  {
    id: 5,
    title: "Buy Now, Pay Later",
    thesis: "Shop now and split your payments with easy plans",
    icon: <Coins size={36} color="white" />,
  },
  {
    id: 6,
    title: "Exclusive Member Discounts",
    thesis: "Special deals and offers for our members",
    icon: <Sparkle size={36} color="white" />,
  },
];

const HERO_FEATURES = [
  { icon: ShieldCheck, label: "100% Authentic" },
  { icon: Zap, label: "Air-Mesh Comfort" },
  { icon: Truck, label: "Free Express Shipping" },
];

const HERO_STATS = [
  { value: "30+", label: "Curated Styles" },
  { value: "4.9★", label: "Buyer Rating" },
  { value: "24/7", label: "Live Support" },
];

const ACCENT_SWATCHES = ["#111111", "#ffffff", "#ef4444", "#38bdf8", "#24f89c"];

const HomeClient = () => {
  const SVGpathComponentRef = useRef<SVGPathHandle>(null);
  const [isAnimating, setIsAnimating] = useState(false);
  const [centerIndex, setCenterIndex] = useState(0);
  const [slideDirection, setSlideDirection] = useState<1 | -1>(1);
  const [responsiveX, setYResponsive] = useState(0.8);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [width, setWidth] = useState(0);
  const [message, setMessage] = useState("");

  const { user } = useAuth();
  const TestimonialRef = useRef<HTMLDivElement>(null);
  const { showToast } = useCustomToast();

  const t = useTranslations("Home");
  const toastT = useTranslations("Toast");

  const {
    data: testimonialsApi = [],
    isError: testimonialsError,
    refetch: refetchTestimonials,
  } = useApiQuery<TestimonialType[]>("/sneakers/testimonials", {
    key: "Testimonials",
  });

  const {
    data: productsApi = [],
    isError: trendingError,
    refetch: refetchTrending,
  } = useApiQuery<Trending[]>("/sneakers/trending", { key: "Trending" });

  const { mutate: handleSendMessage, isPending: sendingMessage } =
    useApiMutation<{ message: string }, { message: string }>(
      "/user/contactMessage",
      "post"
    );

  const testimonials: TestimonialType[] = testimonialsApi;
  const products: Trending[] = productsApi;
  const displayProducts: Trending[] =
    products.length > 0
      ? products
      : [
          { id: 1, title: "AeroPulse Runner", description: "Featherweight daily trainer" },
          { id: 2, title: "StreetVibe Pro", description: "Responsive street silhouette" },
          { id: 3, title: "CloudStep Max", description: "Plush all-day cushioning" },
          { id: 4, title: "Velocity Knit", description: "Breathable engineered upper" },
          { id: 5, title: "Apex Court Low", description: "Timeless heritage grip" },
        ];

  useEffect(() => {
    const handleResize = () => {
      const w = window.innerWidth;
      setWidth(w / 3);
      if (w < 640) setYResponsive(1);
      else if (w < 768) setYResponsive(0.5);
      else if (w < 1024) setYResponsive(0.7);
      else setYResponsive(0.95);
    };

    handleResize();
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  const handleLeftRight = (number: number) => {
    if (testimonials.length === 0) return;
    setIsAnimating(true);
    if (number < testimonials.length && number >= 0) {
      setCurrentIndex(number);
      if (TestimonialRef.current && width) {
        TestimonialRef.current.style.transform = `translateX(-${
          width * number
        }px)`;
      }
    }
    setTimeout(() => {
      setIsAnimating(false);
    }, 510);
  };

  const handleClick = (newIndex: number, explicitDir?: 1 | -1) => {
    if (isAnimating || displayProducts.length === 0) return;

    const dir: 1 | -1 =
      explicitDir ?? (newIndex > centerIndex ? 1 : -1);

    let updatedIndex = newIndex;
    if (newIndex < 0) {
      updatedIndex = displayProducts.length - 1;
    } else if (newIndex >= displayProducts.length) {
      updatedIndex = 0;
    }

    if (updatedIndex === centerIndex) return;

    setSlideDirection(dir);
    setCenterIndex(updatedIndex);
    SVGpathComponentRef.current?.moveToIndex(updatedIndex);
  };

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (user?.user?.id) {
      if (message.trim().length <= 0) {
        showToast("warning", toastT("Please write at least one word"));
      } else {
        handleSendMessage(
          { message: message.trim() },
          {
            onSuccess: () => {
              showToast("success", toastT("Your message has submitted"));
              setMessage("");
            },
            onError: (err) => {
              showToast("error", toastT("Failed to perform the action"));
              console.error("submit error:", err);
            },
          }
        );
      }
    } else {
      showToast("warning", toastT("Please sign in or sign up first"));
    }
  };

  const slides = Array.from(Array(displayProducts.length).keys());
  const activeHeroProduct =
    displayProducts[centerIndex] ?? displayProducts[0];

  return (
    <div className="h-full">
      {trendingError ? (
        <div className="mx-4 sm:mx-16 mt-4 p-4 rounded-xl border border-red-500/50 bg-red-500/10 flex flex-col sm:flex-row items-center justify-between gap-3">
          <span className="text-sm sm:text-base text-red-600 dark:text-red-400">
            Unable to load trending products from the server.
          </span>
          <button
            onClick={() => refetchTrending()}
            className="px-3.5 py-1.5 rounded-lg bg-primary text-black text-sm font-bold cursor-pointer"
          >
            Retry
          </button>
        </div>
      ) : null}

      {/* MODERNIZED HERO SECTION */}
      <section className="relative z-10 min-h-[calc(100vh-76px)] w-full flex flex-col sm:flex-row items-center overflow-hidden sm:px-10 lg:px-16 px-4 pt-6 pb-14 mb-12">
        {/* Ambient Decorative Background Layer (unclickable) */}
        <div
          aria-hidden="true"
          className="pointer-events-none select-none absolute inset-0 overflow-hidden -z-20"
        >
          <div className="absolute -top-20 -left-20 w-96 h-96 rounded-full bg-primary/18 blur-3xl" />
          <div className="absolute top-1/3 right-10 w-[440px] h-[440px] rounded-full bg-primary/15 blur-3xl" />
          <div className="hidden lg:flex items-center justify-center absolute inset-0 text-[13vw] font-black tracking-tighter text-foreground/[0.035] uppercase">
            SNEAKER
          </div>
        </div>

        {/* Mobile Carousel */}
        <EmblaCarousel
          products={displayProducts}
          slides={slides}
          options={{ loop: true }}
          className="sm:hidden block w-full max-w-[340px] mx-auto"
        />

        {/* Left Editorial Content Column */}
        <motion.div
          initial={{ opacity: 0, y: 22 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, ease: "easeOut" }}
          className="lg:w-[46%] md:w-[52%] sm:w-[55%] w-full flex flex-col justify-center gap-5 sm:pr-4 z-20"
        >
          {/* Status / Drop Eyebrow Pill (unclickable) */}
          <div className="flex justify-center sm:justify-start">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full border border-primary/40 bg-varWhite/80 backdrop-blur-sm shadow-sm">
              <span className="relative flex h-2.5 w-2.5">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75" />
                <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-primary" />
              </span>
              <span className="text-xs font-bold tracking-wider uppercase text-foreground/85">
                New Season Drop · Limited Edition
              </span>
              <Flame className="w-3.5 h-3.5 text-primary" />
            </div>
          </div>

          {/* Headline & Subtitle */}
          <div className="flex flex-col gap-3">
            <h1 className="lg:text-5xl md:text-4xl text-3xl font-extrabold leading-[1.12] tracking-tight text-center sm:text-start">
              {t("MainTitle")}
            </h1>
            <p className="lg:text-lg text-sm sm:text-base text-center sm:text-start text-foreground/70 max-w-xl leading-relaxed">
              {t("MainThesis")}
            </p>
          </div>

          {/* Feature Highlights (unclickable informative chips) */}
          <div className="flex flex-wrap justify-center sm:justify-start gap-2">
            {HERO_FEATURES.map((feat) => {
              const Icon = feat.icon;
              return (
                <div
                  key={feat.label}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-foreground/10 bg-varWhite/75 backdrop-blur-xs text-xs font-semibold text-foreground/80"
                >
                  <Icon className="w-3.5 h-3.5 text-primary shrink-0" />
                  <span>{feat.label}</span>
                </div>
              );
            })}
          </div>

          {/* Primary & Secondary Action Buttons */}
          <div className="flex flex-wrap items-center justify-center sm:justify-start gap-3 pt-1">
            <Link href="/shop">
              <Button
                isLinkButton
                className="flex gap-2 transition-all duration-200 cursor-pointer items-center px-6 py-2.5 font-bold"
              >
                <span className="text-sm sm:text-base">{t("ShopNow")}</span>
                <ChevronRight size={20} color="white" />
              </Button>
            </Link>

            <Link
              href="/testimonials"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg border border-foreground/15 bg-varWhite/80 hover:border-primary hover:text-primary font-semibold text-sm transition-all"
            >
              <Award className="w-4 h-4 text-primary" />
              <span>Customer Reviews</span>
            </Link>
          </div>

          {/* Active Sneaker Spotlight Card + Live Store Stats */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 pt-2">
            {/* Active Spotlight Mini-Card with directional vertical slide + opacity */}
            <div className="lg:col-span-7 relative overflow-hidden rounded-2xl min-h-[82px]">
              <AnimatePresence
                mode="popLayout"
                initial={false}
                custom={slideDirection}
              >
                <motion.div
                  key={activeHeroProduct?.id ?? centerIndex}
                  custom={slideDirection}
                  variants={{
                    enter: (dir: 1 | -1) => ({
                      y: dir === 1 ? 42 : -42,
                      opacity: 0,
                    }),
                    center: {
                      y: 0,
                      opacity: 1,
                    },
                    exit: (dir: 1 | -1) => ({
                      y: dir === 1 ? -42 : 42,
                      opacity: 0,
                    }),
                  }}
                  initial="enter"
                  animate="center"
                  exit="exit"
                  transition={{
                    duration: 0.48,
                    ease: [0.22, 1, 0.36, 1],
                  }}
                  className="w-full h-full rounded-2xl border border-primary/35 bg-varWhite/85 backdrop-blur-sm p-3.5 shadow-sm flex items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-12 h-12 rounded-xl bg-primary/15 border border-primary/30 relative shrink-0 overflow-hidden">
                      <Image
                        src="/sneakers.png"
                        alt={activeHeroProduct?.title || "Sneaker"}
                        fill
                        className="object-contain p-1"
                      />
                    </div>
                    <div className="min-w-0">
                      <div className="text-[11px] font-bold uppercase tracking-wider text-primary">
                        Featured #{centerIndex + 1} / {displayProducts.length}
                      </div>
                      <div className="font-bold text-sm truncate">
                        {activeHeroProduct?.title ||
                          `Sneaker ${centerIndex + 1}`}
                      </div>
                      <div className="flex items-center gap-1 mt-1">
                        {ACCENT_SWATCHES.map((hex) => (
                          <span
                            key={hex}
                            style={{ backgroundColor: hex }}
                            className="w-2.5 h-2.5 rounded-full border border-foreground/25"
                          />
                        ))}
                      </div>
                    </div>
                  </div>

                  <Link
                    href={`/shop/${activeHeroProduct?.id || 1}`}
                    aria-label="Inspect featured sneaker"
                    className="w-9 h-9 rounded-xl bg-primary text-black flex items-center justify-center shrink-0 hover:brightness-105 shadow-[0_0_10px_rgba(36,248,156,0.35)] transition-all"
                  >
                    <ArrowUpRight className="w-4 h-4 stroke-[2.5]" />
                  </Link>
                </motion.div>
              </AnimatePresence>
            </div>

            {/* Stats Trio */}
            <div className="lg:col-span-5 grid grid-cols-3 gap-2">
              {HERO_STATS.map((stat) => (
                <div
                  key={stat.label}
                  className="rounded-xl border border-foreground/10 bg-varWhite/75 backdrop-blur-xs p-2.5 flex flex-col items-center justify-center text-center"
                >
                  <span className="text-base sm:text-lg font-extrabold text-primary leading-tight">
                    {stat.value}
                  </span>
                  <span className="text-[10px] sm:text-[11px] text-foreground/65 font-medium leading-tight mt-0.5">
                    {stat.label}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </motion.div>

        {/* Desktop Curved SVG Path + Interactive Sneaker Showcase */}
        <div className="hidden sm:flex flex-1 items-center justify-between relative min-h-[480px] lg:min-h-[540px]">
          {/* Curved SVG Path Track */}
          <div className="w-[48%] h-[460px] flex items-center justify-center relative z-10">
            <SVGpathComponent
              ref={SVGpathComponentRef}
              setIsAnimating={setIsAnimating}
              initialIndex={centerIndex}
              totalItems={displayProducts.length}
              onSelectDot={(idx) => handleClick(idx)}
            />
          </div>

          {/* Floating Sneaker Orbit Showcase */}
          <div className="w-[52%] h-[460px] relative flex items-center justify-center">
            {/* Soft spotlight halo behind active shoe */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute w-56 h-56 lg:w-72 lg:h-72 rounded-full bg-gradient-to-tr from-primary/30 via-primary/10 to-transparent blur-2xl"
            />

            {/* Floating Decorative Callout Chips (unclickable) */}
            <motion.div
              animate={{ y: [0, -8, 0] }}
              transition={{ duration: 3.6, repeat: Infinity, ease: "easeInOut" }}
              className="pointer-events-none hidden lg:flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-primary/40 bg-varWhite/90 backdrop-blur-md shadow-lg text-xs font-bold absolute top-8 right-4 z-30"
            >
              <Star className="w-3.5 h-3.5 text-yellow-400 fill-yellow-400" />
              <span>Top Rated Silhouette</span>
            </motion.div>

            <motion.div
              animate={{ y: [0, 8, 0] }}
              transition={{ duration: 4.2, repeat: Infinity, ease: "easeInOut" }}
              className="pointer-events-none hidden lg:flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-foreground/15 bg-varWhite/90 backdrop-blur-md shadow-lg text-xs font-semibold absolute bottom-20 left-0 z-30"
            >
              <Zap className="w-3.5 h-3.5 text-primary" />
              <span> Featherlight Sole</span>
            </motion.div>

            {displayProducts.map((item: Trending, index: number) => {
              const relativeIndex = index - centerIndex;
              const distance = Math.abs(relativeIndex);
              const scale = distance === 0 ? 1.85 : distance === 1 ? 1.0 : 0.35;
              const translateY = relativeIndex * 185;
              const translateX = distance * 95 * responsiveX;
              const rotate = relativeIndex * 22;

              return (
                <div
                  key={item.id ?? index}
                  onClick={() => {
                    if (distance === 1) handleClick(index);
                  }}
                  className={`absolute left-[12%] lg:left-[16%] top-[36%] transition-all duration-700 ease-in-out ${
                    distance === 1 ? "cursor-pointer" : ""
                  }`}
                  style={{
                    transform: `translateX(${translateX}px) translateY(${translateY}px) scale(${scale}) rotate(${rotate}deg)`,
                    zIndex: 20 - distance,
                    opacity: distance > 1 ? 0 : distance === 1 ? 0.65 : 1,
                    filter:
                      distance > 1
                        ? "blur(6px) drop-shadow(0 0px 0px rgba(0,0,0,0))"
                        : distance === 1
                        ? "blur(2.5px) drop-shadow(0 8px 12px rgba(0,0,0,0.12))"
                        : "blur(0px) drop-shadow(0 18px 25px rgba(0,0,0,0.22))",
                    transitionProperty: "transform, opacity, filter",
                    transitionDuration: "700ms",
                    transitionTimingFunction: "cubic-bezier(0.4, 0, 0.2, 1)",
                  }}
                >
                  <div className="relative lg:w-44 md:w-34 sm:w-28 aspect-square">
                    <Image
                      src="/sneakers.png"
                      fill
                      className="object-contain"
                      alt={item.title || "sneakers"}
                      priority={index === 0}
                    />
                  </div>
                </div>
              );
            })}

            {/* Sleek Up / Down Controls */}
            <div className="absolute bottom-2 left-1/2 -translate-x-1/2 z-40 flex items-center gap-2.5 bg-varWhite/85 backdrop-blur-md border border-foreground/15 px-3 py-1.5 rounded-full shadow-md">
              <button
                type="button"
                onClick={() => handleClick(centerIndex - 1, -1)}
                disabled={isAnimating}
                aria-label="Previous sneaker"
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold hover:bg-primary hover:text-black transition-colors cursor-pointer disabled:opacity-50"
              >
                <ChevronUp className="w-4 h-4" />
                <span>Prev</span>
              </button>
              <span className="text-xs font-bold text-foreground/50 tabular-nums">
                {centerIndex + 1}/{displayProducts.length}
              </span>
              <button
                type="button"
                onClick={() => handleClick(centerIndex + 1, 1)}
                disabled={isAnimating}
                aria-label="Next sneaker"
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold hover:bg-primary hover:text-black transition-colors cursor-pointer disabled:opacity-50"
              >
                <span>Next</span>
                <ChevronDown className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* About Us */}
      <section className="sm:px-16 px-6 flex items-center flex-col gap-5 my-12">
        <div className="flex flex-col items-center gap-2 text-center">
          <span className="text-xs font-bold uppercase tracking-widest text-primary">
            Why Choose Us
          </span>
          <h2 className="text-3xl sm:text-4xl font-extrabold">
            {t("AboutUs")}
          </h2>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 mt-4 w-full [grid-auto-rows:1fr]">
          {AboutUsData.map((item: AboutCardType, index: number) => (
            <motion.div
              key={item.id}
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.35, delay: index * 0.05 }}
            >
              <AboutCard item={item} />
            </motion.div>
          ))}
        </div>
      </section>

      {/* Pricing */}
      <section className="px-4 sm:px-16 my-16">
        <div className="flex flex-col items-center gap-2 text-center">
          <span className="text-xs font-bold uppercase tracking-widest text-primary">
            Membership Perks
          </span>
          <h2 className="text-3xl sm:text-4xl font-extrabold">
            {t("Pricing")}
          </h2>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 mt-8">
          <motion.div
            whileHover={{ y: -6 }}
            className="border border-foreground/15 px-5 py-7 rounded-2xl bg-varWhite flex flex-col items-center shadow-sm"
          >
            <div className="w-16 aspect-square bg-primary/15 border border-primary/40 flex justify-center items-center rounded-2xl mb-4">
              <Check size={36} className="text-primary" />
            </div>
            <div className="text-center text-2xl font-bold">
              {t("Sneakers Free")}
            </div>
            <div className="text-center my-2">
              <span className="text-3xl font-extrabold">$0.00</span>
              <span className="text-base font-normal text-foreground/60">
                /{t("Month")}
              </span>
            </div>
            <div className="flex flex-col gap-2 border-t border-foreground/10 pt-4 mt-2 w-full text-sm">
              <div className="flex gap-2 items-start">
                <Check size={18} className="text-primary shrink-0 mt-0.5" />
                <p>
                  {t("we return money within")} {t("14 days")}
                </p>
              </div>
              <div className="flex gap-2 items-start">
                <Check size={18} className="text-primary shrink-0 mt-0.5" />
                <p>{t("24/7 customer service")}</p>
              </div>
              <div className="flex gap-2 items-start">
                <Check size={18} className="text-primary shrink-0 mt-0.5" />
                <p>{t("special discounts up to")} 10%</p>
              </div>
              <div className="flex gap-2 items-start">
                <Check size={18} className="text-primary shrink-0 mt-0.5" />
                <p>{t("free delivery for all orders over")} $200</p>
              </div>
            </div>
          </motion.div>

          <motion.div
            whileHover={{ y: -6 }}
            className="relative border-2 border-primary px-5 py-7 rounded-2xl bg-varWhite flex flex-col items-center shadow-[0_0_24px_rgba(36,248,156,0.18)]"
          >
            <span className="absolute -top-3 px-3 py-0.5 rounded-full bg-primary text-black text-xs font-extrabold uppercase tracking-wider">
              Most Popular
            </span>
            <div className="w-16 aspect-square bg-primary flex justify-center items-center rounded-2xl mb-4 shadow-[0_0_16px_rgba(36,248,156,0.4)]">
              <Sparkle size={36} color="black" />
            </div>
            <div className="text-center text-2xl font-bold">
              {t("Sneakers Pro")}
            </div>
            <div className="text-center my-2">
              <span className="text-3xl font-extrabold text-primary">$2.99</span>
              <span className="text-base font-normal text-foreground/60">
                /{t("Month")}
              </span>
            </div>
            <div className="flex flex-col gap-2 border-t border-foreground/10 pt-4 mt-2 w-full text-sm">
              <div className="flex gap-2 items-start">
                <Check size={18} className="text-primary shrink-0 mt-0.5" />
                <p>
                  {t("we return money within")}{" "}
                  <span className="text-primary font-bold">{t("21 days")}</span>
                </p>
              </div>
              <div className="flex gap-2 items-start">
                <Check size={18} className="text-primary shrink-0 mt-0.5" />
                <p>{t("24/7 customer service")}</p>
              </div>
              <div className="flex gap-2 items-start">
                <Check size={18} className="text-primary shrink-0 mt-0.5" />
                <p>
                  {t("special discounts up to")}{" "}
                  <span className="text-primary font-bold">20%</span>
                </p>
              </div>
              <div className="flex gap-2 items-start">
                <Check size={18} className="text-primary shrink-0 mt-0.5" />
                <p>
                  {t("free delivery for all orders over")}{" "}
                  <span className="text-primary font-bold">$150</span>
                </p>
              </div>
              <div className="flex gap-2 items-start">
                <Check size={18} className="text-primary shrink-0 mt-0.5" />
                <p>
                  {t("split your payments for")} {t("2 Months")}
                </p>
              </div>
            </div>
          </motion.div>

          <motion.div
            whileHover={{ y: -6 }}
            className="border border-foreground/15 px-5 py-7 rounded-2xl bg-varWhite flex flex-col items-center shadow-sm"
          >
            <div className="w-16 aspect-square bg-primary/15 border border-primary/40 flex justify-center items-center rounded-2xl mb-4">
              <Star size={36} className="text-primary" />
            </div>
            <div className="text-center text-2xl font-bold capitalize">
              {t("Sneakers Premium")}
            </div>
            <div className="text-center my-2">
              <span className="text-3xl font-extrabold">$3.99</span>
              <span className="text-base font-normal text-foreground/60">
                /{t("Month")}
              </span>
            </div>
            <div className="flex flex-col gap-2 border-t border-foreground/10 pt-4 mt-2 w-full text-sm">
              <div className="flex gap-2 items-start">
                <Check size={18} className="text-primary shrink-0 mt-0.5" />
                <p>
                  {t("we return money within")}{" "}
                  <span className="text-primary font-bold">30 days</span>
                </p>
              </div>
              <div className="flex gap-2 items-start">
                <Check size={18} className="text-primary shrink-0 mt-0.5" />
                <p>{t("24/7 customer service")}</p>
              </div>
              <div className="flex gap-2 items-start">
                <Check size={18} className="text-primary shrink-0 mt-0.5" />
                <p>
                  {t("special discounts up to")}{" "}
                  <span className="text-primary font-bold">30%</span>
                </p>
              </div>
              <div className="flex gap-2 items-start">
                <Check size={18} className="text-primary shrink-0 mt-0.5" />
                <p>
                  {t("free delivery for all orders over")}{" "}
                  <span className="text-primary font-bold">$100</span>
                </p>
              </div>
              <div className="flex gap-2 items-start">
                <Check size={18} className="text-primary shrink-0 mt-0.5" />
                <p>
                  {t("split your payments for")}{" "}
                  <span className="text-primary font-bold">
                    {t("4 Months")}
                  </span>
                </p>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="px-4 md:px-16 sm:px-8 mb-30">
        <div className="flex flex-col items-center gap-2 text-center">
          <span className="text-xs font-bold uppercase tracking-widest text-primary">
            Community Love
          </span>
          <h2 className="text-3xl sm:text-4xl font-extrabold">
            {t("Testimonials")}
          </h2>
        </div>

        {testimonialsError ? (
          <div className="mt-6 p-4 rounded-xl border border-red-500/50 bg-red-500/10 flex flex-col sm:flex-row items-center justify-between gap-3">
            <span className="text-sm sm:text-base text-red-600 dark:text-red-400">
              Unable to load testimonials from the server.
            </span>
            <button
              onClick={() => refetchTestimonials()}
              className="px-3.5 py-1.5 rounded-lg bg-primary text-black text-sm font-bold cursor-pointer"
            >
              Retry
            </button>
          </div>
        ) : null}

        <div className="w-full flex sm:flex-row sm:px-0 px-5 flex-col sm:items-start items-center gap-15 relative mt-10">
          <div className="relative z-20 sm:w-1/2 min-w-[280px] max-w-[75%] flex flex-col gap-3 py-8 rounded-2xl border border-foreground/10 bg-varWhite/85 backdrop-blur-sm px-6 shadow-sm">
            <h3 className="lg:text-2xl md:text-xl text-lg font-bold sm:text-start text-center">
              {t("Our customers love shopping with us!")}
            </h3>
            <p className="lg:text-base text-sm text-foreground/70 sm:text-start text-center">
              {t(
                "Their kind words reflect our commitment to quality, service, and a seamless experience"
              )}
            </p>
            <Link
              href={"/testimonials"}
              className="flex sm:justify-start justify-center pt-1"
            >
              <Button isLinkButton className="md:text-md text-sm">
                {t("View More")}
              </Button>
            </Link>
          </div>

          <div className="sm:flex-1 sm:mx-0 mx-20 w-full sm:overflow-visible overflow-x-auto items-center sm:justify-center justify-start flex sm:self-end self-center">
            <div
              ref={TestimonialRef}
              className="flex sm:absolute relative sm:left-[60%] left-0 top-0 bottom-0 sm:items-center transition-transform duration-500"
              style={{ gap: width < 640 / 3 ? "2rem" : "0" }}
            >
              {testimonials.map((item: TestimonialType, index: number) => (
                <div
                  key={item.id ?? index}
                  className="sm:self-auto self-stretch sm:w-[33vw] w-[60vw] transition-all duration-500 ease-in-out"
                  style={{
                    scale:
                      width < 640 / 3
                        ? "1"
                        : index === currentIndex
                        ? "1"
                        : "0.75",
                    opacity:
                      width < 640 / 3
                        ? 1
                        : `${Math.abs(currentIndex - index) >= 2 ? 0 : 1}`,
                  }}
                >
                  <TestimonialCard
                    className="h-full"
                    item={item}
                    index={index}
                  />
                </div>
              ))}
            </div>
            <div className="sm:relative left-0 bottom-0 right-0 justify-center absolute flex gap-3 lg:translate-y-[250%] translate-y-[300%]">
              <div className="hidden sm:flex gap-3 items-center px-3 py-2 absolute -top-[50%] -translate-y-[100%]">
                {testimonials.map((item: TestimonialType, index: number) => (
                  <button
                    style={{
                      backgroundColor:
                        currentIndex === index
                          ? "var(--primary)"
                          : "transparent",
                    }}
                    key={item.id ?? index}
                    onClick={() => handleLeftRight(index)}
                    aria-label={`Testimonial ${index + 1}`}
                    className="w-3 h-3 rounded-full border border-primary cursor-pointer transition-colors duration-300"
                  />
                ))}
              </div>
              <SimpleButton
                disabled={isAnimating || currentIndex <= 0}
                onClick={() => handleLeftRight(currentIndex - 1)}
                className="px-3 cursor-pointer hidden sm:block border-primary text-primary font-bold disabled:opacity-40"
              >
                {t("Left")}
              </SimpleButton>
              <SimpleButton
                disabled={
                  isAnimating || currentIndex >= testimonials.length - 1
                }
                onClick={() => handleLeftRight(currentIndex + 1)}
                className="px-3 cursor-pointer hidden sm:block border-primary text-primary font-bold disabled:opacity-40"
              >
                {t("Right")}
              </SimpleButton>
            </div>
          </div>
        </div>
      </section>

      {/* Contact */}
      <section className="px-4 md:px-16 sm:px-8 mb-20">
        <div className="flex flex-col items-center gap-2 text-center mb-10">
          <span className="text-xs font-bold uppercase tracking-widest text-primary">
            Get In Touch
          </span>
          <h2 className="text-3xl sm:text-4xl font-extrabold">
            {t("Contact")}
          </h2>
        </div>
        <div className="flex sm:flex-row flex-col gap-6 items-stretch">
          <div className="lg:w-2/5 sm:w-1/2 w-full sm:px-0 px-2 flex flex-col justify-center gap-4">
            <h3 className="font-bold lg:text-3xl text-2xl flex flex-col gap-1 sm:items-start items-center">
              <span>{t("Any ideas or issues")}</span>
              <span className="text-primary">{t("Contact with Us!")}</span>
            </h3>

            <div className="font-normal lg:text-base text-sm text-foreground/75 flex flex-col gap-3 items-start">
              <span className="sm:text-start text-center">
                {t(
                  "You can contact with us using our email and phone number or writing here"
                )}
              </span>
              {!user && (
                <span className="text-start text-xs text-foreground/60">
                  {t(
                    "**If you are not signed up or signed in, please sign in/up first before writing here"
                  )}
                </span>
              )}
            </div>
            {!user && (
              <div className="sm:flex flex-row sm:justify-start items-center gap-4 justify-center hidden pt-1">
                <Link href="/auth?mode=signup">
                  <Button wrapperClassName="hover-trigger" isLinkButton>
                    {t("Sign Up")}
                  </Button>
                </Link>
                <Link href="/auth?mode=signin">
                  <Button
                    wrapperClassName="hover-target duration-300 transition-translate"
                    isLinkButton
                  >
                    {t("Sign In")}
                  </Button>
                </Link>
              </div>
            )}
          </div>

          <div className="flex-1 flex flex-col gap-4">
            <div className="flex lg:flex-row flex-col gap-4 w-full">
              <div className="flex flex-1 sm:flex-col flex-row sm:items-start sm:justify-start justify-between items-center gap-2 p-4 rounded-xl border border-foreground/10 bg-varWhite">
                <div className="flex flex-row gap-2.5 justify-start items-center">
                  <div className="bg-primary aspect-square sm:w-10 w-8 rounded-lg flex justify-center items-center">
                    <PhoneCall size={20} color={"black"} />
                  </div>
                  <h4 className="lg:text-xl sm:text-lg text-sm font-bold">
                    {t("Call to us")}
                  </h4>
                </div>
                <div>
                  <p className="text-xs text-foreground/60 sm:block hidden">
                    {t("Call to us using this number")}
                  </p>
                  <p className="text-sm font-semibold">+998 94 410 15 51</p>
                </div>
              </div>
              <div className="flex flex-1 sm:flex-col flex-row sm:items-start sm:justify-start justify-between items-center gap-2 p-4 rounded-xl border border-foreground/10 bg-varWhite">
                <div className="flex flex-row gap-2.5 justify-start items-center">
                  <div className="bg-primary aspect-square sm:w-10 w-8 rounded-lg flex justify-center items-center">
                    <MailCheck size={20} color={"black"} />
                  </div>
                  <h4 className="lg:text-xl sm:text-lg text-sm font-bold">
                    {t("Write to us")}
                  </h4>
                </div>
                <div>
                  <p className="text-xs text-foreground/60 sm:block hidden">
                    {t("Call to us using this email")}
                  </p>
                  <p className="text-sm font-semibold">
                    abduqayumovm1@gmail.com
                  </p>
                </div>
              </div>
            </div>

            <div className="flex flex-col gap-3 p-4 rounded-xl border border-foreground/10 bg-varWhite">
              <div className="flex flex-row gap-2.5 items-center">
                <div className="bg-primary aspect-square sm:w-10 w-8 rounded-lg flex justify-center items-center">
                  <Pencil size={18} color={"black"} />
                </div>
                <div className="lg:text-xl sm:text-lg text-sm font-bold flex-1">
                  {t("Write your words here")}
                </div>
                <div>
                  <Button
                    type="submit"
                    form="homeContactForm"
                    disabled={sendingMessage}
                    className="sm:text-sm text-xs"
                  >
                    {sendingMessage ? "Sending..." : t("Submit")}
                  </Button>
                </div>
              </div>
              <form
                onSubmit={handleSubmit}
                id="homeContactForm"
                className="h-28"
              >
                <div className="rounded-lg border border-primary/50 focus-within:border-primary h-full overflow-hidden bg-background/50">
                  <textarea
                    name="message"
                    id="home-message"
                    placeholder="Share your feedback or question..."
                    className="w-full h-full p-3 text-sm resize-none bg-transparent focus:outline-none"
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                  />
                </div>
              </form>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default HomeClient;
