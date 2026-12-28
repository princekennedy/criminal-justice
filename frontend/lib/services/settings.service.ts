import { apiFetch } from "./http";
import type { SettingResponse, SettingUpdatePayload } from "@/lib/types";

export const settingsService = {
  list(): Promise<SettingResponse[]> {
    return apiFetch<SettingResponse[]>("/api/settings");
  },
  get(key: string): Promise<SettingResponse> {
    return apiFetch<SettingResponse>(`/api/settings/${encodeURIComponent(key)}`);
  },
  upsert(key: string, body: SettingUpdatePayload): Promise<SettingResponse> {
    return apiFetch<SettingResponse>(`/api/admin/settings/${encodeURIComponent(key)}`, {
      method: "PUT",
      body: JSON.stringify(body),
    });
  },
};
