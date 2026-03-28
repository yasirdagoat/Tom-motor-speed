import React from 'react';
import { useLanguage } from '../context/LanguageContext';
import { motion } from 'framer-motion';
import { UsersFour, Wrench, CurrencyDollar, Trophy } from '@phosphor-icons/react';

const icons = [UsersFour, Wrench, CurrencyDollar, Trophy];

const fadeUp = {
  hidden: { opacity: 0, y: 30 },
  visible: (i) => ({ opacity: 1, y: 0, transition: { delay: i * 0.1, duration: 0.5, ease: 'easeOut' } }),
};

export default function AboutPage() {
  const { t } = useLanguage();

  return (
    <div data-testid="about-page" className="pt-24 pb-16 min-h-screen bg-[#0D0D0D]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
          <p className="text-xs uppercase tracking-[0.2em] text-amber font-inter">About</p>
          <h1 className="text-4xl sm:text-5xl font-rajdhani font-bold text-white mt-2">{t.about.title}</h1>
          <div className="accent-line mt-4 mb-2"></div>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mt-12">
          {/* About Image */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.2 }}
            className="rounded-xl overflow-hidden border border-white/10"
          >
            <img
              src="https://images.unsplash.com/photo-1549047608-55b2fd4b8427?crop=entropy&cs=srgb&fm=jpg&ixid=M3w4NjA1NzR8MHwxfHNlYXJjaHwzfHxhdXRvJTIwcmVwYWlyJTIwZ2FyYWdlJTIwZGFya3xlbnwwfHx8fDE3NzQ2NzgyMjd8MA&ixlib=rb-4.1.0&q=85&w=800"
              alt="TomSpeed Workshop"
              className="w-full h-full object-cover"
            />
          </motion.div>

          {/* About Text */}
          <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.3 }}>
            <div className="glass rounded-xl p-8">
              <h2 className="font-rajdhani font-bold text-white text-2xl mb-4">TOMSPEED LEVIN MOTOR SPORT</h2>
              <div className="accent-line mb-6"></div>
              <p className="text-gray-300 font-inter text-sm leading-relaxed">{t.about.desc}</p>

              <h3 className="font-rajdhani font-bold text-white text-xl mt-8 mb-4">{t.about.whyUs}</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {t.about.reasons.map((reason, i) => {
                  const Icon = icons[i];
                  return (
                    <motion.div
                      key={i}
                      custom={i}
                      initial="hidden"
                      whileInView="visible"
                      viewport={{ once: true }}
                      variants={fadeUp}
                      className="flex items-center gap-3 p-3 bg-white/5 rounded-lg border border-white/5"
                    >
                      <div className="w-8 h-8 bg-racing/10 rounded-md flex items-center justify-center flex-shrink-0">
                        <Icon size={16} className="text-racing" />
                      </div>
                      <span className="text-sm text-gray-300 font-inter">{reason}</span>
                    </motion.div>
                  );
                })}
              </div>

              {/* Stats */}
              <div className="grid grid-cols-3 gap-4 mt-8 pt-8 border-t border-white/5">
                <div className="text-center">
                  <p className="text-2xl font-rajdhani font-bold text-racing">10+</p>
                  <p className="text-xs text-gray-500 font-inter mt-1">{t.lang === 'id' ? 'Tahun Pengalaman' : 'Years Experience'}</p>
                </div>
                <div className="text-center">
                  <p className="text-2xl font-rajdhani font-bold text-amber">1000+</p>
                  <p className="text-xs text-gray-500 font-inter mt-1">{t.lang === 'id' ? 'Pelanggan Puas' : 'Happy Customers'}</p>
                </div>
                <div className="text-center">
                  <p className="text-2xl font-rajdhani font-bold text-white">8</p>
                  <p className="text-xs text-gray-500 font-inter mt-1">{t.lang === 'id' ? 'Layanan' : 'Services'}</p>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
}
