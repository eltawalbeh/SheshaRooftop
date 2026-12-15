import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { defaultRestaurantData, type Lang, type RestaurantData } from '../data/restaurantData';
import { fetchRestaurantData } from '../utils/api';

type RestaurantContextValue = {
  lang: Lang;
  dir: 'rtl' | 'ltr';
  data: RestaurantData;
  loading: boolean;
  setLang: (lang: Lang) => void;
  saveData: (nextData: RestaurantData) => void;
  resetData: () => void;
  text: (ar: string, en: string) => string;
};

const STORAGE_KEY = 'shesha_restaurant_data_v2';
const LANG_KEY    = 'shesha_restaurant_lang';

const RestaurantContext = createContext<RestaurantContextValue>({
  lang: 'ar',
  dir: 'rtl',
  data: defaultRestaurantData,
  loading: false,
  setLang: () => {},
  saveData: () => {},
  resetData: () => {},
  text: (ar) => ar,
});

function readCachedData(): RestaurantData {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? { ...defaultRestaurantData, ...JSON.parse(raw) } : defaultRestaurantData;
  } catch {
    return defaultRestaurantData;
  }
}

export function RestaurantProvider({ children }: { children: React.ReactNode }) {
  const [lang, setLangState] = useState<Lang>(() => {
    const stored = localStorage.getItem(LANG_KEY);
    return stored === 'en' || stored === 'ar' ? stored : 'ar';
  });

  // Initialise immediately from localStorage cache so the page renders without flash
  const [data, setData] = useState<RestaurantData>(readCachedData);
  const [loading, setLoading] = useState(false);

  const dir = lang === 'ar' ? 'rtl' : 'ltr';

  // Sync lang preference to DOM
  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = dir;
    localStorage.setItem(LANG_KEY, lang);
  }, [lang, dir]);

  // Stale-while-revalidate: show cached data immediately, then hydrate from API
  useEffect(() => {
    const cached = localStorage.getItem(STORAGE_KEY);
    if (!cached) setLoading(true); // only show loading when there's nothing cached

    fetchRestaurantData().then((remote) => {
      if (remote) {
        const merged = { ...defaultRestaurantData, ...remote };
        setData(merged);
        localStorage.setItem(STORAGE_KEY, JSON.stringify(merged));
      }
    }).catch(() => {
      // API unreachable — keep showing cached/default data
    }).finally(() => {
      setLoading(false);
    });
  }, []);

  const value = useMemo<RestaurantContextValue>(() => ({
    lang,
    dir,
    data,
    loading,
    setLang: setLangState,
    // saveData updates local state + cache; the admin's commit() calls the API separately
    saveData: (nextData) => {
      setData(nextData);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(nextData));
    },
    resetData: () => {
      setData(defaultRestaurantData);
      localStorage.removeItem(STORAGE_KEY);
    },
    text: (ar, en) => (lang === 'ar' ? ar : en),
  }), [data, lang, dir, loading]);

  return <RestaurantContext.Provider value={value}>{children}</RestaurantContext.Provider>;
}

export function useRestaurant() {
  return useContext(RestaurantContext);
}
