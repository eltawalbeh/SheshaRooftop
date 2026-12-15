import { Link } from 'react-router';
import { CalendarDays, Clock, MapPin, MessageCircle } from 'lucide-react';
import { useRestaurant } from '../context/RestaurantContext';
import { MenuCard } from '../components/MenuCard';

export function Home() {
  const { data, text } = useRestaurant();
  const featured = data.menu.flatMap((category) => category.items).filter((item) => item.featured);

  return (
    <>
      {/* Hero — dark cinematic, استوحي من الصورة المرجعية الثانية */}
      <section className="relative min-h-[calc(100vh-76px)] overflow-hidden bg-black">
        <img src={data.heroImage} alt={text(data.brand.ar, data.brand.en)} className="absolute inset-0 h-full w-full object-cover opacity-70" />
        <div className="absolute inset-0 bg-gradient-to-b from-black/50 via-black/30 to-black/75" />
        <div className="relative mx-auto flex min-h-[calc(100vh-76px)] max-w-7xl items-end px-4 pb-20 pt-24 md:px-8">
          <div className="max-w-3xl text-white">
            <p className="mb-5 inline-block border border-white/30 px-4 py-2 text-sm font-semibold backdrop-blur bg-white/5">
              {text(data.tagline.ar, data.tagline.en)}
            </p>
            <h1
              className="text-5xl leading-tight md:text-7xl text-white"
              style={{ fontFamily: "'Scheherazade New', serif", fontWeight: 700 }}
            >
              {text(data.heroTitle.ar, data.heroTitle.en)}
            </h1>
            <p className="mt-5 max-w-2xl text-lg leading-8 text-white/80">{text(data.heroSubtitle.ar, data.heroSubtitle.en)}</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link to="/menu" className="bg-white px-6 py-3 font-bold text-black hover:bg-neutral-100 transition">
                {text('شاهد القائمة', 'View Menu')}
              </Link>
              <a
                href={`https://wa.me/${data.whatsapp}`}
                className="inline-flex items-center gap-2 border border-white/40 px-6 py-3 font-bold text-white hover:bg-white/10 transition"
              >
                <MessageCircle size={18} /> {text('احجز واتساب', 'Book WhatsApp')}
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* Info bar */}
      <section className="bg-black px-4 py-5 text-white md:px-8 border-t border-white/10">
        <div className="mx-auto grid max-w-7xl gap-4 md:grid-cols-3">
          <Info icon={<MapPin />} title={text('العنوان', 'Address')} value={text(data.address.ar, data.address.en)} />
          <Info icon={<Clock />} title={text('ساعات العمل', 'Opening Hours')} value={text(data.hours.ar, data.hours.en)} />
          <Info icon={<CalendarDays />} title={text('الحجز', 'Reservations')} value={data.phone} />
        </div>
      </section>

      {/* Featured dishes */}
      <section className="mx-auto max-w-7xl px-4 py-16 md:px-8">
        <div className="mb-8 flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div>
            <p className="text-sm font-bold text-neutral-400 uppercase tracking-widest">{text('اختيارات الشيف', "Chef's Picks")}</p>
            <h2 className="mt-2 text-4xl font-black">{text('أطباق مميزة من قائمتنا', 'Featured dishes from our menu')}</h2>
          </div>
          <Link to="/menu" className="font-bold text-black border-b border-black pb-0.5 hover:text-neutral-600 transition">{text('كل القائمة', 'Full menu')}</Link>
        </div>
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {featured.map((item) => <MenuCard key={item.id} item={item} />)}
        </div>
      </section>

      {/* Story section */}
      <section className="bg-neutral-50 px-4 py-16 md:px-8 border-t border-black/5">
        <div className="mx-auto grid max-w-7xl gap-10 md:grid-cols-2 md:items-center">
          <div>
            <p className="text-sm font-bold text-neutral-400 uppercase tracking-widest">{text(data.storyTitle.ar, data.storyTitle.en)}</p>
            <h2 className="mt-2 text-4xl font-black">{text('مطعم واحد، تجربة واضحة', 'One restaurant, one clear experience')}</h2>
            <p className="mt-5 text-lg leading-9 text-neutral-600">{text(data.story.ar, data.story.en)}</p>
            <Link to="/about" className="mt-7 inline-block bg-black px-6 py-3 font-bold text-white hover:bg-neutral-800 transition">
              {text('اقرأ قصتنا', 'Read our story')}
            </Link>
          </div>
          <div className="grid grid-cols-2 gap-3">
            {data.gallery.map((image, index) => (
              <img key={image} src={image} alt="" className={`h-56 w-full object-cover ${index === 1 ? 'mt-8' : ''}`} />
            ))}
          </div>
        </div>
      </section>
    </>
  );
}

function Info({ icon, title, value }: { icon: React.ReactNode; title: string; value: string }) {
  return (
    <div className="flex items-center gap-4 border border-white/10 bg-white/5 p-4">
      <span className="grid h-11 w-11 place-items-center bg-white text-black shrink-0">{icon}</span>
      <span>
        <span className="block text-sm text-white/50">{title}</span>
        <span className="font-bold">{value}</span>
      </span>
    </div>
  );
}
