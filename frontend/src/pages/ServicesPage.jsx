import ServiceCardImage from '../components/ServiceCardImage';
import { carBrands } from '../lib/workshop.mjs';
import { Link } from 'react-router-dom';
import React from 'react';
import { useLanguage } from '../context/LanguageContext';
import { Wrench, Engine, Wind, Cpu, Circuitry, Gear, FlagCheckered, Package } from '@phosphor-icons/react';

const serviceIcons = [Wrench, Engine, Wind, Cpu, Circuitry, Gear, FlagCheckered, Package];
const serviceImages = ['/workshop/09.webp', '/workshop/12.webp'];


export default function ServicesPage() {
  const { t, lang } = useLanguage();

  return (
    <div data-testid="services-page" className="pt-24 pb-16 min-h-screen bg-[#0D0D0D]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div data-reveal="">
          <p className="text-xs uppercase tracking-[0.2em] text-amber font-inter">{t.nav.services}</p>
          <h1 className="text-4xl sm:text-5xl font-rajdhani font-bold text-white mt-2">{t.services.title}</h1>
          <div className="accent-line mt-4 mb-2"></div>
          <p className="text-sm text-gray-400 font-inter mt-4 max-w-lg">{t.services.subtitle}</p>
        </div>

        <section data-testid="specialties" className="mt-12">
          <h2 className="font-rajdhani text-4xl text-white mb-6">{lang === 'id' ? 'Spesialisasi Kami' : 'Our specialties'}</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {t.services.items.map((service, i) => {
            const Icon = serviceIcons[i];
            return (
              <div data-reveal=""
                key={i}
                className="glass rounded-xl p-6 flex gap-5 group hover:-translate-y-1 transition-all duration-300"
              >
                <div className="w-12 h-12 bg-racing/10 rounded-lg flex items-center justify-center flex-shrink-0 group-hover:bg-racing/20 transition-colors">
                  <Icon size={24} className="text-racing" />
                </div>
                <div>
                  <h3 className="font-rajdhani font-bold text-white text-xl">{service.name}</h3>
                  <p className="text-sm text-gray-400 font-inter mt-1 leading-relaxed">{service.desc}</p>
                  <Link className="inline-block mt-3 text-sm font-bold text-racing hover:underline" to={'/booking?service=' + i}>
                    {t.nav.booking} · {service.name}
                  </Link>
                </div>
              </div>
            );
          })}
        </div>

        </section>

        {/* Brands */}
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

        <div className="mt-10 mx-auto w-full max-w-sm rounded-xl overflow-hidden border border-white/10" data-testid="service-card">
          <ServiceCardImage />
        </div>

        {/* Gallery */}
        <div className="mt-12 grid grid-cols-1 md:grid-cols-2 gap-6">
          {serviceImages.map((img, i) => (
            <div data-reveal=""
              key={i}
              className="rounded-xl overflow-hidden border border-white/10"
            >
              <img src={img} loading="lazy" alt={i === 0 ? 'Oli mesin di bengkel TomSpeed Bandung' : 'Pemeriksaan rem di bengkel TomSpeed Bandung'} className="w-full h-64 object-cover" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
