import { dbGet, dbSet } from './supabase-db';
import type { RestaurantData } from '../data/restaurantData';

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

// ── Connection diagnostics ────────────────────────────────────────────────
export type ConnectionStatus =
  | { state: 'ok';          message: string }
  | { state: 'rls-blocked'; message: string }
  | { state: 'error';       message: string };

export async function testServerConnection(_token?: string): Promise<ConnectionStatus> {
  try {
    // Try a write then read to confirm full read-write access
    const testKey = 'restaurant:__ping';
    await dbSet(testKey, { ts: Date.now() });
    const val = await dbGet(testKey);
    if (!val) {
      return { state: 'error', message: 'Write succeeded but read returned nothing. Check Supabase table permissions.' };
    }
    return { state: 'ok', message: 'Connected! Supabase is reachable and read/write works. All saves will now persist to the cloud.' };
  } catch (e: any) {
    const msg: string = e?.message ?? String(e);
    if (msg.includes('permission') || msg.includes('policy') || msg.includes('rls') || msg.includes('42501') || msg.includes('not found') || msg.includes('does not exist')) {
      return {
        state: 'rls-blocked',
        message: `Supabase is reachable but access is blocked: "${msg}". You need to allow anon access on the kv_store_cf64f9a2 table.`,
      };
    }
    return { state: 'error', message: `Cannot reach Supabase: ${msg}` };
  }
}
