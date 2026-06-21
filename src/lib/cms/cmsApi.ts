import { apiUrl } from "@/config/api";
import { ADMIN_TOKEN } from "@/lib/admin/auth";
import type { CmsContent, MediaUploadResult } from "./types";

const adminHeaders = () => ({
  "Content-Type": "application/json",
  "x-admin-token": ADMIN_TOKEN,
});

export async function fetchCms(): Promise<CmsContent | null> {
  try {
    const res = await fetch(apiUrl("/api/cms"));
    if (!res.ok) return null;
    const data = await res.json();
    return data.cms as CmsContent;
  } catch {
    return null;
  }
}

export async function saveCms(cms: CmsContent): Promise<{ ok: true; cms: CmsContent } | { ok: false; error: string }> {
  try {
    const res = await fetch(apiUrl("/api/cms"), {
      method: "PUT",
      headers: adminHeaders(),
      body: JSON.stringify(cms),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) return { ok: false, error: data.error ?? "Failed to save CMS." };
    return { ok: true, cms: data.cms as CmsContent };
  } catch {
    return { ok: false, error: "Could not reach the API server." };
  }
}

export async function uploadMedia(
  file: string,
  folder: string,
  resourceType: "auto" | "image" | "video" = "auto",
): Promise<MediaUploadResult> {
  const res = await fetch(apiUrl("/api/media/upload"), {
    method: "POST",
    headers: adminHeaders(),
    body: JSON.stringify({ file, folder, resourceType }),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error ?? "Upload failed.");
  return data as MediaUploadResult;
}

export async function cloudinaryConfigured(): Promise<boolean> {
  try {
    const res = await fetch(apiUrl("/api/media/status"), { headers: { "x-admin-token": ADMIN_TOKEN } });
    if (!res.ok) return false;
    const data = await res.json();
    return Boolean(data.configured);
  } catch {
    return false;
  }
}

export function fileToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}
