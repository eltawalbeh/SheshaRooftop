import { Instagram, Mail, MapPin, Phone } from 'lucide-react';
import { Link } from 'react-router';
import { useRestaurant } from '../context/RestaurantContext';

export function SiteFooter() {
  const { data, text } = useRestaurant();

  return (
    <footer className="bg-[#241B14] px-4 py-12 text-white md:px-8">
      <div className="mx-auto grid max-w-7xl gap-8 md:grid-cols-[1.4fr_1fr_1fr]">
        <div>
          <h2 className="text-2xl font-black">{text(data.brand.ar, data.brand.en)}</h2>
          <p className="mt-3 max-w-md leading-7 text-white/65">{text(data.heroSubtitle.ar, data.heroSubtitle.en)}</p>
        </div>
        <div>
          <h3 className="mb-3 font-black text-[#F6C15B]">{text('روابط', 'Links')}</h3>
          <div className="grid gap-2 text-white/75">
            <Link to="/menu" className="hover:text-white">{text('القائمة', 'Menu')}</Link>
            <Link to="/about" className="hover:text-white">{text('قصتنا', 'About')}</Link>
            <Link to="/contact" className="hover:text-white">{text('تواصل', 'Contact')}</Link>
          </div>
        </div>
        <div>
          <h3 className="mb-3 font-black text-[#F6C15B]">{text('معلومات التواصل', 'Contact')}</h3>
          <div className="grid gap-3 text-sm text-white/75">
            <span className="flex items-center gap-2"><MapPin size={16} /> {text(data.address.ar, data.address.en)}</span>
            <a className="flex items-center gap-2 hover:text-white" href={`tel:${data.phone}`}><Phone size={16} /> {data.phone}</a>
            <a className="flex items-center gap-2 hover:text-white" href={`mailto:${data.email}`}><Mail size={16} /> {data.email}</a>
            <a className="flex items-center gap-2 hover:text-white" href={data.instagram}><Instagram size={16} /> Instagram</a>
          </div>
        </div>
      </div>
      <div className="mx-auto mt-10 max-w-7xl border-t border-white/10 pt-5 text-sm text-white/45">
        © {new Date().getFullYear()} {text(data.brand.ar, data.brand.en)}
      </div>
    </footer>
  );
}
