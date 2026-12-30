"use client";
import InfiniteScrollCards from "@/components/InfiniteScroll";
import Breadcrumb from "@/components/ui/Breadcrumb";
import { useAuth } from "@/context/AuthContext";
import { useCustomToast } from "@/context/CustomToastContext";
import { useApiMutation } from "@/hooks/useApiMutation";
import useApiQuery from "@/hooks/useApiQuery";
import { TestimonialType } from "@/types/types";
import { MessageSquareQuote, Send, Star } from "lucide-react";
import { useTranslations } from "next-intl";
import React, { useState } from "react";

const Page = () => {
  const [messageValue, setMessageValue] = useState("");

  const { user } = useAuth();
  const t = useTranslations("Testimonials");
  const toastT = useTranslations("Toast");
  const { showToast } = useCustomToast();

  const {
    data: testimonials = [],
    isLoading,
    isError,
    refetch,
  } = useApiQuery<TestimonialType[]>("/sneakers/testimonials", {
    key: ["TestimonialsPage"],
  });

  const { mutate: handleSendMessage, isPending } = useApiMutation<
    { message: string },
    { message: string }
  >("/user/contactMessage", "post");

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (user?.user?.id) {
      if (messageValue.trim().length <= 0) {
        showToast("warning", toastT("Please write at least one word"));
        return;
      }
      handleSendMessage(
        { message: messageValue.trim() },
        {
          onSuccess: () => {
            showToast("success", toastT("Your message has submitted"));
            setMessageValue("");
          },
          onError: (error) => {
            showToast("error", toastT("Failed to perform the action"));
            console.error("submit error:", error);
          },
        }
      );
    } else {
      showToast("warning", toastT("Please sign in or sign up first"));
    }
  };

  return (
    <div className="lg:px-[60px] md:px-[40px] sm:px-[30px] px-[20px] pt-4 pb-16 min-h-[calc(100vh-76px)]">
      <Breadcrumb items={[{ label: t("Testimonials") }]} />

      <div className="flex flex-col items-center mt-6 gap-2 text-center">
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-primary/15 border border-primary/35 text-xs font-bold text-foreground">
          <Star className="w-3.5 h-3.5 text-yellow-400 fill-yellow-400" />
          4.9 / 5 Average Customer Rating
        </span>
        <h1 className="md:text-4xl sm:text-3xl text-2xl font-extrabold mt-1">
          {t("Our customers love shopping with us!")}
        </h1>
        <p className="max-w-2xl text-sm sm:text-base text-foreground/70">
          {t(
            "Their kind words reflect our commitment to quality, service, and a seamless experience"
          )}
        </p>
      </div>

      {/* Infinite Marquee of Real Customer Testimonials */}
      <div className="relative mt-6">
        {isLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 py-4 animate-pulse">
            {[1, 2, 3].map((i) => (
              <div
                key={i}
                className="h-36 rounded-2xl bg-varWhite border border-foreground/10"
              />
            ))}
          </div>
        ) : isError ? (
          <div className="my-6 p-5 rounded-2xl border border-red-500/40 bg-red-500/10 flex flex-col sm:flex-row items-center justify-between gap-3">
            <span className="text-sm text-red-600 dark:text-red-400">
              Unable to load customer testimonials from the server.
            </span>
            <button
              type="button"
              onClick={() => refetch()}
              className="px-4 py-1.5 rounded-lg bg-primary text-black font-bold text-xs cursor-pointer"
            >
              Retry
            </button>
          </div>
        ) : (
          <>
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-0 left-0 w-12 sm:w-24 z-10 bg-gradient-to-r from-background to-transparent"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-0 right-0 w-12 sm:w-24 z-10 bg-gradient-to-l from-background to-transparent"
            />
            <InfiniteScrollCards
              testimonials={testimonials}
              speed={55}
              direction="left"
            />
          </>
        )}
      </div>

      {/* Share Experience Form Card */}
      <div className="max-w-2xl mx-auto mt-10 rounded-3xl border border-primary/35 bg-varWhite p-6 sm:p-8 shadow-lg flex flex-col gap-4">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-xl bg-primary/15 border border-primary/35 flex items-center justify-center shrink-0">
            <MessageSquareQuote className="w-5 h-5 text-primary" />
          </div>
          <div>
            <h2 className="text-lg sm:text-2xl font-extrabold">
              {t("Want to share your own experience?")}
            </h2>
            <p className="text-xs sm:text-sm text-foreground/65">
              {t(
                "Be part of our growing family of satisfied customers—share your thoughts today!"
              )}
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-3">
          <div className="rounded-xl border border-primary/45 focus-within:border-primary bg-background/60 h-32 overflow-hidden">
            <textarea
              name="message"
              id="testimonial-message"
              placeholder="Tell us about your sneakers, comfort, or delivery experience..."
              className="w-full h-full p-3.5 text-sm resize-none bg-transparent focus:outline-none"
              value={messageValue}
              onChange={(e) => setMessageValue(e.target.value)}
            />
          </div>
          <div className="flex justify-end">
            <button
              type="submit"
              disabled={isPending}
              className="inline-flex items-center gap-2 cursor-pointer px-5 py-2.5 rounded-xl bg-primary text-black font-extrabold text-sm shadow-[0_0_14px_rgba(36,248,156,0.35)] hover:brightness-105 transition-all disabled:opacity-50"
            >
              <span>{isPending ? "Submitting..." : t("Submit")}</span>
              <Send className="w-3.5 h-3.5" />
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default Page;
