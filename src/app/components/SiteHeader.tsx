import { Link, NavLink, useLocation } from 'react-router';
import { Menu as MenuIcon, Search, X } from 'lucide-react';
import { useState, useEffect } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { useRestaurant } from '../context/RestaurantContext';
import { ThemeLogo } from './ThemeLogo';

const navItems = [
  { to: '/', ar: 'الرئيسية', en: 'Home' },
  { to: '/menu', ar: 'القائمة', en: 'Menu' },
  { to: '/about', ar: 'قصتنا', en: 'About' },
  { to: '/contact', ar: 'تواصل', en: 'Contact' },
];

export function SiteHeader() {
  const { text, lang, setLang } = useRestaurant();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const location = useLocation();
  const isMenuPage = location.pathname === '/menu';
  const isHomePage = location.pathname === '/';

  useEffect(() => {
    if (!isHomePage) { setScrolled(false); return; }
    const onScroll = () => setScrolled(window.scrollY > 10);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [isHomePage]);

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

  const mobileTransparent = isHomePage && !scrolled && !open;

  return (
    <header
      className={`sticky top-0 z-50 transition-all duration-300 ${
        mobileTransparent
          ? 'md:border-b md:border-border md:bg-background/90 md:backdrop-blur-xl'
          : 'border-b border-border bg-background/90 backdrop-blur-xl'
      }`}
    >
      <div className="mx-auto flex h-[76px] max-w-7xl items-center justify-between px-4 md:px-8">
        <Link to="/" className="flex items-center">
          {/* White logo — mobile only, when header is transparent */}
          <ThemeLogo height={44} forceWhite className={mobileTransparent ? 'md:!hidden' : 'hidden'} />
          {/* Theme logo — desktop always, mobile once scrolled */}
          <ThemeLogo height={44} className={mobileTransparent ? 'hidden md:!block' : 'block'} />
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

        <div className="flex items-center gap-2 md:hidden">
          {isMenuPage && (
            <button
              onClick={() => window.dispatchEvent(new CustomEvent('menu-search-open'))}
              className={`p-1 transition-colors ${mobileTransparent ? 'text-white' : 'text-foreground'}`}
              aria-label={text('بحث في القائمة', 'Search menu')}
            >
              <Search size={20} />
            </button>
          )}
          <button
            onClick={() => setOpen((v) => !v)}
            className={`p-1 transition-colors ${mobileTransparent ? 'text-white' : 'text-foreground'}`}
            aria-label="Toggle menu"
          >
            {open ? <X size={24} /> : <MenuIcon size={24} />}
          </button>
        </div>
      </div>
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.25, ease: 'easeInOut' }}
            className="overflow-hidden border-t border-border md:hidden bg-background"
          >
            <div className="px-4 py-4">{nav}</div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
