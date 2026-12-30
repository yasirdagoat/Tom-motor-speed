import React from 'react';
import { useLanguage } from '../context/LanguageContext';

export default function ServiceCardImage() {
  const { lang } = useLanguage();
  return (
    <a href="/tomspeed-card.png" target="_blank" rel="noopener noreferrer" className="block">
      <img loading="lazy" width="1132" height="1600" src="/tomspeed-card.png"
        alt={lang === 'id' ? 'Perbesar kartu layanan TOM’SPEED Specialist Injection' : 'Open TOM’SPEED Specialist Injection service card'} />
    </a>
  );
}
