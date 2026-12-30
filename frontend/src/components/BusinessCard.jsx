import { workshop } from '../lib/workshop.mjs';
import React from 'react';
import { MapPin, Phone, WhatsappLogo, Clock } from '@phosphor-icons/react';
import { useLanguage } from '../context/LanguageContext';

export default function BusinessCard() {
  const { t, lang } = useLanguage();
  return (
    <section data-testid="business-card" className="business glass">
      <a href="/tomspeed-card.png" target="_blank" rel="noopener noreferrer">
        <img loading="lazy" width="1132" height="1600" src="/tomspeed-card.png"
          alt={lang === 'id' ? 'Perbesar kartu layanan TOM’SPEED Specialist Injection' : 'Open TOM’SPEED Specialist Injection service card'} />
      </a>
      <div>
        <h2 className="font-rajdhani text-3xl text-white">{workshop.name}</h2>
        <p className="text-racing mb-4">Specialist Injection</p>
        <address>
          <a href={'tel:' + workshop.telephone}><Phone />{workshop.phone}</a>
          <a href="https://wa.me/6282126376545" target="_blank" rel="noopener noreferrer"><WhatsappLogo />+62 821 2637 6545</a>
          <a href={workshop.maps} target="_blank" rel="noopener noreferrer">
            <MapPin />{workshop.address}
          </a>
          <p><Clock />{t.contact.hoursDetail}</p>
        </address>
      </div>
    </section>
  );
}
