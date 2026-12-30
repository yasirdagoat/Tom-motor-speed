import { workshop } from '../lib/workshop.mjs';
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
          <h1>Tom<span>Speed</span> <small>Levin Motor Sport</small></h1>
          <p className="pit-summary">{id
            ? 'Tune up injeksi, diagnosa mesin, dan pemeriksaan emisi di Jalan Peta, Bandung. Pilih layanan dan ajukan jadwal servis.'
            : 'Fuel injection tune-ups, engine diagnostics and emissions checks on Jalan Peta, Bandung. Choose a service and request a time.'}</p>
          <div className="pit-links">
            <Link to="/booking" data-testid="hero-cta-booking"><CalendarBlank size={20} />{t.hero.cta}</Link>
            <Link to="/layanan" data-testid="hero-cta-services">{t.hero.services}<ArrowUpRight size={18} /></Link>
          </div>
        </div>
        <div className="pit-engine">
          <img src="/engine-960.webp" srcSet="/engine-480.webp 480w, /engine-960.webp 960w, /engine-1440.webp 1440w" sizes="(max-width: 760px) min(79vw, 389px), min(50vw, 760px)" fetchPriority="high" width="960" height="914" alt={id ? 'Mesin mobil TomSpeed' : 'TomSpeed engine'} />
        </div>
      </div>
      <div className="pit-meta">
        <a href={workshop.maps} target="_blank" rel="noopener noreferrer"><MapPin />{workshop.address} <ArrowUpRight size={14}/></a>
        <span><Clock />{t.contact.hoursDetail}</span>
      </div>
    </section>
  );
}
