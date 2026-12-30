"use client";
import React from "react";
import NavBar from "./NavBar";
import Footer from "./Footer";
import LogoutConfirmDialog from "./LogoutConfirmDialog";
import { useAuth } from "@/context/AuthContext";
import { useRouter } from "@/i18n/navigation";

const NavChildrenFooter = ({ children }: { children: React.ReactNode }) => {
  const { logoutConfirmOpen, setLogoutConfirmOpen, logout } = useAuth();
  const router = useRouter();

  const handleConfirmLogout = async () => {
    await logout();
    setLogoutConfirmOpen(false);
    router.push("/auth?mode=signin");
  };

  return (
    <div className="min-h-screen flex flex-col justify-between">
      <NavBar />
      <main className="pt-18 flex-1 overflow-x-hidden">{children}</main>
      <Footer />
      <LogoutConfirmDialog
        open={logoutConfirmOpen}
        onOpenChange={setLogoutConfirmOpen}
        onConfirm={handleConfirmLogout}
      />
    </div>
  );
};

export default NavChildrenFooter;
