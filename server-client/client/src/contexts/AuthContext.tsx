'use client';

import React, { createContext, useEffect, useState } from "react";
import { api } from "@/services/api";

export interface UserProps {
  id: string;
  role: string;
  name: string;
  phone: string;
  email?: string;
  avatar?: string | null;
  status?: string;
}

interface LoginApiResponse {
  token?: string;
  user?: UserProps;
  id?: string;
  role?: string;
  name?: string;
  phone?: string;
  email?: string;
  avatar?: string | null;
  status?: string;
}

export interface AuthContextType {
  user: UserProps | null;
  isAuthenticated: boolean;
  loading: boolean;
  checkNumberPhone: (phone: string) => Promise<{ name: string }>;
  signIn: (phone: string, password: string) => Promise<UserProps>;
  signOut: () => void;
  updateUser: (data: Partial<UserProps>) => void;
}

export const AuthContext = createContext({} as AuthContextType);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [user, setUser] = useState<UserProps | null>(null);
  const [loading, setLoading] = useState(true);

  // Hydrate user session from localStorage after mount to stay consistent with SSR
  useEffect(() => {
    const storedToken = localStorage.getItem("@aforja:token");
    const storedUser = localStorage.getItem("@aforja:user");

    if (storedToken && storedUser) {
      try {
        const parsedUser = JSON.parse(storedUser) as UserProps;
        setUser(parsedUser);
      } catch {
        localStorage.removeItem("@aforja:token");
        localStorage.removeItem("@aforja:user");
        setUser(null);
      }
    }

    setLoading(false);
  }, []);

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

  const checkNumberPhone = async (phone: string) => {
    const response = await api.post<{ name: string }>(
      "/api/auth/check",
      { phone }
    );
    return response.data;
  };

  const signIn = async (phone: string, password: string): Promise<UserProps> => {
    const response = await api.post<LoginApiResponse>("/api/auth/login", {
      phone,
      password,
    });

    const token = response.data.token;
    const rawUser = response.data.user ?? response.data;

    if (!token || !rawUser.id || !rawUser.name || !rawUser.phone) {
      throw new Error("Resposta de autenticação inválida do servidor.");
    }

    const userData: UserProps = {
      id: rawUser.id,
      role: rawUser.role ?? "CLIENT",
      name: rawUser.name,
      phone: rawUser.phone,
      email: rawUser.email,
      avatar: rawUser.avatar,
      status: rawUser.status,
    };

    localStorage.setItem("@aforja:token", token);
    localStorage.setItem("@aforja:user", JSON.stringify(userData));

    setUser(userData);
    return userData;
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