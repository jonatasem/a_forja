'use client';

import { useState, useEffect, useCallback } from "react";
import { api } from "@/services/api";
import { getErrorMessage } from "@/utils/getErrorMessage";

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: string;
  avatar?: string | null;
  createdAt: string;
}

interface AvatarUploadResponse {
  avatar?: string | null;
  avatarUrl?: string | null;
  user?: UserProfile;
}

// Custom hook to fetch the logged-in user profile and update the avatar
export function useProfile() {
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [uploadingAvatar, setUploadingAvatar] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // Fetch authenticated user data from backend
  const fetchProfile = useCallback(async () => {
    try {
      setLoading(true);
      setError("");
      const response = await api.get<UserProfile>("/api/users/me");
      setProfile(response.data);
      return response.data;
    } catch (err: unknown) {
      setError(getErrorMessage(err, "Não foi possível carregar os dados do perfil."));
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let isMounted = true;

    async function loadInitialProfile() {
      try {
        setLoading(true);
        setError("");
        const response = await api.get<UserProfile>("/api/users/me");

        if (isMounted) {
          setProfile(response.data);
        }
      } catch (err: unknown) {
        if (isMounted) {
          setError(getErrorMessage(err, "Não foi possível carregar os dados do perfil."));
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    }

    loadInitialProfile();

    return () => {
      isMounted = false;
    };
  }, []);

  // Upload a new avatar file using FormData (let runtime set multipart boundary)
  const handleAvatarUpdate = useCallback(async (file: File): Promise<boolean> => {
    const formData = new FormData();
    formData.append("file", file);

    setUploadingAvatar(true);
    setError("");
    setSuccess("");

    try {
      const response = await api.patch<AvatarUploadResponse>(
        "/api/users/avatar",
        formData
      );

      const newAvatarUrl =
        response.data.user?.avatar ??
        response.data.avatar ??
        response.data.avatarUrl ??
        null;

      setProfile((prev) => (prev ? { ...prev, avatar: newAvatarUrl } : null));
      setSuccess("Foto de perfil atualizada com sucesso!");
      return true;
    } catch (err: unknown) {
      setError(getErrorMessage(err, "Erro ao atualizar a foto. Tente novamente."));
      return false;
    } finally {
      setUploadingAvatar(false);
    }
  }, []);

  return {
    profile,
    loading,
    uploadingAvatar,
    error,
    success,
    handleAvatarUpdate,
    refetch: fetchProfile,
  };
}