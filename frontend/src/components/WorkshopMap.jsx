import React from 'react';
import { workshop } from '../lib/workshop.mjs';
import { useLanguage } from '../context/LanguageContext';

export default function WorkshopMap() {
  const { lang } = useLanguage();
  const location = '!2d' + workshop.longitude + '!3d' + workshop.latitude;
  return (
    <div className="overflow-hidden rounded-xl border border-white/10">
      <iframe
        title={'Google Maps · ' + workshop.name}
        src={'https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d994' + location +
          '!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x2e68e8a78b159d0f%3A0x44915616e7891170!2s' +
          encodeURIComponent(workshop.name) + '!5e0!3m2!1s' + lang + '!2sid!4v1711000000000'}
        width="100%" height="350" loading="lazy" allowFullScreen referrerPolicy="strict-origin-when-cross-origin"
      />
      <a className="block p-4 bg-white/5 text-white font-bold hover:underline" href={workshop.maps} target="_blank" rel="noopener noreferrer">
        {lang === 'id' ? 'Buka lokasi di Google Maps' : 'Open in Google Maps'} ↗
      </a>
    </div>
  );
}
