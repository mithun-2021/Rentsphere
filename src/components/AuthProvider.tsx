"use client";

import React, { createContext, useContext, useEffect, useState, useCallback } from "react";

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  role: string;
  avatarUrl: string | null;
  bio: string | null;
  city: string | null;
  isVerified: boolean;
  emailVerified: boolean;
  phoneVerified: boolean;
}

interface AuthContextValue {
  user: AuthUser | null;
  loading: boolean;
  wishlistIds: string[];
  unreadNotifications: number;
  selectedCity: string;
  setSelectedCity: (city: string) => void;
  refreshAuth: () => Promise<void>;
  toggleWishlist: (productId: string) => Promise<boolean>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue>({
  user: null,
  loading: true,
  wishlistIds: [],
  unreadNotifications: 0,
  selectedCity: "San Francisco",
  setSelectedCity: () => {},
  refreshAuth: async () => {},
  toggleWishlist: async () => false,
  logout: async () => {},
});

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [wishlistIds, setWishlistIds] = useState<string[]>([]);
  const [unreadNotifications, setUnreadNotifications] = useState(0);
  const [selectedCity, setSelectedCity] = useState("San Francisco");

  const refreshAuth = useCallback(async () => {
    try {
      const res = await fetch("/api/auth/me", { cache: "no-store" });
      if (res.ok) {
        const data = await res.json();
        setUser(data.user || null);
        setUnreadNotifications(data.unreadNotifications || 0);
        if (data.user?.city) {
          setSelectedCity(data.user.city);
        }
        if (data.user) {
          const wRes = await fetch("/api/wishlist", { cache: "no-store" });
          if (wRes.ok) {
            const wData = await wRes.json();
            setWishlistIds(
              (wData.items || []).map((i: { productId: string }) => i.productId)
            );
          }
        } else {
          setWishlistIds([]);
        }
      }
    } catch {
      // ignore network error on mount
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshAuth();
  }, [refreshAuth]);

  const toggleWishlist = async (productId: string): Promise<boolean> => {
    if (!user) {
      window.location.href = "/auth?mode=login";
      return false;
    }
    const res = await fetch("/api/wishlist", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ productId }),
    });
    if (!res.ok) return false;
    const data = await res.json();
    setWishlistIds((prev) =>
      data.saved ? [...prev, productId] : prev.filter((id) => id !== productId)
    );
    return data.saved;
  };

  const logout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    setUser(null);
    setWishlistIds([]);
    setUnreadNotifications(0);
    window.location.href = "/";
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        wishlistIds,
        unreadNotifications,
        selectedCity,
        setSelectedCity,
        refreshAuth,
        toggleWishlist,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
