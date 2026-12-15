import { Instagram, Mail, MapPin, Phone } from 'lucide-react';
import { Link } from 'react-router';
import { useRestaurant } from '../context/RestaurantContext';
import logo from '../../imports/image-5.png';

export function SiteFooter() {
  const { data, text } = useRestaurant();

  return (
    <footer className="bg-background border-t border-border px-4 py-12 text-foreground md:px-8">
      <div className="mx-auto grid max-w-7xl gap-8 md:grid-cols-[1.4fr_1fr_1fr]">
        <div>
          <Link to="/" className="inline-flex items-center">
            <img src={logo} alt="Shesha Restaurant & Café" className="h-[52px] w-auto object-contain" />
          </Link>
          <p className="mt-4 max-w-md leading-7 text-foreground/60">
            {text(data.heroSubtitle.ar, data.heroSubtitle.en)}
          </p>
        </div>
        <div>
          <h3 className="mb-3 font-black text-foreground/50 text-xs uppercase tracking-widest">
            {text('روابط', 'Links')}
          </h3>
          <div className="grid gap-2 text-foreground/70">
            <Link to="/menu" className="hover:text-foreground transition">{text('القائمة', 'Menu')}</Link>
            <Link to="/about" className="hover:text-foreground transition">{text('قصتنا', 'About')}</Link>
            <Link to="/contact" className="hover:text-foreground transition">{text('تواصل', 'Contact')}</Link>
          </div>
        </div>
        <div>
          <h3 className="mb-3 font-black text-foreground/50 text-xs uppercase tracking-widest">
            {text('معلومات التواصل', 'Contact')}
          </h3>
          <div className="grid gap-3 text-sm text-foreground/70">
            <span className="flex items-center gap-2">
              <MapPin size={16} /> {text(data.address.ar, data.address.en)}
            </span>
            <a className="flex items-center gap-2 hover:text-foreground transition" href={`tel:${data.phone}`}>
              <Phone size={16} /> {data.phone}
            </a>
            <a className="flex items-center gap-2 hover:text-foreground transition" href={`mailto:${data.email}`}>
              <Mail size={16} /> {data.email}
            </a>
            <a className="flex items-center gap-2 hover:text-foreground transition" href={data.instagram}>
              <Instagram size={16} /> Instagram
            </a>
          </div>
        </div>
      </div>
      <div className="mx-auto mt-10 max-w-7xl border-t border-border pt-5 text-sm text-foreground/30">
        © {new Date().getFullYear()} {text(data.brand.ar, data.brand.en)}
      </div>
    </footer>
  );
}
