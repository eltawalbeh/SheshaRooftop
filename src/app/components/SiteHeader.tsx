import { Link, NavLink } from 'react-router';
import { Menu as MenuIcon, X } from 'lucide-react';
import { useState } from 'react';
import { useRestaurant } from '../context/RestaurantContext';

const navItems = [
  { to: '/', ar: 'الرئيسية', en: 'Home' },
  { to: '/menu', ar: 'القائمة', en: 'Menu' },
  { to: '/about', ar: 'قصتنا', en: 'About' },
  { to: '/contact', ar: 'تواصل', en: 'Contact' },
];

export function SiteHeader() {
  const { data, text, lang, setLang } = useRestaurant();
  const [open, setOpen] = useState(false);

  const nav = (
    <nav className="flex flex-col gap-2 md:flex-row md:items-center md:gap-1">
      {navItems.map((item) => (
        <NavLink
          key={item.to}
          to={item.to}
          onClick={() => setOpen(false)}
          className={({ isActive }) =>
            `px-4 py-2 text-sm font-bold transition border-b-2 ${isActive ? 'border-black text-black' : 'border-transparent text-neutral-500 hover:text-black'}`
          }
        >
          {text(item.ar, item.en)}
        </NavLink>
      ))}
    </nav>
  );

  return (
    <header className="sticky top-0 z-50 border-b border-black/10 bg-white/90 backdrop-blur-xl">
      <div className="mx-auto flex h-[76px] max-w-7xl items-center justify-between px-4 md:px-8">
        <Link to="/" className="flex items-center gap-3">
          <span>
            <span
              className="block text-2xl text-black leading-none"
              style={{ fontFamily: "'Scheherazade New', serif", fontWeight: 700 }}
            >
              {text(data.brand.ar, data.brand.en)}
            </span>
            <span className="block text-[10px] font-bold tracking-[0.2em] text-neutral-400 uppercase">
              {lang === 'ar' ? 'SHESHA ROOFTOP' : data.brand.ar}
            </span>
          </span>
        </Link>

        <div className="hidden items-center gap-3 md:flex">
          {nav}
          <button
            onClick={() => setLang(lang === 'ar' ? 'en' : 'ar')}
            className="border border-black/20 px-4 py-2 text-sm font-black text-black hover:bg-neutral-100 transition"
          >
            {lang === 'ar' ? 'EN' : 'عربي'}
          </button>
        </div>

        <button className="md:hidden" onClick={() => setOpen((v) => !v)} aria-label="Toggle menu">
          {open ? <X /> : <MenuIcon />}
        </button>
      </div>
      {open && <div className="border-t border-black/10 px-4 py-4 md:hidden">{nav}</div>}
    </header>
  );
}
