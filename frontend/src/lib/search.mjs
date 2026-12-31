import {workshop} from './workshop.mjs';

export function getFaq(lang,t) {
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
  return questions.map(([label,answer],i)=>({id:['hours','location','price','confirm'][i],label,answer}));
}

const terms = {
  diagnosis:'mesin brebet brebet mesin check engine lampu indikator menyala misfire engine misfire tersendat',
  tune:'tarikan berat tune up injeksi sluggish acceleration',
  emisi:'uji emisi exhaust emissions',
  ecu:'remap tuning',
  hours:'jam buka jam tutup hours opening times',
  location:'alamat peta maps address',
  price:'harga tarif biaya price',
};
export function searchWorkshop(query,services,faq) {
  const words = query.toLowerCase().trim().split(/\s+/);
  if (!words[0]) return [];
  const results = [];
  for (const {id,name,label,answer} of [...services,...faq]) {
    const text = [name,label,answer,terms[id]].join(' ').toLowerCase();
    if (words.every(w=>text.includes(w))) results.push({id,label:name || label,kind:name?'service':'faq'});
  }
  return results;
}
