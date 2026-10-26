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
  signIn: (phone: string, password: string) => Promise<UserProps>;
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

  const checkNumberPhone = async (phone: string) => {
    const response = await api.post<{ name: string }>(
      "/api/auth/check",
      { phone }
    );
    return response.data;
  };

  const signIn = async (phone: string, password: string): Promise<UserProps> => {
    const response = await api.post("/api/auth/login", { phone, password });
    
    // Supondo que a sua API devolve { token, user: { id, name, role, phone, email, avatar, ... } } 
    // ou se devolver direto na raiz, ajuste conforme o seu backend. 
    // Vamos garantir que se a API devolver um objeto 'user' ou espalhar os dados, ele capture tudo:
    const token = response.data.token;
    const userData: UserProps = response.data.user || {
      id: response.data.id,
      name: response.data.name,
      role: response.data.role,
      phone: response.data.phone,
      email: response.data.email,
      avatar: response.data.avatar,
      status: response.data.status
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