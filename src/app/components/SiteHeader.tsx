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
            `rounded-full px-4 py-2 text-sm font-bold transition ${isActive ? 'bg-[#7B1F19] text-white' : 'text-[#4B382B] hover:bg-[#EFE0CD]'}`
          }
        >
          {text(item.ar, item.en)}
        </NavLink>
      ))}
    </nav>
  );

  return (
    <header className="sticky top-0 z-50 border-b border-[#E1D1BF] bg-[#F7F0E6]/90 backdrop-blur-xl">
      <div className="mx-auto flex h-[76px] max-w-7xl items-center justify-between px-4 md:px-8">
        <Link to="/" className="flex items-center gap-3">
          <span className="grid h-11 w-11 place-items-center rounded-full bg-[#241B14] text-lg font-black text-[#F6C15B]">ش</span>
          <span>
            <span className="block text-lg font-black text-[#241B14]">{text(data.brand.ar, data.brand.en)}</span>
            <span className="block text-xs font-semibold text-[#8B6B53]">{text(data.tagline.ar, data.tagline.en)}</span>
          </span>
        </Link>

        <div className="hidden items-center gap-3 md:flex">
          {nav}
          <button
            onClick={() => setLang(lang === 'ar' ? 'en' : 'ar')}
            className="rounded-full border border-[#D8C4AE] px-4 py-2 text-sm font-black text-[#7B1F19]"
          >
            {lang === 'ar' ? 'EN' : 'عربي'}
          </button>
        </div>

        <button className="md:hidden" onClick={() => setOpen((value) => !value)} aria-label="Toggle menu">
          {open ? <X /> : <MenuIcon />}
        </button>
      </div>
      {open && <div className="border-t border-[#E1D1BF] px-4 py-4 md:hidden">{nav}</div>}
    </header>
  );
}
