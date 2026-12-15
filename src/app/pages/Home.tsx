import { Link } from 'react-router';
import { CalendarDays, Clock, MapPin, MessageCircle } from 'lucide-react';
import { useRestaurant } from '../context/RestaurantContext';
import { MenuCard } from '../components/MenuCard';

export function Home() {
  const { data, text } = useRestaurant();
  const featured = data.menu.flatMap((category) => category.items).filter((item) => item.featured);

  return (
    <>
      <section className="relative min-h-[calc(100vh-76px)] overflow-hidden">
        <img src={data.heroImage} alt={text(data.brand.ar, data.brand.en)} className="absolute inset-0 h-full w-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-b from-black/55 via-black/35 to-[#241B14]/80" />
        <div className="relative mx-auto flex min-h-[calc(100vh-76px)] max-w-7xl items-end px-4 pb-16 pt-24 md:px-8">
          <div className="max-w-3xl text-white">
            <p className="mb-4 inline-flex rounded-full border border-white/30 bg-white/10 px-4 py-2 text-sm font-semibold backdrop-blur">
              {text(data.tagline.ar, data.tagline.en)}
            </p>
            <h1 className="text-5xl font-black leading-tight md:text-7xl">{text(data.heroTitle.ar, data.heroTitle.en)}</h1>
            <p className="mt-5 max-w-2xl text-lg leading-8 text-white/85">{text(data.heroSubtitle.ar, data.heroSubtitle.en)}</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link to="/menu" className="rounded-full bg-[#C93C2E] px-6 py-3 font-bold text-white shadow-lg">
                {text('شاهد القائمة', 'View Menu')}
              </Link>
              <a href={`https://wa.me/${data.whatsapp}`} className="inline-flex items-center gap-2 rounded-full bg-white px-6 py-3 font-bold text-[#241B14]">
                <MessageCircle size={18} /> {text('احجز واتساب', 'Book WhatsApp')}
              </a>
            </div>
          </div>
        </div>
      </section>

      <section className="bg-[#241B14] px-4 py-6 text-white md:px-8">
        <div className="mx-auto grid max-w-7xl gap-4 md:grid-cols-3">
          <Info icon={<MapPin />} title={text('العنوان', 'Address')} value={text(data.address.ar, data.address.en)} />
          <Info icon={<Clock />} title={text('ساعات العمل', 'Opening Hours')} value={text(data.hours.ar, data.hours.en)} />
          <Info icon={<CalendarDays />} title={text('الحجز', 'Reservations')} value={data.phone} />
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-16 md:px-8">
        <div className="mb-8 flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div>
            <p className="font-bold text-[#C93C2E]">{text('اختيارات الشيف', "Chef's Picks")}</p>
            <h2 className="mt-2 text-4xl font-black">{text('أطباق مميزة من قائمتنا', 'Featured dishes from our menu')}</h2>
          </div>
          <Link to="/menu" className="font-bold text-[#7B1F19]">{text('كل القائمة', 'Full menu')}</Link>
        </div>
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {featured.map((item) => <MenuCard key={item.id} item={item} />)}
        </div>
      </section>

      <section className="bg-[#EFE0CD] px-4 py-16 md:px-8">
        <div className="mx-auto grid max-w-7xl gap-10 md:grid-cols-2 md:items-center">
          <div>
            <p className="font-bold text-[#C93C2E]">{text(data.storyTitle.ar, data.storyTitle.en)}</p>
            <h2 className="mt-2 text-4xl font-black">{text('مطعم واحد، تجربة واضحة', 'One restaurant, one clear experience')}</h2>
            <p className="mt-5 text-lg leading-9 text-[#5F4938]">{text(data.story.ar, data.story.en)}</p>
            <Link to="/about" className="mt-7 inline-block rounded-full bg-[#241B14] px-6 py-3 font-bold text-white">
              {text('اقرأ قصتنا', 'Read our story')}
            </Link>
          </div>
          <div className="grid grid-cols-2 gap-3">
            {data.gallery.map((image, index) => (
              <img key={image} src={image} alt="" className={`h-56 w-full rounded-lg object-cover ${index === 1 ? 'mt-8' : ''}`} />
            ))}
          </div>
        </div>
      </section>
    </>
  );
}

function Info({ icon, title, value }: { icon: React.ReactNode; title: string; value: string }) {
  return (
    <div className="flex items-center gap-4 rounded-lg border border-white/10 bg-white/5 p-4">
      <span className="grid h-11 w-11 place-items-center rounded-full bg-[#C93C2E]">{icon}</span>
      <span>
        <span className="block text-sm text-white/60">{title}</span>
        <span className="font-bold">{value}</span>
      </span>
    </div>
  );
}
