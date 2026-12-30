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
        <h2 className="font-rajdhani text-3xl text-white">Tom'Speed</h2>
        <p className="text-racing mb-4">Specialist Injection</p>
        <address>
          <a href="tel:082126376545"><Phone />082126376545</a>
          <a href="https://wa.me/6282126376545" target="_blank" rel="noopener noreferrer"><WhatsappLogo />+62 821 2637 6545</a>
          <a href="https://www.google.com/maps?q=-6.9300839,107.5876162" target="_blank" rel="noopener noreferrer">
            <MapPin />Jl. Peta No.240, Suka Asih, Kec. Bojongloa Kaler, Kota Bandung, Jawa Barat 40233
          </a>
          <p><Clock />{t.contact.hoursDetail}</p>
        </address>
      </div>
    </section>
  );
}
