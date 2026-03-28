import React from 'react';
import { Link } from 'react-router-dom';
import { useLanguage } from '../context/LanguageContext';
import { MapPin, Phone, WhatsappLogo, Clock } from '@phosphor-icons/react';

export default function Footer() {
  const { t } = useLanguage();

  return (
    <footer data-testid="footer" className="bg-[#0A0A0A] border-t border-white/10 pt-16 pb-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-12 mb-12">
          {/* Brand */}
          <div>
            <div className="flex items-center gap-2 mb-4">
              <div className="w-10 h-10 bg-racing rounded-md flex items-center justify-center">
                <span className="font-rajdhani font-bold text-white">TS</span>
              </div>
              <div>
                <h3 className="font-rajdhani font-bold text-white text-lg tracking-wider">TOMSPEED</h3>
                <p className="text-xs text-gray-500">Levin Motor Sport</p>
              </div>
            </div>
            <p className="text-sm text-gray-400 leading-relaxed">
              {t.hero.subtitle}
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="font-rajdhani font-bold text-white uppercase tracking-wider mb-4">{t.nav.services}</h4>
            <div className="accent-line mb-4"></div>
            <div className="space-y-2">
              <Link to="/layanan" className="block text-sm text-gray-400 hover:text-racing transition-colors">{t.nav.services}</Link>
              <Link to="/spare-parts" className="block text-sm text-gray-400 hover:text-racing transition-colors">{t.nav.spareParts}</Link>
              <Link to="/booking" className="block text-sm text-gray-400 hover:text-racing transition-colors">{t.nav.booking}</Link>
              <Link to="/kontak" className="block text-sm text-gray-400 hover:text-racing transition-colors">{t.nav.contact}</Link>
            </div>
          </div>

          {/* Contact */}
          <div>
            <h4 className="font-rajdhani font-bold text-white uppercase tracking-wider mb-4">{t.contact.title}</h4>
            <div className="accent-line mb-4"></div>
            <div className="space-y-3">
              <a href="https://www.google.com/maps/search/?api=1&query=Jl.+Peta+No.240+Suka+Asih+Bojongloa+Kaler+Kota+Bandung+Jawa+Barat+40233" target="_blank" rel="noopener noreferrer" className="flex items-start gap-2 text-sm text-gray-400 hover:text-white transition-colors">
                <MapPin size={16} className="mt-0.5 text-racing flex-shrink-0" />
                Jl. Peta No.240, Suka Asih, Kec. Bojongloa Kaler, Kota Bandung 40233
              </a>
              <a href="tel:082126376545" className="flex items-center gap-2 text-sm text-gray-400 hover:text-white transition-colors">
                <Phone size={16} className="text-racing" />
                082126376545
              </a>
              <a href="https://wa.me/6282126376545" target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 text-sm text-gray-400 hover:text-white transition-colors">
                <WhatsappLogo size={16} className="text-green-500" />
                +62 821 2637 6545
              </a>
              <div className="flex items-start gap-2 text-sm text-gray-400">
                <Clock size={16} className="mt-0.5 text-amber flex-shrink-0" />
                <div>
                  <p>{t.contact.hoursDetail}</p>
                  <p className="text-racing">{t.contact.closed}</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="border-t border-white/5 pt-8 text-center">
          <p className="text-xs text-gray-500">
            &copy; {new Date().getFullYear()} TomSpeed Levin Motor Sport. {t.footer.allRights}
          </p>
        </div>
      </div>
    </footer>
  );
}
