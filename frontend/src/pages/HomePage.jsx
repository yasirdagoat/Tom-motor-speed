import ServiceSearch from '../components/ServiceSearch';
import { ServicePicker, FAQ } from '../components/ServicePicker';
import WorkshopMap from '../components/WorkshopMap';
import { workshop } from '../lib/workshop.mjs';
import React from 'react';
import WorkshopGallery from '../components/WorkshopGallery';
import WorkshopHero from '../components/WorkshopHero';
import { Link } from 'react-router-dom';
import { useLanguage } from '../context/LanguageContext';



export default function HomePage() {
  const { t, lang } = useLanguage();

  return (
    <div data-testid="home-page">
      <div className="pt-20"><ServiceSearch /></div>
      <WorkshopHero />

      {/* Services Preview */}
      <section data-testid="services-preview" className="py-16 bg-[#0D0D0D]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div data-reveal="">
            <p className="text-xs uppercase tracking-[0.2em] text-amber font-inter">{t.nav.services}</p>
            <h2 className="text-3xl sm:text-4xl font-rajdhani font-bold text-white mt-2">{t.services.title}</h2>
            <div className="accent-line mt-4 mb-2"></div>
            <p className="text-sm text-gray-400 font-inter mt-4 max-w-lg">{t.services.subtitle}</p>
          </div>

          <ServicePicker />
          <Link className="route-link" to="/layanan">{lang === 'id' ? 'Merek mobil dan pertanyaan umum' : 'Car brands and FAQs'} ↗</Link>
        </div>
      </section>

      <WorkshopGallery />
      <div className="max-w-7xl mx-auto px-5"><FAQ /></div>

      {/* Map Section */}
      <section data-testid="map-section" className="py-16 bg-[#0D0D0D]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div data-reveal="">
            <p className="text-xs uppercase tracking-[0.2em] text-amber font-inter">{t.contact.address}</p>
            <h2 className="text-3xl sm:text-4xl font-rajdhani font-bold text-white mt-2">{t.contact.title}</h2>
            <div className="accent-line mt-4 mb-8"></div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2"><WorkshopMap /></div>
            <div className="glass rounded-xl p-6">
              <h3 className="font-rajdhani font-bold text-white text-xl mb-4">{workshop.name}</h3>
              <div className="space-y-4 text-sm font-inter">
                <div>
                  <p className="text-gray-500 text-xs uppercase tracking-wider mb-1">{t.contact.address}</p>
                  <a href={workshop.maps} target="_blank" rel="noopener noreferrer" className="text-gray-300 hover:text-white transition-colors">
                    {workshop.address}
                  </a>
                </div>
                <div>
                  <p className="text-gray-500 text-xs uppercase tracking-wider mb-1">{t.contact.phone}</p>
                  <a href={'tel:' + workshop.telephone} className="text-gray-300 hover:text-white transition-colors">{workshop.phone}</a>
                </div>
                <div>
                  <p className="text-gray-500 text-xs uppercase tracking-wider mb-1">{t.contact.whatsapp}</p>
                  <a href="https://wa.me/6282126376545" target="_blank" rel="noopener noreferrer" className="text-green-400 hover:text-green-300 transition-colors">+62 821 2637 6545</a>
                </div>
                <div>
                  <p className="text-gray-500 text-xs uppercase tracking-wider mb-1">{t.contact.hours}</p>
                  <p className="text-gray-300">{t.contact.hoursDetail}</p>
                  <p className="text-racing text-xs mt-1">{t.contact.closed}</p>
                </div>
              </div>
              <Link
                to="/booking"
                data-testid="map-cta-booking"
                className="block mt-6 text-center bg-racing hover:bg-[#D62828] text-white font-rajdhani font-bold tracking-widest uppercase px-4 py-2.5 rounded-md transition-all duration-300 text-sm"
              >
                {t.hero.cta}
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
