"use client";
import { createContext, useCallback, useContext, useEffect, useState } from "react";
import {
  getProfile,
  loginUser,
  logoutUser,
  registerUser,
} from "@/services/auth";
import { clearAccessToken, setAccessToken } from "@/lib/api";
import supabase from "@/lib/supabase";
import { usePathname } from "next/navigation";
import { User } from "@/types/types";

type AuthContextType = {
  user: User | null;
  loading: boolean;
  error: "login" | "signup" | "logout" | null;
  login: (email: string, password: string) => Promise<void>;
  register: (name: string, email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  logoutConfirmOpen: boolean;
  setLogoutConfirmOpen: React.Dispatch<React.SetStateAction<boolean>>;
  requestLogout: () => void;
  setError: React.Dispatch<
    React.SetStateAction<"login" | "signup" | "logout" | null>
  >;
  success: "login" | "signup" | "logout" | null;
  setSuccess: React.Dispatch<
    React.SetStateAction<"login" | "signup" | "logout" | null>
  >;
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [logoutConfirmOpen, setLogoutConfirmOpen] = useState(false);
  const pathname = usePathname();
  const [error, setError] = useState<"login" | "signup" | "logout" | null>(
    null
  );
  const [success, setSuccess] = useState<"login" | "signup" | "logout" | null>(
    null
  );

  const syncProfile = useCallback(async () => {
    try {
      const profile = await getProfile();
      setUser(profile);
    } catch {
      setUser(null);
    }
  }, []);

  useEffect(() => {
    let mounted = true;

    supabase.auth
      .getSession()
      .then(async ({ data: { session } }) => {
        if (!mounted) return;
        setAccessToken(session?.access_token ?? null);
        if (session?.access_token) {
          await syncProfile();
        } else {
          setUser(null);
        }
      })
      .finally(() => {
        if (mounted) setLoading(false);
      });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(async (_event, session) => {
      if (!mounted) return;
      if (session?.access_token) {
        setAccessToken(session.access_token);
        await syncProfile();
      } else {
        clearAccessToken();
        setUser(null);
      }
    });

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, [syncProfile]);

  useEffect(() => {
    if (!loading) {
      syncProfile();
    }
  }, [pathname, loading, syncProfile]);

  const login = async (email: string, password: string) => {
    try {
      await loginUser({ email, password });
      await syncProfile();
      setSuccess("login");
    } catch (err: unknown) {
      setError("login");
      console.error("login error", err);
    }
  };

  const register = async (name: string, email: string, password: string) => {
    try {
      const authData = await registerUser({ name, email, password });
      if (authData.session?.access_token) {
        await syncProfile();
      } else {
        setUser(null);
      }
      setSuccess("signup");
    } catch (err: unknown) {
      setError("signup");
      console.error("signup error", err);
    }
  };

  const logout = async () => {
    try {
      await logoutUser();
      setUser(null);
      setSuccess("logout");
    } catch (err: unknown) {
      setError("logout");
      console.error("logout error", err);
    }
  };

  const requestLogout = useCallback(() => {
    setLogoutConfirmOpen(true);
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        login,
        register,
        logout,
        logoutConfirmOpen,
        setLogoutConfirmOpen,
        requestLogout,
        error,
        setError,
        success,
        setSuccess,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be inside AuthProvider");
  return ctx;
}
