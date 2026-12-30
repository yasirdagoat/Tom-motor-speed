import React, { createContext, useContext, useState } from 'react';

const translations = {
  id: {
    nav: { home: 'Beranda', services: 'Layanan', spareParts: 'Suku Cadang', booking: 'Booking', contact: 'Kontak', about: 'Tentang' },
    hero: {
      tagline: 'Solusi Terpercaya Perawatan Mobil Anda di Bandung',
      subtitle: 'Profesional \u2022 Terpercaya \u2022 Terjangkau',
      cta: 'Booking Sekarang',
      ctaShop: 'Lihat Suku Cadang',
    },
    services: {
      title: 'Layanan Kami',
      subtitle: 'Kami melayani semua merek mobil dengan standar profesional',
      items: [
        { name: 'Servis Berkala', desc: 'Perawatan rutin terjadwal semua merek mobil' },
        { name: 'Tune Up & Mesin', desc: 'Optimasi performa mesin kendaraan Anda' },
        { name: 'Ganti Oli & Filter', desc: 'Oli mesin, transmisi, dan rem berkualitas' },
        { name: 'Pemasangan GPS', desc: 'Instalasi GPS tracker untuk keamanan kendaraan' },
        { name: 'Perbaikan AC Mobil', desc: 'Servis & isi freon AC mobil' },
        { name: 'Diagnosa Komputer', desc: 'Cek ECU & sistem elektronik kendaraan' },
        { name: 'Kaki-Kaki & Suspensi', desc: 'Spooring, balancing, bearing, shockbreaker' },
        { name: 'Penjualan Suku Cadang', desc: 'Spare part berkualitas, ori & aftermarket' },
      ],
    },
    spareParts: { title: 'Suku Cadang', search: 'Cari suku cadang...', all: 'Semua', addToCart: 'Tambah ke Keranjang', stock: 'Stok', outOfStock: 'Habis' },
    cart: { title: 'Keranjang Belanja', empty: 'Keranjang kosong', total: 'Total', checkout: 'Bayar dengan Stripe', remove: 'Hapus', qty: 'Jumlah' },
    booking: {
      title: 'Booking Servis',
      subtitle: 'Isi form di bawah untuk menjadwalkan servis kendaraan Anda',
      name: 'Nama Lengkap', phone: 'Nomor Telepon', email: 'Email (opsional)',
      carBrand: 'Merek Mobil', carType: 'Tipe Mobil', plate: 'Plat Nomor',
      service: 'Pilih Layanan', date: 'Tanggal Servis', time: 'Waktu',
      notes: 'Catatan Tambahan', submit: 'Kirim Booking',
      success: 'Booking berhasil! Kami akan menghubungi Anda segera.',
    },
    contact: {
      title: 'Hubungi Kami',
      subtitle: 'Kami siap membantu Anda',
      address: 'Alamat', phone: 'Telepon', whatsapp: 'WhatsApp', hours: 'Jam Operasional',
      hoursDetail: 'Senin - Sabtu: 08:00 - 17:00 WIB',
      closed: 'Minggu: Tutup',
      formName: 'Nama', formEmail: 'Email', formPhone: 'Telepon', formMessage: 'Pesan',
      send: 'Kirim Pesan', messageSent: 'Pesan terkirim!',
    },
    about: {
      title: 'Tentang Kami',
      desc: 'BENGKEL MOBIL TOMSPEED LEVIN MOTOR SPORT adalah bengkel mobil profesional yang berlokasi di Jl. Peta No.240, Bandung. Kami melayani semua merek mobil dengan teknisi berpengalaman dan suku cadang berkualitas.',
      whyUs: 'Mengapa Memilih Kami?',
      reasons: ['Teknisi Berpengalaman', 'Suku Cadang Berkualitas', 'Harga Terjangkau', 'Layanan Profesional'],
    },
    footer: { rights: 'Hak Cipta', allRights: 'Semua hak dilindungi.' },
    checkoutSuccess: { title: 'Pembayaran Berhasil!', desc: 'Terima kasih atas pembelian Anda.', checking: 'Memeriksa status pembayaran...', back: 'Kembali ke Toko' },
    testimonials: {
      title: 'Testimoni Pelanggan',
      items: [
        { name: 'Budi Santoso', text: 'Pelayanan sangat memuaskan! Mesin mobil saya kembali prima setelah tune up di TomSpeed.', car: 'Toyota Avanza' },
        { name: 'Rina Dewi', text: 'Harga terjangkau dan kualitas servis luar biasa. Sudah langganan di sini.', car: 'Honda Jazz' },
        { name: 'Ahmad Fauzi', text: 'GPS tracker yang dipasang sangat membantu keamanan mobil saya. Recommended!', car: 'Mitsubishi Xpander' },
      ],
    },
  },
  en: {
    nav: { home: 'Home', services: 'Services', spareParts: 'Spare Parts', booking: 'Booking', contact: 'Contact', about: 'About' },
    hero: {
      tagline: 'Your Trusted Car Care Solution in Bandung',
      subtitle: 'Professional \u2022 Trusted \u2022 Affordable',
      cta: 'Book Now',
      ctaShop: 'View Spare Parts',
    },
    services: {
      title: 'Our Services',
      subtitle: 'We serve all car brands with professional standards',
      items: [
        { name: 'Regular Service', desc: 'Scheduled routine maintenance for all car brands' },
        { name: 'Tune Up & Engine', desc: 'Engine performance optimization' },
        { name: 'Oil & Filter Change', desc: 'Engine oil, transmission, and brake fluids' },
        { name: 'GPS Installation', desc: 'GPS tracker installation for vehicle security' },
        { name: 'AC Repair', desc: 'Car AC service & freon refill' },
        { name: 'Computer Diagnostics', desc: 'ECU & electronic system check' },
        { name: 'Suspension & Steering', desc: 'Alignment, balancing, bearings, shock absorbers' },
        { name: 'Spare Parts Sales', desc: 'Quality spare parts, OEM & aftermarket' },
      ],
    },
    spareParts: { title: 'Spare Parts', search: 'Search spare parts...', all: 'All', addToCart: 'Add to Cart', stock: 'Stock', outOfStock: 'Out of Stock' },
    cart: { title: 'Shopping Cart', empty: 'Cart is empty', total: 'Total', checkout: 'Pay with Stripe', remove: 'Remove', qty: 'Quantity' },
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
      hoursDetail: 'Monday - Saturday: 08:00 - 17:00 WIB',
      closed: 'Sunday: Closed',
      formName: 'Name', formEmail: 'Email', formPhone: 'Phone', formMessage: 'Message',
      send: 'Send Message', messageSent: 'Message sent!',
    },
    about: {
      title: 'About Us',
      desc: 'BENGKEL MOBIL TOMSPEED LEVIN MOTOR SPORT is a professional car workshop located at Jl. Peta No.240, Bandung. We serve all car brands with experienced technicians and quality spare parts.',
      whyUs: 'Why Choose Us?',
      reasons: ['Experienced Technicians', 'Quality Spare Parts', 'Affordable Prices', 'Professional Service'],
    },
    footer: { rights: 'Copyright', allRights: 'All rights reserved.' },
    checkoutSuccess: { title: 'Payment Successful!', desc: 'Thank you for your purchase.', checking: 'Checking payment status...', back: 'Back to Shop' },
    testimonials: {
      title: 'Customer Testimonials',
      items: [
        { name: 'Budi Santoso', text: 'Excellent service! My car engine runs like new after a tune-up at TomSpeed.', car: 'Toyota Avanza' },
        { name: 'Rina Dewi', text: 'Affordable prices and outstanding service quality. I am a regular here.', car: 'Honda Jazz' },
        { name: 'Ahmad Fauzi', text: 'The GPS tracker installation really helps with my car security. Highly recommended!', car: 'Mitsubishi Xpander' },
      ],
    },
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
