"use client";

import React, { createContext, useCallback, useContext, useRef, useState } from "react";

type ToastType = "success" | "error" | "warning" | "info" | "loading";

interface Toast {
  id: string;
  type: ToastType;
  title?: string;
  message: string;
  visible: boolean;
}

interface CustomToastContextType {
  toasts: Toast[];
  showToast: {
    (type: ToastType, title: string, message?: string): void;
    (type: "loading", message: string): void;
  };
  removeToast: (id: string) => void;
  showLoadingToast: (message: string) => void;
  hideLoadingToast: () => void;
}

const CustomToastContext = createContext<CustomToastContextType | null>(null);

export const useCustomToast = () => {
  const ctx = useContext(CustomToastContext);
  if (!ctx)
    throw new Error("useCustomToast must be used within CustomToastProvider");
  return ctx;
};

export const CustomToastProvider = ({
  children,
}: {
  children: React.ReactNode;
}) => {
  const [toasts, setToasts] = useState<Toast[]>([]);
  const recentKeysRef = useRef<Map<string, number>>(new Map());
  const timersRef = useRef<Map<string, ReturnType<typeof setTimeout>>>(
    new Map()
  );

  const removeToast = useCallback((id: string) => {
    const existingTimer = timersRef.current.get(id);
    if (existingTimer) {
      clearTimeout(existingTimer);
      timersRef.current.delete(id);
    }

    setToasts((prev) =>
      prev.map((t) => (t.id === id ? { ...t, visible: false } : t))
    );

    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 350);
  }, []);

  const showToast = useCallback(
    (type: ToastType, title: string, message?: string) => {
      const normalizedTitle = (title || "").trim();
      const normalizedMessage = (message || "").trim();
      const dedupeKey = `${type}::${normalizedTitle}::${normalizedMessage}`;
      const now = Date.now();
      const lastShownAt = recentKeysRef.current.get(dedupeKey) ?? 0;

      // Prevent identical toasts from firing twice within 1.5s
      if (now - lastShownAt < 1500) {
        return;
      }
      recentKeysRef.current.set(dedupeKey, now);

      // Clean up old dedupe entries
      for (const [k, ts] of recentKeysRef.current.entries()) {
        if (now - ts > 5000) recentKeysRef.current.delete(k);
      }

      const id = crypto.randomUUID();
      const newToast: Toast = {
        id,
        type,
        title: normalizedTitle,
        message: normalizedMessage,
        visible: false,
      };

      setToasts((prev) => {
        // Also prevent duplicate visible toast with the same type/title/message
        const duplicate = prev.some(
          (t) =>
            t.visible &&
            t.type === type &&
            (t.title || "").trim() === normalizedTitle &&
            t.message.trim() === normalizedMessage
        );
        if (duplicate) return prev;
        // Keep max 4 toasts stacked cleanly
        return [...prev.slice(-3), newToast];
      });

      setTimeout(() => {
        setToasts((prev) =>
          prev.map((t) => (t.id === id ? { ...t, visible: true } : t))
        );
      }, 10);

      if (type !== "loading") {
        const timer = setTimeout(() => removeToast(id), 4500);
        timersRef.current.set(id, timer);
      }
    },
    [removeToast]
  );

  const showLoadingToast = useCallback((message: string) => {
    setToasts((prev) => {
      const alreadyExists = prev.some((t) => t.type === "loading");
      if (alreadyExists) return prev;
      return [
        ...prev,
        {
          id: crypto.randomUUID(),
          type: "loading",
          message,
          visible: false,
        },
      ];
    });

    setTimeout(() => {
      setToasts((prev) =>
        prev.map((t) => (t.type === "loading" ? { ...t, visible: true } : t))
      );
    }, 250);
  }, []);

  const hideLoadingToast = useCallback(() => {
    setToasts((prev) =>
      prev.map((t) => (t.type === "loading" ? { ...t, visible: false } : t))
    );

    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.type !== "loading"));
    }, 350);
  }, []);

  return (
    <CustomToastContext.Provider
      value={{
        toasts,
        showToast,
        removeToast,
        showLoadingToast,
        hideLoadingToast,
      }}
    >
      {children}
    </CustomToastContext.Provider>
  );
};
