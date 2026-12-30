import React, { createContext, useContext, useState } from 'react';

const translations = {
  id: {
    nav: { home: 'Beranda', services: 'Layanan', booking: 'Booking', contact: 'Kontak', about: 'Tentang' },
    hero: {
      tagline: 'Solusi Terpercaya Perawatan Mobil Anda di Bandung',
      subtitle: 'Profesional \u2022 Terpercaya \u2022 Terjangkau',
      cta: 'Booking Sekarang',
      services: 'Pilih Jasa',
    },
    services: {
      title: 'Layanan Kami',
      subtitle: 'Pilih satu atau beberapa jasa. Biaya dikonfirmasi setelah mobil diperiksa.',
      items: [
        { name: 'Tune Up Engine Injection', desc: 'Ceritakan perubahan tarikan atau putaran mesin saat mengajukan tune up injeksi.' },
        { name: 'Diagnosa / Engine Check Trouble', desc: 'Lampu check engine menyala? Catat kapan muncul dan gejala yang menyertainya.' },
        { name: 'Pemeriksaan Emisi', desc: 'Periksa emisi gas buang mobil dan diskusikan hasilnya dengan mekanik.' },
        { name: 'ECU Remapping / No Limit RPM', desc: 'Diskusikan spesifikasi ECU dan kebutuhan kendaraan dengan mekanik.' },
      ],
    },
    booking: {
      title: 'Booking Servis',
      subtitle: 'Pilih jenis servis, tanggal, dan jam dalam WIB. Sertakan gejala serta kapan keluhan muncul. Jadwal menunggu konfirmasi bengkel.',
      name: 'Nama Lengkap', phone: 'Nomor Telepon', email: 'Email (opsional)',
      carBrand: 'Merek Mobil', carType: 'Tipe Mobil', plate: 'Plat Nomor',
      service: 'Pilih Layanan', date: 'Tanggal Servis', time: 'Waktu',
      notes: 'Catatan Tambahan', submit: 'Kirim Booking',
      success: 'Booking berhasil! Kami akan menghubungi Anda segera.',
    },
    contact: {
      title: 'Hubungi Kami',
      subtitle: 'Untuk menanyakan jadwal servis atau pilihan jasa, sertakan merek dan tipe mobil serta nomor yang bisa kami hubungi.',
      address: 'Alamat', phone: 'Telepon', whatsapp: 'WhatsApp', hours: 'Jam Operasional',
      hoursDetail: 'Senin–Jumat 08.00–17.00 · Sabtu 08.00–15.00 WIB',
      closed: 'Minggu: Tutup',
      formName: 'Nama', formEmail: 'Email', formPhone: 'Telepon', formMessage: 'Pesan',
      send: 'Kirim Pesan', messageSent: 'Pesan terkirim!',
    },
    about: { title: 'Tentang Kami' },
    footer: { rights: 'Hak Cipta', allRights: 'Semua hak dilindungi.' },
  },
  en: {
    nav: { home: 'Home', services: 'Services', booking: 'Booking', contact: 'Contact', about: 'About' },
    hero: {
      tagline: 'Your Trusted Car Care Solution in Bandung',
      subtitle: 'Professional \u2022 Trusted \u2022 Affordable',
      cta: 'Book Now',
      services: 'Choose services',
    },
    services: {
      title: 'Our Services',
      subtitle: 'Choose a service and describe the issue with your car.',
      items: [
        { name: 'Fuel injection tune-up', desc: 'Describe changes in engine speed or acceleration when requesting a tune-up.' },
        { name: 'Check engine diagnostics', desc: 'Tell us when the check engine light appears and what else you notice.' },
        { name: 'Vehicle emissions check', desc: 'Contact the workshop for car emissions testing schedules in Bandung.' },
        { name: 'ECU remapping / No Limit RPM', desc: 'Discuss your ECU specifications and vehicle requirements with a mechanic.' },
      ],
    },
    booking: {
      title: 'Book a Service',
      subtitle: 'Fill in the form below to schedule your vehicle service',
      name: 'Full Name', phone: 'Phone Number', email: 'Email (optional)',
      carBrand: 'Car Brand', carType: 'Car Type', plate: 'License Plate',
      service: 'Select Service', date: 'Service Date', time: 'Time',
      notes: 'Additional Notes', submit: 'Submit Booking',
      success: 'Booking successful! We will contact you shortly.',
    },
    contact: {
      title: 'Contact Us',
      subtitle: 'We are ready to help you',
      address: 'Address', phone: 'Phone', whatsapp: 'WhatsApp', hours: 'Operating Hours',
      hoursDetail: 'Mon–Fri 08:00–17:00 · Sat 08:00–15:00 WIB',
      closed: 'Sunday: Closed',
      formName: 'Name', formEmail: 'Email', formPhone: 'Phone', formMessage: 'Message',
      send: 'Send Message', messageSent: 'Message sent!',
    },
    about: { title: 'About Us' },
    footer: { rights: 'Copyright', allRights: 'All rights reserved.' },
  },
};

const LanguageContext = createContext();

export function LanguageProvider({ children }) {
  const [lang, setLang] = useState(() => {
    try { return localStorage.getItem('tomspeed_lang') === 'en' ? 'en' : 'id'; }
    catch { return 'id'; }
  });
  React.useEffect(() => {
    document.documentElement.lang = lang;
    try { localStorage.setItem('tomspeed_lang', lang); } catch { /* Storage may be disabled. */ }
  }, [lang]);
  const t = translations[lang];
  const toggleLang = () => setLang(prev => prev === 'id' ? 'en' : 'id');

  return (
    <LanguageContext.Provider value={{ lang, t, toggleLang }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const ctx = useContext(LanguageContext);
  if (!ctx) throw new Error('useLanguage must be used within LanguageProvider');
  return ctx;
}
