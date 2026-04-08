import React, { createContext, useContext, useEffect, useMemo, useState } from "react";
import api from "../services/api";
import { clearLegacyAuthStorage, STORAGE_TOKEN, STORAGE_USER } from "../lib/authStorage";
import type { User } from "../types";

interface AuthContextType {
  user: User | null;
  token: string | null;
  login: (email: string, password: string) => Promise<void>;
  loginWithGoogle: (credential: string) => Promise<void>;
  signup: (name: string, email: string, password: string, monthlyBudget: number) => Promise<void>;
  updateMonthlyBudget: (monthlyBudget: number) => Promise<void>;
  updateProfileImage: (profileImage: string) => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const [user, setUser] = useState<User | null>(() => {
    const stored = localStorage.getItem(STORAGE_USER);
    return stored ? JSON.parse(stored) : null;
  });
  const [token, setToken] = useState<string | null>(() => localStorage.getItem(STORAGE_TOKEN));

  useEffect(() => {
    clearLegacyAuthStorage();
  }, []);

  const storeAuth = (newUser: User, newToken: string) => {
    setUser(newUser);
    setToken(newToken);
    localStorage.setItem(STORAGE_USER, JSON.stringify(newUser));
    localStorage.setItem(STORAGE_TOKEN, newToken);
  };

  const login = async (email: string, password: string) => {
    const { data } = await api.post("/login", { email, password });
    storeAuth(data.user, data.token);
  };

  const loginWithGoogle = async (credential: string) => {
    const { data } = await api.post("/login/google", { credential });
    storeAuth(data.user, data.token);
  };

  const signup = async (name: string, email: string, password: string, monthlyBudget: number) => {
    const { data } = await api.post("/signup", { name, email, password, monthlyBudget });
    storeAuth(data.user, data.token);
  };

  const updateMonthlyBudget = async (monthlyBudget: number) => {
    const { data } = await api.put("/profile/monthly-budget", { monthlyBudget });
    if (data?.user && token) {
      storeAuth(data.user, token);
    }
  };

  const updateProfileImage = async (profileImage: string) => {
    const { data } = await api.put("/profile/avatar", { profileImage });
    if (data?.user && token) {
      storeAuth(data.user, token);
    }
  };

  const logout = () => {
    setUser(null);
    setToken(null);
    localStorage.removeItem(STORAGE_USER);
    localStorage.removeItem(STORAGE_TOKEN);
    clearLegacyAuthStorage();
  };

  const value = useMemo(
    () => ({ user, token, login, loginWithGoogle, signup, updateMonthlyBudget, updateProfileImage, logout }),
    [user, token]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used inside AuthProvider");
  }
  return context;
};
