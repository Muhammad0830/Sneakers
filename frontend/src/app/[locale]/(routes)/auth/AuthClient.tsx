"use client";
import React, { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { useTranslations } from "next-intl";
import Button from "@/components/ui/CustomButton";
import Breadcrumb from "@/components/ui/Breadcrumb";
import { Link, useRouter } from "@/i18n/navigation";
import { cn } from "@/lib/utils";
import Image from "next/image";
import GoogleIconSVG from "@/components/ui/GoogleIconSVG";
import { useAuth } from "@/context/AuthContext";
import { useCustomToast } from "@/context/CustomToastContext";
import { Eye, EyeOff, Lock, Mail, User as UserIcon } from "lucide-react";

export default function AuthClient() {
  const searchParams = useSearchParams();
  const t = useTranslations("Auth");
  const toastT = useTranslations("Toast");

  const modeFromUrl = searchParams.get("mode") || "signup";

  const [customMode, setCustomMode] = useState<"signin" | "signup">(
    modeFromUrl === "signin" ? "signin" : "signup"
  );
  const { login, register, loading, error, setError, success, setSuccess } =
    useAuth();
  const { showToast } = useCustomToast();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const router = useRouter();

  useEffect(() => {
    const resolvedMode = modeFromUrl === "signin" ? "signin" : "signup";
    setCustomMode(resolvedMode);
  }, [modeFromUrl]);

  useEffect(() => {
    if (error !== null) {
      showToast(
        "error",
        error === "login"
          ? "Failed to login"
          : error === "signup"
          ? "Failed to signup"
          : "Failed to Logout",
        error === "login"
          ? "Please check your credentials (and email confirmation) and try again."
          : error === "signup"
          ? "Please verify your email format and password (min 6 chars)."
          : "Internal server error"
      );
      setError(null);
    }
  }, [error]); // eslint-disable-line

  useEffect(() => {
    if (
      success &&
      (success === "login" || success === "signup" || success === "logout")
    ) {
      showToast(
        "success",
        toastT("Successfull"),
        toastT(
          success === "login"
            ? "Welcome back"
            : success === "signup"
            ? "Your journey begins here"
            : "Come back anytime"
        )
      );
      const action = success;
      setSuccess(null);
      if (action === "login") router.push("/home");
      else if (action === "signup") router.push("/home");
    }
  }, [success]); // eslint-disable-line

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;

    if (customMode === "signup") {
      if (name.trim() && email.trim() && password) {
        setSubmitting(true);
        try {
          await register(name.trim(), email.trim(), password);
        } finally {
          setSubmitting(false);
        }
      } else {
        showToast(
          "warning",
          toastT("Warning"),
          toastT("Please fill all the fields")
        );
      }
    } else {
      if (email.trim() && password) {
        setSubmitting(true);
        try {
          await login(email.trim(), password);
        } finally {
          setSubmitting(false);
        }
      } else {
        showToast(
          "warning",
          toastT("Warning"),
          toastT("Please fill all the fields")
        );
      }
    }
  };

  const handleGoogleClick = () => {
    showToast(
      "info",
      "Email & Password Active",
      "Please sign in or register with your email and password."
    );
  };

  if (loading) {
    return (
      <div className="lg:px-[60px] md:px-[40px] sm:px-[30px] px-[20px] pt-4 pb-16 min-h-[calc(100vh-76px)] flex flex-col gap-6">
        <div className="h-7 w-44 rounded-lg bg-foreground/10 animate-pulse" />
        <div className="flex-1 flex items-center justify-center">
          <div className="w-full max-w-[880px] h-[440px] rounded-3xl bg-varWhite border border-primary/30 animate-pulse" />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-[calc(100vh-76px)] lg:px-[60px] md:px-[40px] sm:px-[30px] px-[20px] pt-4 pb-14 flex flex-col">
      <Breadcrumb
        items={[
          { label: customMode === "signin" ? t("Sign In") : t("SignUp") },
        ]}
      />

      <div className="flex-1 flex items-center justify-center mt-6">
        <div className="relative w-full max-w-[900px] flex items-center justify-between gap-6 rounded-3xl border-2 border-primary/45 bg-varWhite shadow-xl overflow-hidden p-6 sm:p-8 min-h-[470px]">
          {/* Sign Up Form Panel */}
          <div
            className={cn(
              "sm:w-1/2 w-full flex flex-col gap-3 items-center transition-all duration-700 z-10",
              customMode === "signin"
                ? "sm:opacity-0 sm:-translate-x-[150%] hidden sm:flex pointer-events-none"
                : "opacity-100 translate-x-0 flex"
            )}
          >
            <div className="text-primary text-3xl sm:text-4xl font-extrabold">
              {t("SignUp")}
            </div>
            <p className="text-center text-sm sm:text-base text-foreground/70 max-w-xs">
              {t("Create an account and shop your favorites!")}
            </p>

            <form
              onSubmit={handleSubmit}
              className="w-full flex flex-col gap-3 mt-2"
            >
              <div className="relative flex items-center">
                <UserIcon className="w-4 h-4 text-foreground/45 absolute left-3 pointer-events-none" />
                <input
                  onChange={(e) => setName(e.target.value)}
                  value={name}
                  type="text"
                  className="w-full h-11 pl-9 pr-3 rounded-xl border border-foreground/15 bg-background/60 text-sm focus:outline-none focus:border-primary"
                  placeholder={t("Name")}
                />
              </div>

              <div className="relative flex items-center">
                <Mail className="w-4 h-4 text-foreground/45 absolute left-3 pointer-events-none" />
                <input
                  onChange={(e) => setEmail(e.target.value)}
                  value={email}
                  type="email"
                  className="w-full h-11 pl-9 pr-3 rounded-xl border border-foreground/15 bg-background/60 text-sm focus:outline-none focus:border-primary"
                  placeholder={t("Email")}
                />
              </div>

              <div className="relative flex items-center">
                <Lock className="w-4 h-4 text-foreground/45 absolute left-3 pointer-events-none" />
                <input
                  onChange={(e) => setPassword(e.target.value)}
                  value={password}
                  type={showPassword ? "text" : "password"}
                  className="w-full h-11 pl-9 pr-10 rounded-xl border border-foreground/15 bg-background/60 text-sm focus:outline-none focus:border-primary"
                  placeholder={t("Password")}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((p) => !p)}
                  aria-label="Toggle password visibility"
                  className="absolute right-3 text-foreground/50 hover:text-foreground cursor-pointer"
                >
                  {showPassword ? (
                    <EyeOff className="w-4 h-4" />
                  ) : (
                    <Eye className="w-4 h-4" />
                  )}
                </button>
              </div>

              <div className="flex flex-col sm:flex-row items-center gap-2.5 w-full pt-1">
                <Button
                  type="submit"
                  disabled={submitting}
                  wrapperClassName="flex-1 w-full sm:w-auto"
                  className="flex justify-center items-center text-white font-bold py-2.5"
                >
                  {submitting ? "Creating..." : t("Register")}
                </Button>
                <button
                  type="button"
                  onClick={handleGoogleClick}
                  className="flex-1 w-full sm:w-auto cursor-pointer py-2.5 px-3 flex items-center justify-center gap-1.5 border border-foreground/15 hover:border-primary rounded-lg text-sm font-semibold transition-colors"
                >
                  <GoogleIconSVG />
                  <span>{t("withGoogle")}</span>
                </button>
              </div>

              <div className="text-center text-sm flex gap-1.5 items-center justify-center pt-1">
                <span className="text-foreground/70">
                  {t("Already have an Account?")}
                </span>
                <Link
                  onClick={() => {
                    setCustomMode("signin");
                  }}
                  href="/auth?mode=signin"
                >
                  <span className="text-primary font-bold hover:underline">
                    {t("sign in")}
                  </span>
                </Link>
              </div>
            </form>
          </div>

          {/* Sign In Form Panel */}
          <div
            className={cn(
              "sm:w-1/2 w-full flex flex-col gap-3 items-center justify-center transition-all duration-700 z-10",
              customMode === "signin"
                ? "opacity-100 translate-x-0 flex"
                : "sm:opacity-0 sm:translate-x-[150%] hidden sm:flex pointer-events-none"
            )}
          >
            <div className="text-primary text-3xl sm:text-4xl font-extrabold">
              {t("Sign In")}
            </div>
            <p className="text-center text-sm sm:text-base text-foreground/70 max-w-xs">
              {t("Welcome back")}
            </p>

            <form
              onSubmit={handleSubmit}
              className="w-full flex flex-col gap-3 mt-2"
            >
              <div className="relative flex items-center">
                <Mail className="w-4 h-4 text-foreground/45 absolute left-3 pointer-events-none" />
                <input
                  onChange={(e) => setEmail(e.target.value)}
                  value={email}
                  type="email"
                  className="w-full h-11 pl-9 pr-3 rounded-xl border border-foreground/15 bg-background/60 text-sm focus:outline-none focus:border-primary"
                  placeholder={t("Email")}
                />
              </div>

              <div className="relative flex items-center">
                <Lock className="w-4 h-4 text-foreground/45 absolute left-3 pointer-events-none" />
                <input
                  onChange={(e) => setPassword(e.target.value)}
                  value={password}
                  type={showPassword ? "text" : "password"}
                  className="w-full h-11 pl-9 pr-10 rounded-xl border border-foreground/15 bg-background/60 text-sm focus:outline-none focus:border-primary"
                  placeholder={t("Password")}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((p) => !p)}
                  aria-label="Toggle password visibility"
                  className="absolute right-3 text-foreground/50 hover:text-foreground cursor-pointer"
                >
                  {showPassword ? (
                    <EyeOff className="w-4 h-4" />
                  ) : (
                    <Eye className="w-4 h-4" />
                  )}
                </button>
              </div>

              <div className="flex flex-col sm:flex-row items-center gap-2.5 w-full pt-1">
                <Button
                  type="submit"
                  disabled={submitting}
                  wrapperClassName="flex-1 w-full sm:w-auto"
                  className="flex justify-center items-center text-white font-bold py-2.5"
                >
                  {submitting ? "Signing in..." : t("Login")}
                </Button>
                <button
                  type="button"
                  onClick={handleGoogleClick}
                  className="flex-1 w-full sm:w-auto cursor-pointer py-2.5 px-3 flex items-center justify-center gap-1.5 border border-foreground/15 hover:border-primary rounded-lg text-sm font-semibold transition-colors"
                >
                  <GoogleIconSVG />
                  <span>{t("withGoogle")}</span>
                </button>
              </div>

              <div className="text-center text-sm flex gap-1.5 items-center justify-center pt-1">
                <span className="text-foreground/70">
                  {t("Don't have an Account?")}
                </span>
                <Link
                  onClick={() => {
                    setCustomMode("signup");
                  }}
                  href="/auth?mode=signup"
                >
                  <span className="text-primary font-bold hover:underline">
                    {t("sign up")}
                  </span>
                </Link>
              </div>
            </form>
          </div>

          {/* Animated Sneaker Visual Panel (Desktop/Tablet) with symmetric mirrored gradient */}
          <div
            className={cn(
              "absolute w-1/2 h-full sm:flex hidden items-center justify-center left-0 top-0 overflow-hidden transition-transform duration-700 pointer-events-none",
              customMode === "signin" ? "translate-x-0" : "translate-x-full"
            )}
          >
            {/* Left-anchored gradient (active in Sign In: outer left green -> center soft whitish-green) */}
            <div
              className={cn(
                "absolute inset-0 bg-gradient-to-r from-primary/18 via-primary/6 to-transparent transition-opacity duration-700",
                customMode === "signin" ? "opacity-100" : "opacity-0"
              )}
            />
            {/* Right-anchored mirrored gradient (active in Sign Up: outer right green -> center soft whitish-green) */}
            <div
              className={cn(
                "absolute inset-0 bg-gradient-to-l from-primary/18 via-primary/6 to-transparent transition-opacity duration-700",
                customMode === "signup" ? "opacity-100" : "opacity-0"
              )}
            />
            <div
              className={cn(
                "relative z-10 md:w-[320px] w-[240px] aspect-square transition-transform duration-700",
                customMode === "signin"
                  ? "rotate-0 translate-y-0"
                  : "-rotate-25 -translate-y-3"
              )}
            >
              <Image
                src="/sneakers.png"
                alt="sneakers"
                fill
                className="object-contain drop-shadow-2xl"
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
