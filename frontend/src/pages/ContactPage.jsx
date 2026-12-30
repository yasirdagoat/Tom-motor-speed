import React, { useState } from 'react';
import { useLanguage } from '../context/LanguageContext';
import { motion } from 'framer-motion';
import { MapPin, Phone, WhatsappLogo, Clock, PaperPlaneRight, CheckCircle } from '@phosphor-icons/react';
import { API_URL } from '../lib/utils-app';
import { toast } from 'sonner';

export default function ContactPage() {
  const { t, lang } = useLanguage();
  const [form, setForm] = useState({ nama: '', email: '', telepon: '', pesan: '' });
  const [sent, setSent] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.nama || !form.pesan) {
      toast.error(lang === 'id' ? 'Mohon lengkapi nama dan pesan' : 'Enter your name and message');
      return;
    }
    if (form.telepon && !/^\+?[0-9]{8,15}$/.test(form.telepon.replace(/[ ().-]/g, ''))) {
      toast.error(lang === 'id' ? 'Masukkan 8–15 digit nomor telepon' : 'Enter a phone number with 8–15 digits');
      return;
    }
    setLoading(true);
    try {
      const res = await fetch(`${API_URL}/contact`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      if (res.ok) {
        setSent(true);
        toast.success(t.contact.messageSent);
      } else if (res.status === 422) {
        toast.error(lang === 'id' ? 'Periksa kembali data formulir.' : 'Check your form details.');
      } else {
        toast.error(lang === 'id' ? 'Layanan belum tersedia. Coba lagi nanti.' : 'Service unavailable. Try again later.');
      }
    } catch (err) {
      toast.error(lang === 'id' ? 'Periksa koneksi internet Anda.' : 'Check your connection.');
    } finally {
      setLoading(false);
    }
  };

  const inputClass = "w-full bg-surface border border-white/10 rounded-md px-4 py-2.5 text-sm text-white font-inter placeholder-gray-500 focus:border-racing focus:outline-none transition-colors";

  return (
    <div data-testid="contact-page" className="pt-24 pb-16 min-h-screen bg-[#0D0D0D]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
          <p className="text-xs uppercase tracking-[0.2em] text-amber font-inter">Contact</p>
          <h1 className="text-4xl sm:text-5xl font-rajdhani font-bold text-white mt-2">{t.contact.title}</h1>
          <div className="accent-line mt-4 mb-2"></div>
          <p className="text-sm text-gray-400 font-inter mt-4">{t.contact.subtitle}</p>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mt-12">
          {/* Contact Info */}
          <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.2 }} className="space-y-6">
            <div className="glass rounded-xl p-6 space-y-5">
              <div className="flex items-start gap-4">
                <div className="w-10 h-10 bg-racing/10 rounded-lg flex items-center justify-center flex-shrink-0">
                  <MapPin size={20} className="text-racing" />
                </div>
                <div>
                  <h3 className="font-rajdhani font-bold text-white">{t.contact.address}</h3>
                  <a href="https://www.google.com/maps?q=-6.9300839,107.5876162" target="_blank" rel="noopener noreferrer" className="text-sm text-gray-400 hover:text-white transition-colors">
                    Jl. Peta No.240, Suka Asih, Kec. Bojongloa Kaler, Kota Bandung, Jawa Barat 40233
                  </a>
                </div>
              </div>
              <div className="flex items-start gap-4">
                <div className="w-10 h-10 bg-racing/10 rounded-lg flex items-center justify-center flex-shrink-0">
                  <Phone size={20} className="text-racing" />
                </div>
                <div>
                  <h3 className="font-rajdhani font-bold text-white">{t.contact.phone}</h3>
                  <a href="tel:082126376545" className="text-sm text-gray-400 hover:text-white transition-colors">082126376545</a>
                </div>
              </div>
              <div className="flex items-start gap-4">
                <div className="w-10 h-10 bg-green-500/10 rounded-lg flex items-center justify-center flex-shrink-0">
                  <WhatsappLogo size={20} className="text-green-500" />
                </div>
                <div>
                  <h3 className="font-rajdhani font-bold text-white">{t.contact.whatsapp}</h3>
                  <a href="https://wa.me/6282126376545" target="_blank" rel="noopener noreferrer" className="text-sm text-green-400 hover:text-green-300 transition-colors">+62 821 2637 6545</a>
                </div>
              </div>
              <div className="flex items-start gap-4">
                <div className="w-10 h-10 bg-amber/10 rounded-lg flex items-center justify-center flex-shrink-0">
                  <Clock size={20} className="text-amber" />
                </div>
                <div>
                  <h3 className="font-rajdhani font-bold text-white">{t.contact.hours}</h3>
                  <p className="text-sm text-gray-400">{t.contact.hoursDetail}</p>
                  <p className="text-sm text-racing">{t.contact.closed}</p>
                </div>
              </div>
            </div>

            {/* Map */}
            <div className="rounded-xl overflow-hidden border border-white/10">
              <iframe
                title="TomSpeed Location"
                src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d994!2d107.5876117!3d-6.9292954!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x2e68e8a78b159d0f%3A0x44915616e7891170!2sBENGKEL%20MOBIL%20TOMSPEED%20LEVIN%20MOTOR%20SPORT!5e0!3m2!1sen!2sid!4v1711000000000"
                width="100%"
                height="300"
                style={{ border: 0 }}
                allowFullScreen=""
                loading="lazy"
              ></iframe>
            </div>
          </motion.div>

          {/* Contact Form */}
          <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.3 }}>
            {sent ? (
              <div className="glass rounded-xl p-12 text-center h-full flex flex-col items-center justify-center">
                <CheckCircle size={48} weight="fill" className="text-green-500 mb-4" />
                <h3 className="font-rajdhani font-bold text-white text-xl">{t.contact.messageSent}</h3>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="glass rounded-xl p-6 space-y-5">
                <div>
                  <label htmlFor="contact-name" className="block text-xs text-gray-500 font-inter uppercase tracking-wider mb-1.5">{t.contact.formName} *</label>
                  <input
                    id="contact-name" data-testid="contact-name"
                    type="text"
                    value={form.nama}
                    onChange={e => setForm(prev => ({ ...prev, nama: e.target.value }))}
                    className={inputClass}
                  />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="contact-email" className="block text-xs text-gray-500 font-inter uppercase tracking-wider mb-1.5">{t.contact.formEmail}</label>
                    <input
                      id="contact-email" data-testid="contact-email"
                      type="email"
                      value={form.email}
                      onChange={e => setForm(prev => ({ ...prev, email: e.target.value }))}
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label htmlFor="contact-phone" className="block text-xs text-gray-500 font-inter uppercase tracking-wider mb-1.5">{t.contact.formPhone}</label>
                    <input
                      id="contact-phone" data-testid="contact-phone"
                      type="tel"
                      value={form.telepon}
                      onChange={e => setForm(prev => ({ ...prev, telepon: e.target.value }))}
                      className={inputClass}
                    />
                  </div>
                </div>
                <div>
                  <label htmlFor="contact-message" className="block text-xs text-gray-500 font-inter uppercase tracking-wider mb-1.5">{t.contact.formMessage} *</label>
                  <textarea
                    id="contact-message" data-testid="contact-message"
                    value={form.pesan}
                    onChange={e => setForm(prev => ({ ...prev, pesan: e.target.value }))}
                    rows={5}
                    className={inputClass + ' resize-none'}
                  />
                </div>
                <button
                  data-testid="contact-submit-btn"
                  type="submit"
                  disabled={loading}
                  className="w-full flex items-center justify-center gap-2 bg-racing hover:bg-[#D62828] text-white font-rajdhani font-bold tracking-widest uppercase px-6 py-3 rounded-md transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_8px_20px_rgba(230,57,70,0.3)] text-sm disabled:opacity-50"
                >
                  <PaperPlaneRight size={16} />
                  {t.contact.send}
                </button>
              </form>
            )}
          </motion.div>
        </div>
      </div>
    </div>
  );
}
