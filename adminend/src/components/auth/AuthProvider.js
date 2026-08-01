"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { usePathname, useRouter } from "next/navigation";

import { fetchCurrentUser, logout as logoutRequest } from "@/lib/auth/adminAuth";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const router = useRouter();
  const pathname = usePathname();
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const refreshUser = useCallback(async () => {
    try {
      const profile = await fetchCurrentUser();
      setUser(profile);
      return profile;
    } catch {
      setUser(null);
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const task = Promise.resolve().then(refreshUser);
    void task;
  }, [refreshUser]);

  useEffect(() => {
    if (loading) return;

    if (!user && pathname !== "/") {
      router.replace("/");
      return;
    }

    if (user && pathname === "/") {
      router.replace("/dashboard");
    }
  }, [loading, user, pathname, router]);

  const logout = useCallback(async () => {
    await logoutRequest();
    setUser(null);
    router.replace("/");
  }, [router]);

  const value = useMemo(
    () => ({
      user,
      loading,
      setUser,
      refreshUser,
      logout,
    }),
    [user, loading, refreshUser, logout],
  );

  if (loading) {
    return (
      <div className="admin-page flex min-h-screen items-center justify-center bg-slate-50">
        <div className="w-full max-w-sm space-y-4 p-6">
          <div className="relative h-10 overflow-hidden rounded-lg bg-slate-200">
            <div className="absolute inset-0 -translate-x-full animate-shimmer bg-gradient-to-r from-transparent via-white/60 to-transparent" />
          </div>
          <div className="relative h-4 w-2/3 overflow-hidden rounded-lg bg-slate-200">
            <div className="absolute inset-0 -translate-x-full animate-shimmer bg-gradient-to-r from-transparent via-white/60 to-transparent" />
          </div>
          <p className="text-center text-sm text-slate-500">Loading admin portal...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return null;
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within AuthProvider");
  }
  return context;
}
