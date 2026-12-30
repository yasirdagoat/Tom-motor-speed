import React, { useEffect, useRef, useState } from 'react';
import { useLanguage } from '../context/LanguageContext';
import { useWorkshopSubmit } from '../lib/useWorkshopSubmit';
import { carBrands } from '../lib/workshop.mjs';
import { ServicePicker, useSelection } from '../components/ServicePicker';

const hours = ['08:00','09:00','10:00','11:00','13:00','14:00','15:00','16:00'];
function jakarta() {
  return new Date().toLocaleString('sv-SE', {timeZone:'Asia/Jakarta'});
}
function slots(date) {
  const day = new Date(date + 'T12:00:00Z').getUTCDay();
  const now = jakarta();
  return hours.filter(time => day && (day !== 6 || time < '15:00') && date+' '+time > now);
}

export default function BookingPage() {
  const {lang,t} = useLanguage();
  const id = lang === 'id';
  const {items,selected,setSelected,price,total,services} = useSelection();
  const {submit,loading,message} = useWorkshopSubmit(lang);
  const [draft,setDraft] = useState({nama:'',telepon:'',merek_mobil:'',tipe_mobil:'',tahun:'',plat_nomor:'',keluhan:'',tanggal:'',waktu:''});
  const [review,setReview] = useState(null);
  const [receipt,setReceipt] = useState(null);
  const request = useRef(null);
  const [error,setError] = useState('');
  const [copy,setCopy] = useState('');
  const text = useRef(null);
  const heading = useRef(null);
  const [today,setToday] = useState('');
  useEffect(()=>setToday(jakarta().slice(0,10)),[]);
  useEffect(()=>{ if (review) heading.current?.focus(); },[review,receipt]);

  function check(e) {
    e.preventDefault();
    if (!items.length) {
      document.getElementById('choose').scrollIntoView();
      return setError(id?'Pilih minimal satu jasa.':'Select at least one service.');
    }
    if (!/^\+?[0-9]{8,15}$/.test(draft.telepon.replace(/[ ().-]/g,'')))
      return setError(id?'Masukkan nomor HP dengan 8–15 digit.':'Enter a phone number with 8–15 digits.');
    if (!slots(draft.tanggal).includes(draft.waktu))
      return setError(id?'Pilih jadwal yang masih tersedia.':'Choose an available time.');
    const data = Object.fromEntries(Object.entries(draft).map(([k,v])=>[k,v.trim()]));
    if (Object.values(data).some(v=>!v) || !/^[A-Za-z0-9][A-Za-z0-9 -]{2,15}$/.test(data.plat_nomor))
      return setError(id?'Lengkapi semua data dan periksa plat nomor.':'Complete all fields and check the plate number.');
    const payload = {...data,tahun:Number(data.tahun),plat_nomor:data.plat_nomor.toUpperCase(),jasa:items.map(s=>s.id)};
    const signature = JSON.stringify(payload);
    if (request.current?.signature!==signature) request.current={signature,key:crypto.randomUUID()};
    setError('');
    setReview({...payload,request_id:request.current.key});
  }

  async function confirm() {
    const result = await submit('bookings',review);
    if (result) {
      setReceipt(result);
      setSelected([]);
    }
  }

  if (review) {
    const list = receipt ? receipt.jasa : items;
    const amount = receipt ? receipt.total : total;
    const summary = [
      receipt && 'Booking '+receipt.nomor+' ('+(id?'antrean ke-':'queue #')+receipt.antrean+')',
      (id?'Nama':'Name')+': '+review.nama, (id?'HP':'Phone')+': '+review.telepon,
      (id?'Mobil':'Car')+': '+[review.merek_mobil,review.tipe_mobil,review.tahun].join(' '),
      (id?'Plat':'Plate')+': '+review.plat_nomor,
      (id?'Jadwal':'Schedule')+': '+review.tanggal.split('-').reverse().join('/')+' '+review.waktu+' WIB',
      '', id?'Jasa':'Services',
      ...list.map(s=>'• '+(services.find(x=>x.id===s.id)?.name || s.nama)+' — '+price(s.harga)),
      (id?'Total estimasi':'Estimated total')+': '+price(amount),'',
      (id?'Keluhan':'Issue')+': '+review.keluhan,
    ].filter(s=>s!==null).join('\n');
    const title = receipt ? (id?'Booking tercatat':'Booking received') : (id?'Cek ringkasan':'Review booking');
    return <div className="book-shell review" data-testid={receipt?'booking-success':'booking-review-page'}>
      <h1 ref={heading} tabIndex={-1}>{title}</h1>
      <p>{receipt ? (id?'Kirim ringkasan ke WhatsApp bengkel untuk konfirmasi jadwal.':'Send this summary to the workshop via WhatsApp to confirm your time.')
        : (id?'Periksa data sebelum mengambil nomor antrean. Jadwal menunggu konfirmasi bengkel.':'Check your details before requesting a queue number. The workshop will confirm your time.')}</p>
      <div className="receipt" ref={text}>{summary}</div>
      {receipt ? <>
        <a className="primary" data-testid="whatsapp-confirm" target="_blank" rel="noopener noreferrer" href={'https://wa.me/6282126376545?text='+encodeURIComponent(summary)}>{id?'Kirim ke WhatsApp':'Send via WhatsApp'} ↗</a>
        <button className="secondary" data-testid="copy-message" onClick={async()=>{
          try { await navigator.clipboard.writeText(summary); setCopy(id?'Pesan disalin.':'Message copied.'); }
          catch { window.getSelection()?.selectAllChildren(text.current); setCopy(id?'Pilih Salin pada teks yang disorot.':'Copy the highlighted text.'); }
        }}>{id?'Salin pesan':'Copy message'}</button>
        <p role="status">{copy}</p>
      </> : <>
        {message && <p role={loading?'status':'alert'}>{message}</p>}
        <button className="primary" disabled={loading} data-testid="booking-submit-btn" onClick={confirm}>{loading?(id?'Mengirim...':'Sending...'):(id?'Ambil nomor booking':'Get booking number')}</button>
        <button className="secondary" disabled={loading} onClick={()=>setReview(null)}>{id?'Ubah data':'Edit details'}</button>
      </>}
    </div>;
  }

  function field(key,test) {
    return {required:true,'data-testid':'booking-'+test,value:draft[key],onChange:e=>{
      setError('');
      setDraft({...draft,[key]:e.target.value,...(key==='tanggal'?{waktu:''}:{})});
    }};
  }
  const times=slots(draft.tanggal);
  return <div data-testid="booking-page" className="book-shell">
    <h1>{t.booking.title}</h1>
    <p>{t.booking.subtitle}</p>
    <h2 id="choose">{id?'1. Pilih jasa':'1. Choose services'}</h2>
    {!selected.length && error && <p role="alert">{error}</p>}
    <ServicePicker booking />
    <form id="details" onSubmit={check}>
      <h2>{id?'2. Data mobil dan jadwal':'2. Car details and schedule'}</h2>
      <p>{t.contact.hoursDetail} · {t.contact.closed}</p>
      <div className="fields">
        <label>{t.booking.name}<input {...field('nama','name')} autoComplete="name" maxLength={120}/></label>
        <label>{id?'Nomor HP':'Phone number'}<input {...field('telepon','phone')} type="tel" autoComplete="tel" maxLength={22}/></label>
        <label>{t.booking.carBrand}<select {...field('merek_mobil','car-brand')}><option value="">{id?'Pilih merek':'Select brand'}</option>{carBrands.map(b=><option key={b}>{b}</option>)}</select></label>
        <label>{id?'Model mobil':'Model'}<input {...field('tipe_mobil','car-type')} maxLength={120}/></label>
        <label>{id?'Tahun mobil':'Year'}<input {...field('tahun','year')} inputMode="numeric" type="number" min="1886" max={today.slice(0,4)}/></label>
        <label>{t.booking.plate}<input {...field('plat_nomor','plate')} minLength={3} maxLength={16}/></label>
        <label className="wide">{id?'Keluhan atau kebutuhan servis':'Issue or service request'}<textarea {...field('keluhan','notes')} maxLength={1000} rows={3}/></label>
        <label>{t.booking.date}<input type="date" {...field('tanggal','date')} min={today}/></label>
        <label>{t.booking.time} (WIB)<select {...field('waktu','time')}><option value="">{id?'Pilih jam':'Select time'}</option>{times.map(h=><option key={h}>{h}</option>)}</select></label>
      </div>
      {draft.tanggal&&!times.length && <p role="alert">{id?'Tidak ada jam tersedia. Pilih tanggal lain.':'No available times. Choose another date.'}</p>}
      {error && selected.length>0 && <p role="alert">{error}</p>}
      <button className="primary" type="submit" data-testid="booking-review">{id?'Cek ringkasan':'Review booking'} →</button>
    </form>
  </div>;
}
