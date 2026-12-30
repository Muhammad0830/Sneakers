"use client";
import Button from "@/components/ui/CustomButton";
import Breadcrumb from "@/components/ui/Breadcrumb";
import { useAuth } from "@/context/AuthContext";
import { useCustomToast } from "@/context/CustomToastContext";
import { useApiMutation } from "@/hooks/useApiMutation";
import { MailCheck, MapPin, Pencil, PhoneCall } from "lucide-react";
import { useTranslations } from "next-intl";
import React, { useState } from "react";

const ContactClient = () => {
  const [messageValue, setMessageValue] = useState("");

  const { user } = useAuth();
  const { showToast } = useCustomToast();
  const t = useTranslations("Contact");
  const toastT = useTranslations("Toast");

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
    } else showToast("warning", toastT("Please sign in or sign up first"));
  };

  return (
    <div className="lg:px-[60px] md:px-[40px] sm:px-[30px] px-[20px] pt-4 pb-16 min-h-[calc(100vh-76px)] flex flex-col">
      <Breadcrumb items={[{ label: t("Contact") }]} />

      <div className="max-w-5xl w-full mx-auto flex flex-col gap-6 flex-1 justify-center mt-6">
        <div className="flex flex-col gap-1">
          <span className="text-xs font-bold uppercase tracking-widest text-primary text-center md:text-left">
            24/7 Support
          </span>
          <h1 className="font-extrabold lg:text-4xl text-2xl sm:text-3xl mt-1 flex flex-col md:flex-row md:items-baseline md:justify-between gap-1 md:gap-4 text-center md:text-left">
            <span>{t("Any ideas or issues")}</span>
            <span className="text-primary">{t("Contact with Us!")}</span>
          </h1>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="flex flex-col gap-2 p-5 rounded-2xl border border-foreground/10 bg-varWhite shadow-xs">
            <div className="flex items-center gap-3">
              <div className="bg-primary text-black w-10 h-10 rounded-xl flex justify-center items-center shrink-0">
                <PhoneCall size={20} />
              </div>
              <h2 className="text-lg font-bold">{t("Call to us")}</h2>
            </div>
            <p className="text-xs text-foreground/60">
              {t("Call to us using this number")}
            </p>
            <a
              href="tel:+998944101551"
              className="text-sm font-bold hover:text-primary transition-colors"
            >
              +998 94 410 15 51
            </a>
          </div>

          <div className="flex flex-col gap-2 p-5 rounded-2xl border border-foreground/10 bg-varWhite shadow-xs">
            <div className="flex items-center gap-3">
              <div className="bg-primary text-black w-10 h-10 rounded-xl flex justify-center items-center shrink-0">
                <MailCheck size={20} />
              </div>
              <h2 className="text-lg font-bold">{t("Write to us")}</h2>
            </div>
            <p className="text-xs text-foreground/60">
              {t("Call to us using this email")}
            </p>
            <a
              href="mailto:abduqayumovm1@gmail.com"
              className="text-sm font-bold hover:text-primary transition-colors truncate"
            >
              abduqayumovm1@gmail.com
            </a>
          </div>

          <div className="flex flex-col gap-2 p-5 rounded-2xl border border-foreground/10 bg-varWhite shadow-xs">
            <div className="flex items-center gap-3">
              <div className="bg-primary text-black w-10 h-10 rounded-xl flex justify-center items-center shrink-0">
                <MapPin size={20} />
              </div>
              <h2 className="text-lg font-bold">Flagship Studio</h2>
            </div>
            <p className="text-xs text-foreground/60">
              Open daily · 09:00 – 21:00
            </p>
            <span className="text-sm font-bold">
              111 Bijoy Sarani, Dhaka, DH 1515
            </span>
          </div>
        </div>

        <form
          onSubmit={handleSubmit}
          className="flex flex-col gap-3 p-5 sm:p-6 rounded-2xl border border-primary/35 bg-varWhite shadow-md"
        >
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-3">
              <div className="bg-primary text-black w-10 h-10 rounded-xl flex justify-center items-center shrink-0">
                <Pencil size={18} />
              </div>
              <div className="text-base sm:text-xl font-bold">
                {t("Write your words here")}
              </div>
            </div>
            <div className="sm:flex hidden">
              <Button
                type="submit"
                disabled={isPending}
                className="text-sm font-bold"
              >
                {isPending ? "Sending..." : t("Submit")}
              </Button>
            </div>
          </div>

          <div className="rounded-xl border border-primary/45 focus-within:border-primary bg-background/60 h-36 overflow-hidden">
            <textarea
              name="message"
              id="contact-message"
              placeholder="How can our team help you?"
              className="w-full h-full p-3.5 text-sm resize-none bg-transparent focus:outline-none"
              value={messageValue}
              onChange={(e) => setMessageValue(e.target.value)}
            />
          </div>

          <div className="flex justify-end sm:hidden">
            <button
              type="submit"
              disabled={isPending}
              className="cursor-pointer px-5 py-2 rounded-xl bg-primary text-black font-bold text-sm"
            >
              {isPending ? "Sending..." : t("Submit")}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ContactClient;
