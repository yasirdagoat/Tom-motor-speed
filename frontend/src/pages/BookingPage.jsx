import { useSearchParams } from 'react-router-dom';
import React, { useState } from 'react';
import { useLanguage } from '../context/LanguageContext';
import { motion } from 'framer-motion';
import { Calendar } from '../components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '../components/ui/popover';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../components/ui/select';
import { CalendarBlank, CheckCircle } from '@phosphor-icons/react';
import { format } from 'date-fns';
import { id as idLocale } from 'date-fns/locale';
import { API_URL } from '../lib/utils-app';
import { toast } from 'sonner';

const carBrands = ['Honda', 'Toyota', 'Mitsubishi', 'Daihatsu', 'Suzuki', 'Nissan', 'BMW', 'Mercedes', 'Lainnya'];
const timeSlots = ['08:00', '09:00', '10:00', '11:00', '13:00', '14:00', '15:00', '16:00'];

export default function BookingPage() {
  const { t, lang } = useLanguage();
  const [params] = useSearchParams();
  const initialService = params.get('service');
  const [form, setForm] = useState({
    nama: '', telepon: '', email: '', merek_mobil: '', tipe_mobil: '',
    plat_nomor: '', layanan: t.services.items[initialService]?.name && /^[0-9]+$/.test(initialService) ? initialService : '', tanggal: '', waktu: '08:00', catatan: '',
  });
  const [date, setDate] = useState(null);
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);

  const serviceOptions = t.services.items.map(s => s.name);

  const service = serviceOptions[form.layanan];

  const handleChange = (field, value) => {
    setForm(prev => ({ ...prev, [field]: value }));
  };

  const handleDateSelect = (selectedDate) => {
    setDate(selectedDate);
    handleChange('tanggal', selectedDate ? format(selectedDate, 'yyyy-MM-dd') : '');
  };

  const disableDays = (day) => {
    return day.getDay() === 0 || format(day, 'yyyy-MM-dd') < new Date().toLocaleDateString('sv-SE', { timeZone: 'Asia/Jakarta' });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.nama || !form.telepon || !form.merek_mobil || !service || !form.tanggal) {
      toast.error(lang === 'id' ? 'Mohon lengkapi semua field wajib' : 'Please fill all required fields');
      return;
    }
    if (form.telepon && !/^\+?[0-9]{8,15}$/.test(form.telepon.replace(/[ ().-]/g, ''))) {
      toast.error(lang === 'id' ? 'Masukkan 8–15 digit nomor telepon' : 'Enter a phone number with 8–15 digits');
      return;
    }
    setLoading(true);
    try {
      const res = await fetch(`${API_URL}/bookings`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...form, layanan: service }),
      });
      if (res.ok) {
        setSubmitted(true);
        toast.success(t.booking.success);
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

  if (submitted) {
    return (
      <div data-testid="booking-success" className="pt-24 pb-16 min-h-screen bg-[#0D0D0D] flex items-center justify-center">
        <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="glass rounded-xl p-12 text-center max-w-md mx-4">
          <CheckCircle size={48} weight="fill" className="text-green-500 mx-auto mb-4" />
          <h2 className="font-rajdhani font-bold text-white text-2xl">{t.booking.success}</h2>
          <p className="mt-3">{service} · {form.tanggal} · {form.waktu} WIB</p>
          <a
            href={`https://wa.me/6282126376545?text=${encodeURIComponent(`Halo TomSpeed, saya ${form.nama} sudah booking servis ${service} untuk tanggal ${form.tanggal} pukul ${form.waktu} WIB`)}`}
            target="_blank"
            rel="noopener noreferrer"
            data-testid="whatsapp-confirm"
            className="inline-block mt-6 bg-green-500 hover:bg-green-600 text-white font-rajdhani font-bold tracking-widest uppercase px-6 py-2.5 rounded-md transition-all duration-300 text-sm"
          >
            {lang === 'id' ? 'Konfirmasi via WhatsApp' : 'Confirm via WhatsApp'}
          </a>
        </motion.div>
      </div>
    );
  }

  const inputClass = "w-full bg-surface border border-white/10 rounded-md px-4 py-2.5 text-sm text-white font-inter placeholder-gray-500 focus:border-racing focus:outline-none transition-colors";

  return (
    <div data-testid="booking-page" className="pt-24 pb-16 min-h-screen bg-[#0D0D0D]">
      <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
          <p className="text-xs uppercase tracking-[0.2em] text-amber font-inter">Booking</p>
          <h1 className="text-4xl sm:text-5xl font-rajdhani font-bold text-white mt-2">{t.booking.title}</h1>
          <div className="accent-line mt-4 mb-2"></div>
          <p className="text-sm text-gray-400 font-inter mt-4">{t.booking.subtitle}</p>
        </motion.div>

        <motion.form
          onSubmit={handleSubmit}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="glass rounded-xl p-6 mt-8 space-y-5"
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="booking-name" className="block text-xs text-gray-500 font-inter uppercase tracking-wider mb-1.5">{t.booking.name} *</label>
              <input id="booking-name" data-testid="booking-name" type="text" value={form.nama} onChange={e => handleChange('nama', e.target.value)} className={inputClass} />
            </div>
            <div>
              <label htmlFor="booking-phone" className="block text-xs text-gray-500 font-inter uppercase tracking-wider mb-1.5">{t.booking.phone} *</label>
              <input id="booking-phone" data-testid="booking-phone" type="tel" value={form.telepon} onChange={e => handleChange('telepon', e.target.value)} className={inputClass} />
            </div>
          </div>

          <div>
            <label htmlFor="booking-email" className="block text-xs text-gray-500 font-inter uppercase tracking-wider mb-1.5">{t.booking.email}</label>
            <input id="booking-email" data-testid="booking-email" type="email" value={form.email} onChange={e => handleChange('email', e.target.value)} className={inputClass} />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label htmlFor="booking-car-brand" className="block text-xs text-gray-500 font-inter uppercase tracking-wider mb-1.5">{t.booking.carBrand} *</label>
              <Select onValueChange={v => handleChange('merek_mobil', v)}>
                <SelectTrigger id="booking-car-brand" data-testid="booking-car-brand" className="bg-[#1A1A1A] border-white/10 text-white h-10">
                  <SelectValue placeholder={t.booking.carBrand} />
                </SelectTrigger>
                <SelectContent className="bg-[#1A1A1A] border-white/10 z-[100]">
                  {carBrands.map(brand => (
                    <SelectItem key={brand} value={brand} className="text-gray-200 focus:bg-white/10 focus:text-white">{brand}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <label htmlFor="booking-car-type" className="block text-xs text-gray-500 font-inter uppercase tracking-wider mb-1.5">{t.booking.carType}</label>
              <input id="booking-car-type" data-testid="booking-car-type" type="text" value={form.tipe_mobil} onChange={e => handleChange('tipe_mobil', e.target.value)} className={inputClass} />
            </div>
            <div>
              <label htmlFor="booking-plate" className="block text-xs text-gray-500 font-inter uppercase tracking-wider mb-1.5">{t.booking.plate}</label>
              <input id="booking-plate" data-testid="booking-plate" type="text" value={form.plat_nomor} onChange={e => handleChange('plat_nomor', e.target.value)} className={inputClass} />
            </div>
          </div>

          <div>
            <label htmlFor="booking-service" className="block text-xs text-gray-500 font-inter uppercase tracking-wider mb-1.5">{t.booking.service} *</label>
            <Select value={form.layanan} onValueChange={v => handleChange('layanan', v)}>
              <SelectTrigger id="booking-service" data-testid="booking-service" className="bg-[#1A1A1A] border-white/10 text-white h-10">
                <SelectValue placeholder={t.booking.service} />
              </SelectTrigger>
              <SelectContent className="bg-[#1A1A1A] border-white/10 z-[100]">
                {serviceOptions.map((s, i) => (
                  <SelectItem key={s} value={String(i)} className="text-gray-200 focus:bg-white/10 focus:text-white">{s}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="booking-date" className="block text-xs text-gray-500 font-inter uppercase tracking-wider mb-1.5">{t.booking.date} *</label>
              <Popover>
                <PopoverTrigger asChild>
                  <button
                    id="booking-date" data-testid="booking-date"
                    type="button"
                    className={`w-full flex items-center gap-2 bg-surface border border-white/10 rounded-md px-4 py-2.5 text-sm font-inter text-left transition-colors focus:border-racing ${date ? 'text-white' : 'text-gray-500'}`}
                  >
                    <CalendarBlank size={16} />
                    {date ? format(date, 'dd MMMM yyyy', { locale: lang === 'id' ? idLocale : undefined }) : t.booking.date}
                  </button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0 bg-[#1A1A1A] border-white/10 z-[100]" align="start">
                  <Calendar
                    mode="single"
                    selected={date}
                    onSelect={handleDateSelect}
                    disabled={disableDays}
                    className="bg-[#1A1A1A] text-white rounded-md"
                  />
                </PopoverContent>
              </Popover>
            </div>
            <div>
              <label htmlFor="booking-time" className="block text-xs text-gray-500 font-inter uppercase tracking-wider mb-1.5">{t.booking.time}</label>
              <Select defaultValue="08:00" onValueChange={v => handleChange('waktu', v)}>
                <SelectTrigger id="booking-time" data-testid="booking-time" className="bg-[#1A1A1A] border-white/10 text-white h-10">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="bg-[#1A1A1A] border-white/10 z-[100]">
                  {timeSlots.map(ts => (
                    <SelectItem key={ts} value={ts} className="text-gray-200 focus:bg-white/10 focus:text-white">{ts} WIB</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div>
            <label htmlFor="booking-notes" className="block text-xs text-gray-500 font-inter uppercase tracking-wider mb-1.5">{t.booking.notes}</label>
            <textarea
              id="booking-notes" data-testid="booking-notes"
              value={form.catatan}
              onChange={e => handleChange('catatan', e.target.value)}
              rows={3}
              className={inputClass + ' resize-none'}
            />
          </div>

          <button
            data-testid="booking-submit-btn"
            type="submit"
            disabled={loading}
            className="w-full bg-racing hover:bg-[#D62828] text-white font-rajdhani font-bold tracking-widest uppercase px-6 py-3 rounded-md transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_8px_20px_rgba(230,57,70,0.3)] text-sm disabled:opacity-50"
          >
            {loading ? '...' : t.booking.submit}
          </button>
        </motion.form>
      </div>
    </div>
  );
}
