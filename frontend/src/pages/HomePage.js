import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useLanguage } from '../context/LanguageContext';
import { motion } from 'framer-motion';
import { Wrench, Engine, Drop, MapTrifold, Thermometer, Cpu, CarSimple, Package, Star, ArrowRight } from '@phosphor-icons/react';

const serviceIcons = [Wrench, Engine, Drop, MapTrifold, Thermometer, Cpu, CarSimple, Package];

const fadeUp = {
  hidden: { opacity: 0, y: 30 },
  visible: (i) => ({ opacity: 1, y: 0, transition: { delay: i * 0.1, duration: 0.5, ease: 'easeOut' } }),
};

export default function HomePage() {
  const { t } = useLanguage();

  useEffect(() => {
    fetch(`${process.env.REACT_APP_BACKEND_URL}/api/seed`, { method: 'POST' }).catch(() => {});
  }, []);

  return (
    <div data-testid="home-page">
      {/* Hero Section */}
      <section data-testid="hero-section" className="relative min-h-screen flex items-center grid-pattern">
        <div className="absolute inset-0 overflow-hidden">

          {/* === BASE: Background gelap full === */}
          <div className="absolute inset-0" style={{ background: '#0D0D0D' }} />

          {/* === KANAN: Container mesin, clip overflow supaya rapi === */}
          <div
            className="absolute top-0 bottom-0 overflow-hidden"
            style={{ right: 0, width: '52%' }}
          >
            {/* Background studio untuk area mesin */}
            <div className="absolute inset-0" style={{ background: 'linear-gradient(to left, #111111 0%, #0d0d0d 60%, #0D0D0D 100%)' }} />

            {/* Mesin — PNG transparent/black bg, langsung tampil di dark hero */}
            <img
              src="https://customer-assets.emergentagent.com/job_tomspeed-deploy/artifacts/yq2wzik8_gan-removebg-preview.png"
              alt="TomSpeed Engine"
              style={{
                position: 'absolute',
                top: '50%',
                left: '50%',
                transform: 'translate(-50%, -50%) scaleX(-1)',
                width: 'auto',
                height: '92%',
                maxWidth: 'none',
                filter: 'brightness(1.15) contrast(1.2) saturate(1.4) drop-shadow(0 0 40px rgba(230,57,70,0.5))',
              }}
            />

            {/* Red glow di belakang mesin */}
            <div className="absolute inset-0" style={{ background: 'radial-gradient(ellipse at 65% 50%, rgba(230,57,70,0.2) 0%, rgba(230,57,70,0.06) 50%, transparent 75%)' }} />

            {/* Fade kiri: mesin blend halus ke area text === */}
            <div
              className="absolute inset-y-0 left-0"
              style={{ width: '45%', background: 'linear-gradient(to right, #0D0D0D 0%, rgba(13,13,13,0.6) 60%, transparent 100%)' }}
            />
          </div>

          {/* === BLEND: Gradient halus di tengah layar === */}
          <div
            className="absolute inset-0"
            style={{ background: 'linear-gradient(to right, #0D0D0D 0%, #0D0D0D 38%, rgba(13,13,13,0.7) 48%, rgba(13,13,13,0.0) 56%)' }}
          />
        </div>
        <div className="relative z-10 w-full h-screen flex items-center">
          <div className="w-full max-w-[45%] pl-12 sm:pl-16 lg:pl-24 xl:pl-32">
          <motion.div
            initial="hidden"
            animate="visible"
          >
            <motion.p variants={fadeUp} custom={0} className="text-xs uppercase tracking-[0.2em] text-amber mb-4 font-inter">
              Bengkel Mobil Profesional
            </motion.p>
            <motion.h1 variants={fadeUp} custom={1} className="text-4xl sm:text-5xl lg:text-6xl font-rajdhani font-bold text-white leading-tight tracking-tight">
              TOMSPEED<br />
              <span className="text-racing">LEVIN MOTOR SPORT</span>
            </motion.h1>
            <motion.div variants={fadeUp} custom={2} className="accent-line mt-4 mb-6"></motion.div>
            <motion.p variants={fadeUp} custom={3} className="text-base sm:text-lg text-gray-300 font-inter leading-relaxed max-w-xl">
              {t.hero.tagline}
            </motion.p>
            <motion.p variants={fadeUp} custom={4} className="text-sm text-gray-500 font-inter mt-2">
              {t.hero.subtitle}
            </motion.p>
            <motion.div variants={fadeUp} custom={5} className="flex flex-wrap gap-4 mt-8">
              <Link
                to="/booking"
                data-testid="hero-cta-booking"
                className="bg-racing hover:bg-[#D62828] text-white font-rajdhani font-bold tracking-widest uppercase px-6 py-3 rounded-md transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_8px_20px_rgba(230,57,70,0.3)] text-sm"
              >
                {t.hero.cta}
              </Link>
              <Link
                to="/spare-parts"
                data-testid="hero-cta-shop"
                className="bg-transparent border border-white/20 hover:border-white text-white font-rajdhani font-bold tracking-widest uppercase px-6 py-3 rounded-md transition-all duration-300 text-sm"
              >
                {t.hero.ctaShop}
              </Link>
            </motion.div>
          </motion.div>
          </div>
        </div>
      </section>

      {/* Services Preview */}
      <section data-testid="services-preview" className="py-24 bg-[#0D0D0D]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.5 }}>
            <p className="text-xs uppercase tracking-[0.2em] text-amber font-inter">{t.nav.services}</p>
            <h2 className="text-3xl sm:text-4xl font-rajdhani font-bold text-white mt-2">{t.services.title}</h2>
            <div className="accent-line mt-4 mb-2"></div>
            <p className="text-sm text-gray-400 font-inter mt-4 max-w-lg">{t.services.subtitle}</p>
          </motion.div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mt-12">
            {t.services.items.slice(0, 4).map((service, i) => {
              const Icon = serviceIcons[i];
              return (
                <motion.div
                  key={i}
                  custom={i}
                  initial="hidden"
                  whileInView="visible"
                  viewport={{ once: true }}
                  variants={fadeUp}
                  className="glass rounded-xl p-6 group hover:-translate-y-1 transition-all duration-300"
                >
                  <div className="w-10 h-10 bg-racing/10 rounded-lg flex items-center justify-center mb-4 group-hover:bg-racing/20 transition-colors">
                    <Icon size={22} className="text-racing" />
                  </div>
                  <h3 className="font-rajdhani font-bold text-white text-lg">{service.name}</h3>
                  <p className="text-sm text-gray-400 font-inter mt-2 leading-relaxed">{service.desc}</p>
                </motion.div>
              );
            })}
          </div>

          <div className="mt-8 text-center">
            <Link
              to="/layanan"
              data-testid="view-all-services"
              className="inline-flex items-center gap-2 text-racing hover:text-white text-sm font-inter font-medium transition-colors"
            >
              {t.nav.services} <ArrowRight size={16} />
            </Link>
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section data-testid="testimonials-section" className="py-24 bg-[#080808]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.5 }}>
            <p className="text-xs uppercase tracking-[0.2em] text-amber font-inter">Testimonials</p>
            <h2 className="text-3xl sm:text-4xl font-rajdhani font-bold text-white mt-2">{t.testimonials.title}</h2>
            <div className="accent-line mt-4 mb-2"></div>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-12">
            {t.testimonials.items.map((item, i) => (
              <motion.div
                key={i}
                custom={i}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true }}
                variants={fadeUp}
                className="glass rounded-xl p-6"
              >
                <div className="flex gap-1 mb-4">
                  {[...Array(5)].map((_, j) => (
                    <Star key={j} size={14} weight="fill" className="text-amber" />
                  ))}
                </div>
                <p className="text-sm text-gray-300 font-inter leading-relaxed italic">"{item.text}"</p>
                <div className="mt-4 pt-4 border-t border-white/5">
                  <p className="font-rajdhani font-bold text-white">{item.name}</p>
                  <p className="text-xs text-gray-500">{item.car}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Map Section */}
      <section data-testid="map-section" className="py-24 bg-[#0D0D0D]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.5 }}>
            <p className="text-xs uppercase tracking-[0.2em] text-amber font-inter">{t.contact.address}</p>
            <h2 className="text-3xl sm:text-4xl font-rajdhani font-bold text-white mt-2">{t.contact.title}</h2>
            <div className="accent-line mt-4 mb-8"></div>
          </motion.div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 rounded-xl overflow-hidden border border-white/10">
              <iframe
                title="TomSpeed Location"
                src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d994!2d107.5876117!3d-6.9292954!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x2e68e8a78b159d0f%3A0x44915616e7891170!2sBENGKEL%20MOBIL%20TOMSPEED%20LEVIN%20MOTOR%20SPORT!5e0!3m2!1sen!2sid!4v1711000000000"
                width="100%"
                height="400"
                style={{ border: 0 }}
                allowFullScreen=""
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              ></iframe>
            </div>
            <div className="glass rounded-xl p-6">
              <h3 className="font-rajdhani font-bold text-white text-xl mb-4">{t.contact.title}</h3>
              <div className="space-y-4 text-sm font-inter">
                <div>
                  <p className="text-gray-500 text-xs uppercase tracking-wider mb-1">{t.contact.address}</p>
                  <a href="https://www.google.com/maps?q=-6.9300839,107.5876162" target="_blank" rel="noopener noreferrer" className="text-gray-300 hover:text-white transition-colors">
                    Jl. Peta No.240, Suka Asih, Kec. Bojongloa Kaler, Kota Bandung, Jawa Barat 40233
                  </a>
                </div>
                <div>
                  <p className="text-gray-500 text-xs uppercase tracking-wider mb-1">{t.contact.phone}</p>
                  <a href="tel:082126376545" className="text-gray-300 hover:text-white transition-colors">082126376545</a>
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
