import ServiceSearch from '../components/ServiceSearch';
import React from 'react';
import { carBrands } from '../lib/workshop.mjs';
import { useLanguage } from '../context/LanguageContext';
import { ServicePicker, FAQ } from '../components/ServicePicker';

const serviceImages = ['/workshop/09.webp', '/workshop/toyota-1600.webp'];

export default function ServicesPage() {
  const { lang, t } = useLanguage();
  return (
    <div data-testid="services-page" className="pt-24 pb-16 min-h-screen bg-[#0D0D0D]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <ServiceSearch />
        <div data-reveal="">
          <p className="text-xs uppercase tracking-[0.2em] text-amber font-inter">{t.nav.services}</p>
          <h1 className="text-4xl sm:text-5xl font-rajdhani font-bold text-white mt-2">{t.services.title}</h1>
          <div className="accent-line mt-4 mb-2"></div>
          <p className="text-sm text-gray-400 font-inter mt-4 max-w-lg">{t.services.subtitle}</p>
        </div>

        <h2 className="mt-7 text-2xl font-rajdhani">{lang === 'id' ? 'Spesialisasi Kami' : 'Our specialties'}</h2>
        <ServicePicker />
        <section data-testid="car-brands" data-reveal=""
          className="mt-16 glass rounded-xl p-8 text-center"
        >
          <h2 className="font-rajdhani font-bold text-white text-3xl">
            {lang === 'id' ? 'Mobil yang Kami Layani' : 'Brands We Serve'}
          </h2>
          <div className="accent-line mx-auto mt-3 mb-6"></div>
          <ul className="flex flex-wrap justify-center gap-4">
            {carBrands.map(brand => (
              <li key={brand} className="px-4 py-2 bg-white/5 border border-white/10 rounded-md text-sm text-gray-300 font-inter">
                {brand}
              </li>
            ))}
          </ul>
        </section>

        <div data-testid="service-photos" className="mt-12 grid grid-cols-1 md:grid-cols-2 gap-6">
          {serviceImages.map((img, i) => (
            <div data-reveal=""
              key={i}
              className="rounded-xl overflow-hidden border border-white/10"
            >
              <img src={img} loading="lazy" decoding="async"
                width={i ? 1310 : 360} height={i ? 670 : 640}
                alt={i ? (lang==='id'?'Mesin Toyota 1600 dengan header knalpot':'Toyota 1600 engine with exhaust headers')
                  : (lang==='id'?'Oli mesin di bengkel TomSpeed Bandung':'Engine oil at TomSpeed Bandung')}
                className="w-full aspect-[131/67] object-cover" />
            </div>
          ))}
        </div>
        <FAQ />
      </div>
    </div>
  );
}
