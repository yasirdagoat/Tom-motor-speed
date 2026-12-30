import React, { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useReducedMotion } from 'framer-motion';
import { ArrowUpRight, ArrowLeft, ArrowRight, Play, Pause, MapPin, Clock, CalendarBlank } from '@phosphor-icons/react';
import { useLanguage } from '../context/LanguageContext';

const clips = [
  ['03', 'Pemeriksaan mesin', 'Engine inspection'],
  ['09', 'Ganti oli', 'Oil change'],
  ['05', 'Area servis', 'Service bay'],
  ['04', 'Baterai hybrid', 'Hybrid battery'],
  ['12', 'Perawatan rem', 'Brake service'],
  ['02', 'Filter udara', 'Air filter'],
  ['01', 'Ruang mesin', 'Engine bay'],
  ['06', 'Panel instrumen', 'Instrument panel'],
  ['07', 'Pemeriksaan mobil', 'Vehicle check'],
  ['08', 'Mesin Toyota', 'Toyota engine'],
  ['10', 'Jalan Peta', 'Peta Street'],
  ['13', 'Depan bengkel', 'Workshop entrance'],
];

export default function WorkshopHero() {
  const { lang, t } = useLanguage();
  const id = lang === 'id';
  const reduced = useReducedMotion();
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(false);
  const video = useRef(null);
  const [file, title, english] = clips[index];
  const label = id ? title : english;
  const change = step => {
    setIndex(current => (current + step + clips.length) % clips.length);
    setPlaying(false);
  };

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
        <div className="pit-film" role="region" aria-label={id ? 'Video bengkel' : 'Workshop videos'}>
          <video key={file} ref={video} muted playsInline loop autoPlay={!reduced && !navigator.connection?.saveData}
            preload="none" poster={'/workshop/' + file + '.webp'} src={'/workshop/' + file + '.mp4'}
            aria-label={label} onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)} />
          <div className="film-controls">
            <button data-testid="video-toggle" aria-label={playing ? (id ? 'Jeda' : 'Pause') : (id ? 'Putar' : 'Play')}
              onClick={() => playing ? video.current.pause() : video.current.play().catch(() => setPlaying(false))}>
              {playing ? <Pause weight="fill" /> : <Play weight="fill" />}
            </button>
            <p aria-live="polite"><small>{String(index + 1).padStart(2, '0')} / {clips.length}</small>{label}</p>
            <button data-testid="video-prev" aria-label={id ? 'Video sebelumnya' : 'Previous video'} onClick={() => change(-1)}><ArrowLeft /></button>
            <button data-testid="video-next" aria-label={id ? 'Video berikutnya' : 'Next video'} onClick={() => change(1)}><ArrowRight /></button>
          </div>
        </div>
      </div>
      <div className="pit-meta">
        <a href="https://www.google.com/maps?q=-6.9300839,107.5876162" target="_blank" rel="noopener noreferrer"><MapPin />Jl. Peta No. 240, Bandung <ArrowUpRight size={14}/></a>
        <span><Clock />{t.contact.hoursDetail}</span>
      </div>
    </section>
  );
}
