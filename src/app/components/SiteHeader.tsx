import { Link, NavLink } from 'react-router';
import { Menu as MenuIcon, X } from 'lucide-react';
import { useState } from 'react';
import { useRestaurant } from '../context/RestaurantContext';
import logo from '../../imports/image-5.png';

const navItems = [
  { to: '/', ar: 'الرئيسية', en: 'Home' },
  { to: '/menu', ar: 'القائمة', en: 'Menu' },
  { to: '/about', ar: 'قصتنا', en: 'About' },
  { to: '/contact', ar: 'تواصل', en: 'Contact' },
];

export function SiteHeader() {
  const { text, lang, setLang } = useRestaurant();
  const [open, setOpen] = useState(false);

  const nav = (
    <nav className="flex flex-col gap-2 md:flex-row md:items-center md:gap-1">
      {navItems.map((item) => (
        <NavLink
          key={item.to}
          to={item.to}
          onClick={() => setOpen(false)}
          className={({ isActive }) =>
            `px-4 py-2 text-sm font-bold transition border-b-2 ${
              isActive
                ? 'border-foreground text-foreground'
                : 'border-transparent text-muted-foreground hover:text-foreground'
            }`
          }
        >
          {text(item.ar, item.en)}
        </NavLink>
      ))}
    </nav>
  );

  return (
    <header className="sticky top-0 z-50 border-b border-border bg-background/90 backdrop-blur-xl">
      <div className="mx-auto flex h-[76px] max-w-7xl items-center justify-between px-4 md:px-8">
        <Link to="/" className="flex items-center">
          <img src={logo} alt="Shesha Restaurant & Café" className="h-[44px] w-auto object-contain" />
        </Link>

        <div className="hidden items-center gap-3 md:flex">
          {nav}
          <button
            onClick={() => setLang(lang === 'ar' ? 'en' : 'ar')}
            className="border border-border px-4 py-2 text-sm font-black text-foreground hover:bg-foreground/10 transition"
          >
            {lang === 'ar' ? 'EN' : 'عربي'}
          </button>
        </div>

        <button className="md:hidden text-foreground" onClick={() => setOpen((v) => !v)} aria-label="Toggle menu">
          {open ? <X /> : <MenuIcon />}
        </button>
      </div>
      {open && (
        <div className="border-t border-border px-4 py-4 md:hidden bg-background">
          {nav}
        </div>
      )}
    </header>
  );
}
