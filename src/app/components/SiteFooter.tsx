import { Instagram, Mail, MapPin, Phone } from 'lucide-react';
import { Link } from 'react-router';
import { useRestaurant } from '../context/RestaurantContext';

export function SiteFooter() {
  const { data, text } = useRestaurant();

  return (
    <footer className="bg-black px-4 py-12 text-white md:px-8">
      <div className="mx-auto grid max-w-7xl gap-8 md:grid-cols-[1.4fr_1fr_1fr]">
        <div>
          <h2
            className="text-3xl leading-none"
            style={{ fontFamily: "'Scheherazade New', serif", fontWeight: 700 }}
          >
            {text(data.brand.ar, data.brand.en)}
          </h2>
          <p className="mt-1 text-[10px] font-bold tracking-[0.2em] uppercase text-white/40">SHESHA ROOFTOP</p>
          <p className="mt-4 max-w-md leading-7 text-white/60">{text(data.heroSubtitle.ar, data.heroSubtitle.en)}</p>
        </div>
        <div>
          <h3 className="mb-3 font-black text-white/50 text-xs uppercase tracking-widest">{text('روابط', 'Links')}</h3>
          <div className="grid gap-2 text-white/70">
            <Link to="/menu" className="hover:text-white transition">{text('القائمة', 'Menu')}</Link>
            <Link to="/about" className="hover:text-white transition">{text('قصتنا', 'About')}</Link>
            <Link to="/contact" className="hover:text-white transition">{text('تواصل', 'Contact')}</Link>
          </div>
        </div>
        <div>
          <h3 className="mb-3 font-black text-white/50 text-xs uppercase tracking-widest">{text('معلومات التواصل', 'Contact')}</h3>
          <div className="grid gap-3 text-sm text-white/70">
            <span className="flex items-center gap-2"><MapPin size={16} /> {text(data.address.ar, data.address.en)}</span>
            <a className="flex items-center gap-2 hover:text-white transition" href={`tel:${data.phone}`}><Phone size={16} /> {data.phone}</a>
            <a className="flex items-center gap-2 hover:text-white transition" href={`mailto:${data.email}`}><Mail size={16} /> {data.email}</a>
            <a className="flex items-center gap-2 hover:text-white transition" href={data.instagram}><Instagram size={16} /> Instagram</a>
          </div>
        </div>
      </div>
      <div className="mx-auto mt-10 max-w-7xl border-t border-white/10 pt-5 text-sm text-white/30">
        © {new Date().getFullYear()} {text(data.brand.ar, data.brand.en)}
      </div>
    </footer>
  );
}
