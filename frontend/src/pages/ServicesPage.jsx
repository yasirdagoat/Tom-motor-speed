import { Link } from 'react-router-dom';
import React from 'react';
import { useLanguage } from '../context/LanguageContext';
import { motion } from 'framer-motion';
import { Wrench, Engine, Drop, MapTrifold, Thermometer, Cpu, CarSimple, Package } from '@phosphor-icons/react';

const serviceIcons = [Wrench, Engine, Drop, MapTrifold, Thermometer, Cpu, CarSimple, Package];
const serviceImages = ['/workshop/09.webp', '/workshop/12.webp'];

const fadeUp = {
  hidden: { opacity: 0, y: 30 },
  visible: (i) => ({ opacity: 1, y: 0, transition: { delay: i * 0.08, duration: 0.5, ease: 'easeOut' } }),
};

export default function ServicesPage() {
  const { t, lang } = useLanguage();

  return (
    <div data-testid="services-page" className="pt-24 pb-16 min-h-screen bg-[#0D0D0D]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
          <p className="text-xs uppercase tracking-[0.2em] text-amber font-inter">{t.nav.services}</p>
          <h1 className="text-4xl sm:text-5xl font-rajdhani font-bold text-white mt-2">{t.services.title}</h1>
          <div className="accent-line mt-4 mb-2"></div>
          <p className="text-sm text-gray-400 font-inter mt-4 max-w-lg">{t.services.subtitle}</p>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-12">
          {t.services.items.map((service, i) => {
            const Icon = serviceIcons[i];
            return (
              <motion.div
                key={i}
                custom={i}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true }}
                variants={fadeUp}
                className="glass rounded-xl p-6 flex gap-5 group hover:-translate-y-1 transition-all duration-300"
              >
                <div className="w-12 h-12 bg-racing/10 rounded-lg flex items-center justify-center flex-shrink-0 group-hover:bg-racing/20 transition-colors">
                  <Icon size={24} className="text-racing" />
                </div>
                <div>
                  <h3 className="font-rajdhani font-bold text-white text-xl">{service.name}</h3>
                  <p className="text-sm text-gray-400 font-inter mt-1 leading-relaxed">{service.desc}</p>
                  <Link className="inline-block mt-3 text-sm font-bold text-racing hover:underline" to={'/booking?service=' + i}>
                    {t.nav.booking} · {service.name}
                  </Link>
                </div>
              </motion.div>
            );
          })}
        </div>

        {/* Brands */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="mt-16 glass rounded-xl p-8 text-center"
        >
          <h3 className="font-rajdhani font-bold text-white text-xl">
            {lang === 'id' ? 'Merek yang Dilayani' : 'Brands We Serve'}
          </h3>
          <div className="accent-line mx-auto mt-3 mb-6"></div>
          <div className="flex flex-wrap justify-center gap-4">
            {['Honda', 'Toyota', 'Mitsubishi', 'Daihatsu', 'Suzuki', 'Nissan', 'BMW', 'Mercedes'].map(brand => (
              <span key={brand} className="px-4 py-2 bg-white/5 border border-white/10 rounded-md text-sm text-gray-300 font-inter">
                {brand}
              </span>
            ))}
          </div>
        </motion.div>

        {/* Gallery */}
        <div className="mt-12 grid grid-cols-1 md:grid-cols-2 gap-6">
          {serviceImages.map((img, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, scale: 0.95 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
              className="rounded-xl overflow-hidden border border-white/10"
            >
              <img src={img} alt="Workshop" className="w-full h-64 object-cover" />
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  );
}
