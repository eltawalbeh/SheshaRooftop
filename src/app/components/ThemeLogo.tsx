import { useState, useEffect } from 'react';
import { loadTheme, THEME_EVENT, type SiteTheme } from '../utils/theme';
import LogoForDarkTheme from '../../imports/LogoForDarkTheme';
import LogoForLightTheme from '../../imports/LogoForLightTheme';
import LogoForBrandTheme from '../../imports/LogoForBrandTheme';

// Figma canvas: 2178.33 w × 716 h  →  ratio ≈ 3.044
const RATIO = 2178.33 / 716;

interface Props {
  height?: number;
  className?: string;
  alt?: string;
}

export function ThemeLogo({ height = 44, className = '' }: Props) {
  const [theme, setTheme] = useState<SiteTheme>(loadTheme);

  useEffect(() => {
    function onTheme(e: Event) {
      setTheme((e as CustomEvent<SiteTheme>).detail);
    }
    window.addEventListener(THEME_EVENT, onTheme);
    return () => window.removeEventListener(THEME_EVENT, onTheme);
  }, []);

  const width = Math.round(height * RATIO);

  return (
    <div
      className={`relative shrink-0 ${className}`}
      style={{ height, width }}
      aria-label="Shesha Restaurant & Café"
    >
      {theme === 'dark'  && <LogoForDarkTheme />}
      {theme === 'light' && <LogoForLightTheme />}
      {theme === 'brand' && <LogoForBrandTheme />}
    </div>
  );
}
