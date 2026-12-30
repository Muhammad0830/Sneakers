"use client";
import React, { useState } from "react";
import { LogOut } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "./ui/dialog";

export default function LogoutConfirmDialog({
  open,
  onOpenChange,
  onConfirm,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onConfirm: () => Promise<void>;
}) {
  const [pending, setPending] = useState(false);

  const handleConfirm = async () => {
    if (pending) return;
    setPending(true);
    try {
      await onConfirm();
    } finally {
      setPending(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="!max-w-sm !w-[90vw] p-6 rounded-2xl bg-varWhite border border-primary/35 shadow-2xl">
        <div className="flex flex-col items-center text-center gap-3">
          <div className="w-14 h-14 rounded-2xl bg-red-500/12 border border-red-500/30 flex items-center justify-center">
            <LogOut className="w-7 h-7 text-red-500" />
          </div>
          <DialogTitle className="text-xl font-extrabold">
            Log out of your account?
          </DialogTitle>
          <DialogDescription className="text-sm text-foreground/65 leading-relaxed">
            You&apos;ll need to sign back in to access your cart, saved
            favourites, reviews, and order history.
          </DialogDescription>
        </div>

        <div className="grid grid-cols-2 gap-2.5 pt-2">
          <button
            type="button"
            disabled={pending}
            onClick={() => onOpenChange(false)}
            className="py-2.5 px-4 rounded-xl border border-foreground/15 hover:bg-foreground/5 text-sm font-semibold cursor-pointer transition-colors disabled:opacity-50"
          >
            Cancel
          </button>
          <button
            type="button"
            disabled={pending}
            onClick={handleConfirm}
            className="py-2.5 px-4 rounded-xl bg-red-500 hover:bg-red-600 text-white text-sm font-bold shadow-[0_0_12px_rgba(239,68,68,0.3)] cursor-pointer transition-all disabled:opacity-60 inline-flex items-center justify-center gap-2"
          >
            <LogOut className="w-4 h-4" />
            <span>{pending ? "Logging out..." : "Log Out"}</span>
          </button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
