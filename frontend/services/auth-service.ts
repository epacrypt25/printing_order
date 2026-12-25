import { apiClient } from "@/lib/api";
import type { AuthResponse, AuthUser, LoginInput } from "@/types/auth";

function extractUser(response: AuthResponse): AuthUser | null {
  const data = response.data;
  if (!data) return null;

  if (data.user) return data.user;
  if (data.id && data.username && data.email && data.role_id && data.role) {
    return {
      id: data.id,
      username: data.username,
      email: data.email,
      role_id: data.role_id,
      role: data.role,
    };
  }
  return null;
}

export const authService = {
  async login(input: LoginInput) {
    const response = await apiClient.post<AuthResponse>("/auth/login", {
      email: input.email.trim(),
      password: input.password,
    });
    const user = extractUser(response.data);
    if (!user) throw new Error("Data pengguna tidak ditemukan dari server.");
    return user;
  },

  async currentUser() {
    const response = await apiClient.get<AuthResponse>("/auth/me");
    return extractUser(response.data);
  },

  async logout() {
    await apiClient.post("/auth/logout");
  },
};
