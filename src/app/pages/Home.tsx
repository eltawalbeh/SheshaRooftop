import React from 'react';
import { Link } from 'react-router';
import { CalendarDays, Clock, MapPin, MessageCircle } from 'lucide-react';
import { motion } from 'motion/react';
import { useRestaurant } from '../context/RestaurantContext';
import { MenuCard } from '../components/MenuCard';
import { SeoHead } from '../components/SeoHead';

export function Home() {
  const { data, text, lang } = useRestaurant();
  const featured = data.menu.flatMap((category) => category.items).filter((item) => item.featured);

  const origin = typeof window !== 'undefined' ? window.location.origin : '';

  const restaurantSchema = {
    '@context': 'https://schema.org',
    '@type': 'Restaurant',
    name: data.brand.en,
    alternateName: data.brand.ar,
    description: data.heroSubtitle.en,
    url: origin,
    telephone: data.phone,
    email: data.email,
    image: data.heroImage,
    priceRange: '$$',
    servesCuisine: ['Lebanese', 'Levantine', 'Middle Eastern', 'Shisha'],
    hasMenu: `${origin}/menu`,
    address: {
      '@type': 'PostalAddress',
      streetAddress: data.address.en,
      addressLocality: 'Irbid',
      addressRegion: 'Irbid Governorate',
      addressCountry: 'JO',
    },
    geo: {
      '@type': 'GeoCoordinates',
      addressCountry: 'JO',
    },
    openingHoursSpecification: [
      {
        '@type': 'OpeningHoursSpecification',
        dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'],
        opens: '09:00',
        closes: '01:00',
      },
    ],
    sameAs: data.instagram ? [data.instagram] : [],
    contactPoint: {
      '@type': 'ContactPoint',
      telephone: data.phone,
      contactType: 'reservations',
      availableLanguage: ['Arabic', 'English'],
    },
  };

  const webSiteSchema = {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: data.brand.en,
    alternateName: data.brand.ar,
    url: origin,
    inLanguage: ['ar', 'en'],
    potentialAction: {
      '@type': 'SearchAction',
      target: `${origin}/menu`,
      'query-input': 'required name=search_term_string',
    },
  };

  return (
    <>
      <SeoHead
        title={`${text(data.brand.ar, data.brand.en)} | ${text(data.tagline.ar, data.tagline.en)}`}
        description={text(data.heroSubtitle.ar, data.heroSubtitle.en)}
        image={data.heroImage}
        canonical="/"
        lang={lang}
        jsonLd={[restaurantSchema, webSiteSchema]}
      />

      {/* Hero — always dark (image overlay), intentionally kept dark regardless of theme */}
      <section className="relative -mt-[76px] min-h-screen overflow-hidden bg-black">
        {/* Desktop background: always heroImage */}
        <img
          src={data.heroImage}
          alt={text(`${data.brand.ar} — ${data.tagline.ar}`, `${data.brand.en} — ${data.tagline.en}`)}
          className="absolute inset-0 h-full w-full object-cover opacity-60 hidden md:block"
        />
        {/* Mobile background: video (with poster fallback) or image */}
        {data.heroVideoBg ? (
          <video
            key={data.heroVideoBg}
            src={data.heroVideoBg}
            autoPlay muted loop playsInline
            poster={data.heroImageMobile || data.heroImage}
            className="absolute inset-0 h-full w-full object-cover opacity-60 md:hidden"
          />
        ) : (
          <img
            src={data.heroImageMobile || data.heroImage}
            alt={text(`${data.brand.ar} — ${data.tagline.ar}`, `${data.brand.en} — ${data.tagline.en}`)}
            className="absolute inset-0 h-full w-full object-cover opacity-60 md:hidden"
          />
        )}
        <div className="absolute inset-0 bg-gradient-to-b from-black/50 via-black/30 to-black/80" />
        <div className="relative mx-auto flex min-h-screen max-w-7xl items-end px-4 pb-20 pt-[100px] md:px-8">
          <div className="max-w-3xl text-white">
            <motion.p
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.1 }}
              className="mb-5 inline-block border border-white/20 px-4 py-2 text-sm font-semibold backdrop-blur bg-white/5"
            >
              {text(data.tagline.ar, data.tagline.en)}
            </motion.p>
            <motion.h1
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.25 }}
              className="text-3xl leading-tight sm:text-5xl md:text-7xl text-white"
              style={{ fontFamily: "'Thmanyah Sans', sans-serif", fontWeight: 400 }}
            >
              {text(data.heroTitle.ar, data.heroTitle.en)}
            </motion.h1>
            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.45 }}
              className="mt-5 max-w-2xl text-lg leading-8 text-white/70"
            >
              {text(data.heroSubtitle.ar, data.heroSubtitle.en)}
            </motion.p>
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.6 }}
              className="mt-8 flex flex-wrap gap-3"
            >
              <Link
                to="/menu"
                className="bg-white px-6 py-3 font-bold text-black hover:bg-neutral-200 transition"
              >
                {text('شاهد القائمة', 'View Menu')}
              </Link>
              <a
                href={`https://wa.me/${data.whatsapp}`}
                className="inline-flex items-center gap-2 border border-white/30 px-6 py-3 font-bold text-white hover:bg-white/10 transition"
                rel="noopener noreferrer"
              >
                <MessageCircle size={18} /> {text('احجز واتساب', 'Book WhatsApp')}
              </a>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Info bar */}
      <section className="bg-card px-4 py-5 text-foreground md:px-8 border-t border-border">
        <div className="mx-auto grid max-w-7xl gap-4 md:grid-cols-3">
          {[
            { icon: <MapPin />, title: text('العنوان', 'Address'), value: text(data.address.ar, data.address.en), href: 'https://maps.app.goo.gl/knjxoWNUVXXEBzLx5' },
            { icon: <Clock />, title: text('ساعات العمل', 'Opening Hours'), value: text(data.hours.ar, data.hours.en) },
            { icon: <CalendarDays />, title: text('الحجز', 'Reservations'), value: data.phone, href: `tel:${data.phone.replace(/\s/g, '')}` },
          ].map((item, i) => (
            <motion.div
              key={item.title}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: i * 0.1 }}
            >
              {item.href ? (
                <a href={item.href} className="block hover:opacity-80 transition">
                  <Info icon={item.icon} title={item.title} value={item.value} />
                </a>
              ) : (
                <Info icon={item.icon} title={item.title} value={item.value} />
              )}
            </motion.div>
          ))}
        </div>
      </section>

      {/* Featured dishes — hidden when nothing is marked featured */}
      {featured.length > 0 && (
        <section className="mx-auto max-w-7xl px-4 py-16 md:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.55 }}
            className="mb-8 flex flex-col justify-between gap-4 md:flex-row md:items-end"
          >
            <div>
              <p className="text-sm font-bold text-muted-foreground uppercase tracking-widest">
                {text('اختيارات الشيف', "Chef's Picks")}
              </p>
              <h2 className="mt-2 text-2xl font-black text-foreground md:text-4xl">
                {text('أطباق مميزة من قائمتنا', 'Featured dishes from our menu')}
              </h2>
            </div>
            <Link
              to="/menu"
              className="font-bold text-foreground border-b border-foreground pb-0.5 hover:text-muted-foreground transition"
            >
              {text('كل القائمة', 'Full menu')}
            </Link>
          </motion.div>
          <div className="grid grid-cols-2 gap-3 md:gap-6 lg:grid-cols-3">
            {featured.map((item, i) => (
              <motion.div
                key={item.id}
                initial={{ opacity: 0, y: 28 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: i * 0.08 }}
              >
                <MenuCard item={item} />
              </motion.div>
            ))}
          </div>
        </section>
      )}

      {/* Story section */}
      <section className="bg-card px-4 py-16 md:px-8 border-t border-border">
        <div className="mx-auto grid max-w-7xl gap-10 md:grid-cols-2 md:items-center">
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.65 }}
          >
            <p className="text-sm font-bold text-muted-foreground uppercase tracking-widest">
              {text(data.storyTitle.ar, data.storyTitle.en)}
            </p>
            <h2 className="mt-2 text-2xl font-black text-foreground md:text-4xl">
              {text('مطعم واحد، تجربة واضحة', 'One restaurant, one clear experience')}
            </h2>
            <p className="mt-5 text-lg leading-9 text-muted-foreground">
              {text(data.story.ar, data.story.en)}
            </p>
            <Link
              to="/about"
              className="mt-7 inline-block bg-primary px-6 py-3 font-bold text-primary-foreground hover:bg-primary/90 transition"
            >
              {text('اقرأ قصتنا', 'Read our story')}
            </Link>
          </motion.div>
          <motion.div
            initial={{ opacity: 0, x: 30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.65, delay: 0.1 }}
            className="grid grid-cols-2 gap-3"
            aria-hidden="true"
          >
            {data.gallery.map((image, index) => (
              <img
                key={image}
                src={image}
                alt={text(
                  `${data.brand.ar} — مطبخ ومأكولات`,
                  `${data.brand.en} — kitchen and food`
                )}
                loading="lazy"
                className={`h-40 w-full object-cover md:h-56 ${index === 1 ? 'mt-6 md:mt-8' : ''}`}
              />
            ))}
          </motion.div>
        </div>
      </section>
    </>
  );
}

function Info({ icon, title, value }: { icon: React.ReactNode; title: string; value: string }) {
  return (
    <div className="flex items-center gap-4 border border-border bg-foreground/5 p-4">
      <span className="grid h-11 w-11 place-items-center bg-primary text-primary-foreground shrink-0">
        {icon}
      </span>
      <span>
        <span className="block text-sm text-foreground/40">{title}</span>
        <span className="font-bold text-foreground">{value}</span>
      </span>
    </div>
  );
}
