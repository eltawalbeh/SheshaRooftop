import { createClient } from '@supabase/supabase-js';
import { dbGet, dbSet } from './supabase-db';
import { projectId, publicAnonKey } from '../../../utils/supabase/info';
import type { RestaurantData } from '../data/restaurantData';

const _supabase = createClient(`https://${projectId}.supabase.co`, publicAnonKey);
const MEDIA_BUCKET = 'make-e50763da-hero-media';

// ── Keys in kv_store ──────────────────────────────────────────────────────
const DATA_KEY  = 'restaurant:data';
const SEO_KEY   = 'restaurant:seo';
const THEME_KEY = 'restaurant:theme';

// ── Admin token (kept for backward-compat, no longer used for auth) ───────
export const ADMIN_TOKEN_KEY     = 'shesha_admin_token_v1';
export const DEFAULT_ADMIN_TOKEN = 'change-me';
export function getAdminToken(): string {
  return localStorage.getItem(ADMIN_TOKEN_KEY) || DEFAULT_ADMIN_TOKEN;
}
export function setAdminToken(token: string) {
  localStorage.setItem(ADMIN_TOKEN_KEY, token);
}

// ── Helpers ───────────────────────────────────────────────────────────────
async function safeGet<T>(key: string): Promise<T | null> {
  try {
    const raw = await dbGet(key);
    if (!raw) return null;
    return (typeof raw === 'string' ? JSON.parse(raw) : raw) as T;
  } catch {
    return null;
  }
}

async function safeSet(key: string, value: any): Promise<{ ok: boolean; error?: string }> {
  try {
    await dbSet(key, value);
    return { ok: true };
  } catch (e: any) {
    const msg: string = e?.message ?? String(e);
    if (msg.includes('permission') || msg.includes('policy') || msg.includes('rls') || msg.includes('42501')) {
      return { ok: false, error: 'Permission denied — enable anon access on the kv_store table in Supabase → Table Editor → RLS.' };
    }
    return { ok: false, error: `Database error: ${msg}` };
  }
}

// ── Restaurant data ───────────────────────────────────────────────────────
export async function fetchRestaurantData(): Promise<RestaurantData | null> {
  return safeGet<RestaurantData>(DATA_KEY);
}

export async function saveRestaurantData(
  data: RestaurantData,
  _token?: string,
): Promise<{ ok: boolean; error?: string }> {
  return safeSet(DATA_KEY, data);
}

// ── SEO config ────────────────────────────────────────────────────────────
export type SeoConfig = {
  gtmId: string; ga4Id: string; metaPixelId: string;
  snapPixelId: string; tiktokPixelId: string;
  seoTitle: string; seoDescription: string;
};

export async function fetchSeoConfig(): Promise<SeoConfig | null> {
  return safeGet<SeoConfig>(SEO_KEY);
}

export async function saveSeoConfig(
  seo: SeoConfig,
  _token?: string,
): Promise<{ ok: boolean; error?: string }> {
  return safeSet(SEO_KEY, seo);
}

// ── Theme ────────────────────────────────────────────────────────────────
export async function fetchThemeFromApi(): Promise<string | null> {
  const data = await safeGet<{ theme: string }>(THEME_KEY);
  return data?.theme ?? null;
}

export async function saveThemeToApi(
  theme: string,
  _token?: string,
): Promise<{ ok: boolean; error?: string }> {
  return safeSet(THEME_KEY, { theme });
}

// ── Media upload ─────────────────────────────────────────────────────────
export async function uploadMediaFile(
  file: File,
): Promise<{ url: string } | { error: string }> {
  try {
    const ext = (file.name.split('.').pop() || 'bin').toLowerCase();
    const path = `hero-${Date.now()}.${ext}`;

    const { error: uploadError } = await _supabase.storage
      .from(MEDIA_BUCKET)
      .upload(path, file, { contentType: file.type, upsert: true });

    if (uploadError) return { error: `Storage error: ${uploadError.message}` };

    const { data: { publicUrl } } = _supabase.storage
      .from(MEDIA_BUCKET)
      .getPublicUrl(path);

    return { url: publicUrl };
  } catch (e: any) {
    return { error: `Upload error: ${e?.message ?? String(e)}` };
  }
}

// ── Connection diagnostics ────────────────────────────────────────────────
export type ConnectionStatus =
  | { state: 'ok';        message: string }
  | { state: 'no-table';  message: string }
  | { state: 'rls';       message: string }
  | { state: 'error';     message: string };

export async function testServerConnection(): Promise<ConnectionStatus> {
  try {
    const testKey = 'restaurant:__ping';
    await dbSet(testKey, { ts: Date.now() });
    const val = await dbGet(testKey);
    if (!val) {
      return { state: 'error', message: 'Write succeeded but read returned nothing.' };
    }
    return { state: 'ok', message: 'Connected! All saves will now persist to Supabase.' };
  } catch (e: any) {
    const msg: string = e?.message ?? String(e);
    if (msg.includes('schema cache') || msg.includes('does not exist') || msg.includes('relation') || msg.includes('undefined')) {
      return { state: 'no-table', message: msg };
    }
    if (msg.includes('permission') || msg.includes('policy') || msg.includes('42501') || msg.includes('rls')) {
      return { state: 'rls', message: msg };
    }
    return { state: 'error', message: msg };
  }
}
