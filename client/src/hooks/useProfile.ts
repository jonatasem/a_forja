import { useState, useEffect, useCallback } from "react";
import { api } from "@/services/api";

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: string;
  avatar?: string;
  createdAt: string;
}

export function useProfile() {
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [uploadingAvatar, setUploadingAvatar] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const fetchProfile = useCallback(async () => {
    try {
      setLoading(true);
      const response = await api.get("/api/users/me");
      setProfile(response.data);
    } catch (err) {
      setError("Não foi possível carregar os dados do perfil.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchProfile();
  }, [fetchProfile]);

  const handleAvatarUpdate = async (file: File) => {
    const formData = new FormData();
    formData.append("file", file);

    setUploadingAvatar(true);
    setError("");
    setSuccess("");

    try {
      const response = await api.patch("/api/users/avatar", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      const newAvatarUrl = response.data.avatar || response.data.avatarUrl;
      setProfile((prev) => (prev ? { ...prev, avatar: newAvatarUrl } : null));
      setSuccess("Foto de perfil atualizada com sucesso!");
    } catch (err) {
      setError("Erro ao atualizar a foto. Tente novamente.");
    } finally {
      setUploadingAvatar(false);
    }
  };

  return {
    profile,
    loading,
    uploadingAvatar,
    error,
    success,
    handleAvatarUpdate,
  };
}