'use client';

import React, { createContext, useState } from "react";
import { api } from "@/services/api";

export interface UserProps {
  id: string;
  role: string;
  name: string;
  phone: string;
  email?: string;
  status?: string;
}

export interface AuthContextType {
  user: UserProps | null;
  isAuthenticated: boolean;
  loading: boolean;
  checkNumberPhone: (phone: string) => Promise<{ name: string }>;
  signIn: (phone: string, password: string) => Promise<void>;
  signOut: () => void;
  updateUser: (data: Partial<UserProps>) => void;
}

export const AuthContext = createContext({} as AuthContextType);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [user, setUser] = useState<UserProps | null>(() => {
    if (typeof window === "undefined") return null;
    const storedToken = localStorage.getItem("@aforja:token");
    const storedUser = localStorage.getItem("@aforja:user");

    if (storedToken && storedUser) {
      try {
        return JSON.parse(storedUser) as UserProps;
      } catch {
        localStorage.removeItem("@aforja:token");
        localStorage.removeItem("@aforja:user");
        return null;
      }
    }
    return null;
  });

  const [loading] = useState(false);

  const updateUser = (data: Partial<UserProps>) => {
    setUser((prevUser) => {
      if (!prevUser) return null;
      const updatedUser = { ...prevUser, ...data };
      localStorage.setItem("@aforja:user", JSON.stringify(updatedUser));
      return updatedUser;
    });
  };

  const signOut = () => {
    localStorage.removeItem("@aforja:token");
    localStorage.removeItem("@aforja:user");
    setUser(null);
    window.location.href = "/login";
  };

  // Verifica o telefone
  const checkNumberPhone = async (phone: string) => {
    const response = await api.post<{ name: string }>(
      "/api/auth/check",
      { phone }
    );
    return response.data;
  };

  const signIn = async (phone: string, password: string) => {
    const response = await api.post("/api/auth/login", { phone, password });
    const { token, id, name, role } = response.data;

    const userData: UserProps = { id, name, role, phone };

    localStorage.setItem("@aforja:token", token);
    localStorage.setItem("@aforja:user", JSON.stringify(userData));

    setUser(userData);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: !!user,
        loading,
        checkNumberPhone,
        signIn,
        signOut,
        updateUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};
