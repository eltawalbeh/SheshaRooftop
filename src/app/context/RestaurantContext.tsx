import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { defaultRestaurantData, type Lang, type RestaurantData } from '../data/restaurantData';

type RestaurantContextValue = {
  lang: Lang;
  dir: 'rtl' | 'ltr';
  data: RestaurantData;
  setLang: (lang: Lang) => void;
  saveData: (nextData: RestaurantData) => void;
  resetData: () => void;
  text: (ar: string, en: string) => string;
};

const STORAGE_KEY = 'shesha_restaurant_data_v1';
const LANG_KEY = 'shesha_restaurant_lang';

const RestaurantContext = createContext<RestaurantContextValue>({
  lang: 'ar',
  dir: 'rtl',
  data: defaultRestaurantData,
  setLang: () => {},
  saveData: () => {},
  resetData: () => {},
  text: (ar) => ar,
});

function readSavedData() {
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
  const [data, setData] = useState<RestaurantData>(readSavedData);

  const dir = lang === 'ar' ? 'rtl' : 'ltr';

  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = dir;
    localStorage.setItem(LANG_KEY, lang);
  }, [lang, dir]);

  const value = useMemo<RestaurantContextValue>(() => ({
    lang,
    dir,
    data,
    setLang: setLangState,
    saveData: (nextData) => {
      setData(nextData);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(nextData));
    },
    resetData: () => {
      setData(defaultRestaurantData);
      localStorage.removeItem(STORAGE_KEY);
    },
    text: (ar, en) => (lang === 'ar' ? ar : en),
  }), [data, lang, dir]);

  return <RestaurantContext.Provider value={value}>{children}</RestaurantContext.Provider>;
}

export function useRestaurant() {
  return useContext(RestaurantContext);
}
