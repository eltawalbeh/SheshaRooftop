import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { projectId, publicAnonKey } from '/utils/supabase/info';

const BASE_URL = `https://${projectId}.supabase.co/functions/v1/make-server-cf64f9a2`;

export interface AdminUser {
  username: string;
  role: 'superadmin' | 'editor';
  displayName: string;
}

interface AdminAuthContextType {
  token: string | null;
  isAuthenticated: boolean;
  loading: boolean;
  currentUser: AdminUser | null;
  login: (username: string, password: string) => Promise<{ success: boolean; error?: string }>;
  logout: () => Promise<void>;
  adminFetch: (path: string, options?: RequestInit) => Promise<Response>;
}

const AdminAuthContext = createContext<AdminAuthContextType>({
  token: null,
  isAuthenticated: false,
  loading: true,
  currentUser: null,
  login: async () => ({ success: false }),
  logout: async () => {},
  adminFetch: async () => new Response(),
});

const TOKEN_KEY   = 'etihad_admin_token';
const EXPIRY_KEY  = 'etihad_admin_expiry';
const USER_KEY    = 'etihad_admin_user';

export function AdminAuthProvider({ children }: { children: React.ReactNode }) {
  const [token, setToken]           = useState<string | null>(null);
  const [currentUser, setCurrentUser] = useState<AdminUser | null>(null);
  const [loading, setLoading]       = useState(true);

  // Restore session from localStorage
  useEffect(() => {
    const stored = localStorage.getItem(TOKEN_KEY);
    const expiry = localStorage.getItem(EXPIRY_KEY);
    const userRaw = localStorage.getItem(USER_KEY);
    if (stored && expiry && Date.now() < parseInt(expiry)) {
      setToken(stored);
      if (userRaw) {
        try { setCurrentUser(JSON.parse(userRaw)); } catch { /* ignore */ }
      }
    } else {
      localStorage.removeItem(TOKEN_KEY);
      localStorage.removeItem(EXPIRY_KEY);
      localStorage.removeItem(USER_KEY);
    }
    setLoading(false);
  }, []);

  const login = useCallback(async (username: string, password: string) => {
    try {
      const res = await fetch(`${BASE_URL}/admin/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${publicAnonKey}`,
        },
        body: JSON.stringify({ username, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        return { success: false, error: data.error || 'Login failed' };
      }
      const user: AdminUser = {
        username: data.username,
        role: data.role,
        displayName: data.displayName || data.username,
      };
      setToken(data.token);
      setCurrentUser(user);
      localStorage.setItem(TOKEN_KEY, data.token);
      localStorage.setItem(EXPIRY_KEY, String(data.expiry));
      localStorage.setItem(USER_KEY, JSON.stringify(user));
      return { success: true };
    } catch (e) {
      console.log('Admin login error:', e);
      return { success: false, error: 'Network error. Please try again.' };
    }
  }, []);

  const logout = useCallback(async () => {
    if (token) {
      try {
        await fetch(`${BASE_URL}/admin/logout`, {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${publicAnonKey}`,
            'X-Admin-Token': token,
            'Content-Type': 'application/json',
          },
        });
      } catch (e) {
        console.log('Logout error:', e);
      }
    }
    setToken(null);
    setCurrentUser(null);
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(EXPIRY_KEY);
    localStorage.removeItem(USER_KEY);
  }, [token]);

  const adminFetch = useCallback(async (path: string, options: RequestInit = {}) => {
    const extraHeaders = options.headers || {};
    return fetch(`${BASE_URL}${path}`, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${publicAnonKey}`,
        'X-Admin-Token': token || '',
        ...(typeof extraHeaders === 'object' && !Array.isArray(extraHeaders) ? extraHeaders : {}),
      },
    });
  }, [token]);

  return (
    <AdminAuthContext.Provider value={{
      token,
      isAuthenticated: !!token,
      loading,
      currentUser,
      login,
      logout,
      adminFetch,
    }}>
      {children}
    </AdminAuthContext.Provider>
  );
}

export function useAdminAuth() {
  return useContext(AdminAuthContext);
}