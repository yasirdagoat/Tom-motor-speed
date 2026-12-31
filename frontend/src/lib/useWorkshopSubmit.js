import { useRef, useState } from 'react';
import { API_URL } from './utils-app';

export function useWorkshopSubmit(lang) {
  const busy = useRef(false);
  const [status, setStatus] = useState('idle');
  const loading = status === 'sending' || status === 'waiting';
  const id = lang === 'id';
  const messages = {
    sending: id ? 'Mengirim...' : 'Sending...',
    waiting: id ? 'Masih mengirim. Server bisa memerlukan sekitar satu menit. Tunggu di halaman ini.' : 'Still sending. The server may need a minute. Please stay on this page.',
    limited: id ? 'Terlalu banyak permintaan. Coba lagi nanti.' : 'Too many requests. Try again later.',
    invalid: id ? 'Periksa kembali data formulir.' : 'Check your form details.',
    unavailable: id ? 'Pengiriman gagal. Layanan belum tersedia. Coba lagi nanti.' : 'Could not send. Service unavailable. Try again later.',
    conflict: id ? 'Data berbeda dari permintaan sebelumnya. Hubungi bengkel untuk memeriksa booking.' : 'Details differ from the previous request. Ask the workshop to check your booking.',
    uncertain: id ? 'Pengiriman belum terkonfirmasi. Periksa koneksi dan hubungi bengkel sebelum mengirim ulang.' : 'Delivery unconfirmed. Check your connection and contact the workshop before resending.',
  };

  async function submit(endpoint, data) {
    if (busy.current) return false;
    busy.current = true;
    setStatus('sending');
    const controller = new AbortController();
    const slow = setTimeout(() => setStatus('waiting'), 10000);
    const timeout = setTimeout(() => controller.abort(), 100000);
    try {
      const response = await fetch(API_URL + '/' + endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
        signal: controller.signal,
      });
      const result = response.ok ? await response.json() : null;
      if (result?.id && (endpoint !== 'bookings' || (result.nomor && result.antrean && Array.isArray(result.jasa)))) {
        setStatus('sent');
        return result;
      }
      setStatus(response.status === 429 ? 'limited' : response.status === 422 ? 'invalid' : response.status === 409 ? 'conflict' : response.status === 503 && endpoint !== 'bookings' ? 'unavailable' : 'uncertain');
    } catch {
      // A lost response does not prove the server failed to save the submission.
      setStatus('uncertain');
    } finally {
      clearTimeout(slow);
      clearTimeout(timeout);
      busy.current = false;
    }
    return false;
  }

  return { submit, loading, status, message: messages[status] };
}
