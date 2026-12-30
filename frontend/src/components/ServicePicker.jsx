import React, { createContext, useContext, useState } from 'react';
import { Link } from 'react-router-dom';
import { useLanguage } from '../context/LanguageContext';
import { formatIDR } from '../lib/utils-app';
import { workshop } from '../lib/workshop.mjs';
import Icon from './Icon';

const ids = ['tune', 'diagnosis', 'emisi', 'ecu'];
const Selection = createContext(null);

export function SelectionProvider({children}) {
  const [selected, setSelected] = useState([]);
  return <Selection.Provider value={{selected,setSelected}}>{children}</Selection.Provider>;
}

export function useSelection() {
  const {selected,setSelected} = useContext(Selection);
  const {lang,t} = useLanguage();
  const services = ids.map((id,i) => ({...t.services.items[i],id,harga:null}));
  const items = services.filter(s => selected.includes(s.id));
  const total = !items.length || items.some(s => s.harga == null) ? null : items.reduce((sum,s) => sum+s.harga,0);
  const price = n => n == null ? (lang === 'id' ? 'Dikonfirmasi setelah pengecekan' : 'Confirmed after inspection') : formatIDR(n);
  return {selected,setSelected,services,items,total,price};
}

export function ServicePicker({booking=false}) {
  const {lang} = useLanguage();
  const id = lang === 'id';
  const {selected,setSelected,services,price,total} = useSelection();
  const symptoms = id ? ['Tarikan terasa berat','Lampu check engine menyala','Ingin cek emisi'] : ['Sluggish acceleration','Check engine light on','Check emissions'];
  const [suggestion, suggest] = useState(null);
  function choose(key) {
    suggest(key);
    if (!selected.includes(key)) setSelected([...selected,key]);
  }
  return <div className="picker">
    <p className="hint">{id ? 'Pilih keluhan untuk menambahkan jasa yang disarankan' : 'Choose a symptom to add a suggested service'}</p>
    <div className="symptoms">
      {[1,0,2].map(i => <button type="button" key={i} data-testid={'symptom-'+ids[i]} onClick={()=>choose(ids[i])}>{symptoms[i]} ↘</button>)}
    </div>
    {suggestion && selected.includes(suggestion) && <p role="status" className="mt-3">{id ? 'Jasa yang disarankan' : 'Suggested service'} · {services.find(s=>s.id===suggestion).name}</p>}
    <div className="service-grid">
      {services.map(s=>{
        const active = selected.includes(s.id);
        return <article key={s.id} className={active?'chosen':''}>
          <Icon name={s.id}/>
          <h3>{s.name}</h3><p>{s.desc}</p>
          <strong>{price(s.harga)}</strong>
          <button type="button" data-testid={'service-'+s.id} aria-pressed={active}
            onClick={()=>setSelected(active ? selected.filter(k=>k!==s.id) : [...selected,s.id])}>
            {active ? (id?'✓ Terpilih · Hapus':'✓ Selected · Remove') : (id?'+ Pilih Jasa':'+ Select service')}
            <span className="sr-only"> {s.name}</span>
          </button>
        </article>
      })}
    </div>
    {(booking || selected.length>0) && <div className="estimate">
      <div aria-live="polite"><small>{id?'Total estimasi':'Estimated total'} · {selected.length} {id?'jasa':'selected'}</small>
        <b>{selected.length ? price(total) : (id?'Pilih jasa dahulu':'Choose a service')}</b></div>
      {booking ? <a href={selected.length?'#details':'#choose'}>{id?(selected.length?'Isi data':'Pilih jasa'):(selected.length?'Details':'Choose')} ↓</a>
        : <Link data-testid="continue-booking" to="/booking">{id?'Lanjut booking':'Book now'} →</Link>}
    </div>}
  </div>;
}

export function FAQ() {
  const {lang,t}=useLanguage();
  const questions = lang==='id' ? [
    ['Kapan saya bisa datang?',t.contact.hoursDetail+'. Minggu tutup. Tunggu konfirmasi jadwal dari bengkel.'],
    ['Di mana lokasi bengkel?',workshop.address],
    ['Berapa biaya servis?', 'Biaya dikonfirmasi setelah pengecekan. Tidak ada pembayaran di website.'],
    ['Bagaimana cara memastikan jadwal?', 'Setelah mendapat nomor booking, kirim ringkasan lewat WhatsApp dan tunggu balasan bengkel. Nomor antrean mengikuti tanggal servis.']
  ] : [
    ['When can I visit?',t.contact.hoursDetail+'. Closed Sundays. Wait for the workshop to confirm your time.'],
    ['Where is the workshop?',workshop.address],
    ['How much will it cost?', 'Prices are confirmed after inspection. No online payment is required.'],
    ['How do I confirm my time?', 'Send your booking summary via WhatsApp and wait for the workshop to reply. Queue numbers are assigned per service date.']
  ];
  return <section className="faq"><h2>{lang==='id'?'Pertanyaan umum':'Frequently asked questions'}</h2>
    {questions.map(([q,a],i)=><details key={i}><summary>{q}</summary><p>{i===1?<a href={workshop.maps}>{a} ↗</a>:a}</p></details>)}
  </section>;
}
