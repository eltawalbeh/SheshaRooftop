import React, { useEffect, useState } from 'react';
import SheshaLogo from '../../imports/SheshaLogo';
import { loadTheme, THEME_EVENT, SiteTheme } from '../utils/theme';

// SheshaLogo horizontal dimensions: 1259.533 × 414px
const LOGO_W = 1259.533;
const LOGO_H = 414;

interface ThemeLogoProps {
  height: number;
  className?: string;
  forceWhite?: boolean;
}

export function ThemeLogo({ height, className, forceWhite }: ThemeLogoProps) {
  const [theme, setTheme] = useState<SiteTheme>(loadTheme);

  useEffect(() => {
    const handler = (e: Event) => setTheme((e as CustomEvent<SiteTheme>).detail);
    window.addEventListener(THEME_EVENT, handler);
    return () => window.removeEventListener(THEME_EVENT, handler);
  }, []);

  const scale = height / LOGO_H;
  const width = LOGO_W * scale;

  const emblem = forceWhite ? 'W' : theme === 'dark' ? 'W' : 'B';
  // For brand theme override the CSS variable so SVG paths render olive (unless forced white)
  const fillColor = !forceWhite && theme === 'brand' ? '#6B6F5B' : forceWhite ? 'white' : undefined;

  return (
    <div
      className={className}
      style={{ width, height, position: 'relative', overflow: 'hidden', flexShrink: 0 }}
    >
      <div
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          width: LOGO_W,
          height: LOGO_H,
          transform: `scale(${scale})`,
          transformOrigin: 'top left',
          ...(fillColor ? { '--fill-0': fillColor } as React.CSSProperties : {}),
        }}
      >
        <SheshaLogo
          type="Logo"
          logo="H"
          emblem={emblem}
          className="relative w-full h-full"
        />
      </div>
    </div>
  );
}
