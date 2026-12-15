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
            `px-4 py-2 text-sm font-bold transition border-b-2 ${isActive ? 'border-white text-white' : 'border-transparent text-neutral-500 hover:text-white'}`
          }
        >
          {text(item.ar, item.en)}
        </NavLink>
      ))}
    </nav>
  );

  return (
    <header className="sticky top-0 z-50 border-b border-white/10 bg-[#0a0a0a]/90 backdrop-blur-xl">
      <div className="mx-auto flex h-[76px] max-w-7xl items-center justify-between px-4 md:px-8">
        <Link to="/" className="flex items-center gap-3">
          <span>
            <span
              className="block text-2xl text-white leading-none"
              style={{ fontFamily: "'Scheherazade New', serif", fontWeight: 700 }}
            >
              {text(data.brand.ar, data.brand.en)}
            </span>
            <span className="block text-[10px] font-bold tracking-[0.2em] text-neutral-600 uppercase">
              {lang === 'ar' ? 'SHESHA ROOFTOP' : data.brand.ar}
            </span>
          </span>
        </Link>

        <div className="hidden items-center gap-3 md:flex">
          {nav}
          <button
            onClick={() => setLang(lang === 'ar' ? 'en' : 'ar')}
            className="border border-white/20 px-4 py-2 text-sm font-black text-white hover:bg-white/10 transition"
          >
            {lang === 'ar' ? 'EN' : 'عربي'}
          </button>
        </div>

        <button className="md:hidden text-white" onClick={() => setOpen((v) => !v)} aria-label="Toggle menu">
          {open ? <X /> : <MenuIcon />}
        </button>
      </div>
      {open && <div className="border-t border-white/10 px-4 py-4 md:hidden bg-[#0a0a0a]">{nav}</div>}
    </header>
  );
}
