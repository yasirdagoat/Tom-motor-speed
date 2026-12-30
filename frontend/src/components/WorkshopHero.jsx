import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, MapPin, Clock, CalendarBlank } from '@phosphor-icons/react';
import { useLanguage } from '../context/LanguageContext';

export default function WorkshopHero() {
  const { lang, t } = useLanguage();
  const id = lang === 'id';
  return (
    <section data-testid="hero-section" className="pit">
      <div className="pit-inner">
        <div className="pit-copy">
          <p className="pit-kicker"><i />{id ? 'Bengkel mobil' : 'Auto workshop'} · Bandung</p>
          <h1>Tom<span>Speed</span><small>Levin Motor Sport</small></h1>
          <p className="pit-summary">{id
            ? 'Dari ganti oli sampai diagnosa mesin, pilih layanan dan jadwalkan servis mobil Anda di Jalan Peta.'
            : 'From oil changes to engine diagnostics, choose a service and book your visit on Jalan Peta.'}</p>
          <div className="pit-links">
            <Link to="/booking" data-testid="hero-cta-booking"><CalendarBlank size={20} />{t.hero.cta}</Link>
            <Link to="/spare-parts" data-testid="hero-cta-shop">{t.hero.ctaShop}<ArrowUpRight size={18} /></Link>
          </div>
        </div>
        <div className="pit-engine">
          <img src="/engine.webp" fetchPriority="high" width="736" height="339" alt={id ? 'Mesin mobil TomSpeed' : 'TomSpeed engine'} />
        </div>
      </div>
      <div className="pit-meta">
        <a href="https://www.google.com/maps?q=-6.9300839,107.5876162" target="_blank" rel="noopener noreferrer"><MapPin />Jl. Peta No. 240, Bandung <ArrowUpRight size={14}/></a>
        <span><Clock />{t.contact.hoursDetail}</span>
      </div>
    </section>
  );
}
