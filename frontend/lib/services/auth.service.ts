import { apiFetch } from "./http";
import type { BackendUser, LoginResponse } from "@/lib/types";

export const authService = {
  login(email: string, password: string): Promise<LoginResponse> {
    return apiFetch<LoginResponse>(
      "/api/auth/login",
      { method: "POST", body: JSON.stringify({ email, password }) },
      false
    );
  },

  me(): Promise<BackendUser> {
    return apiFetch<BackendUser>("/api/auth/me");
  },
};
