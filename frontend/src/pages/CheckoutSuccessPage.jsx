import React, { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useLanguage } from '../context/LanguageContext';
import { useCart } from '../context/CartContext';
import { CheckCircle, SpinnerGap, Warning } from '@phosphor-icons/react';
import { API_URL } from '../lib/utils-app';

export default function CheckoutSuccessPage() {
  const { t, lang } = useLanguage();
  const { confirmPayment } = useCart();
  const [searchParams] = useSearchParams();
  const sessionId = searchParams.get('session_id');
  const [status, setStatus] = useState('checking');
  const [retry, setRetry] = useState(0);
  const en = lang === 'en';

  useEffect(() => {
    if (!/^cs_[A-Za-z0-9_]+$/.test(sessionId)) {
      setStatus('invalid');
      return;
    }
    const controller = new AbortController();
    let timer;
    let attempts = 0;
    async function poll() {
      try {
        const res = await fetch(`${API_URL}/checkout/status/${sessionId}`, {
          signal: controller.signal,
          cache: 'no-store',
        });
        if (!res.ok) throw new Error();
        const data = await res.json();
        if (controller.signal.aborted) return;
        if (data.payment_status === 'paid') {
          confirmPayment(sessionId);
          setStatus('success');
        } else if (data.status === 'expired') {
          setStatus('expired');
        } else if (++attempts >= 5) {
          setStatus('timeout');
        } else {
          timer = setTimeout(poll, 2000);
          return;
        }
      } catch {
        if (!controller.signal.aborted) setStatus('error');
      }
      clearTimeout(deadline);
    }
    setStatus('checking');
    const deadline = setTimeout(() => {
      controller.abort();
      clearTimeout(timer);
      setStatus('timeout');
    }, 30000);
    poll();
    return () => {
      controller.abort();
      clearTimeout(timer);
      clearTimeout(deadline);
    };
  }, [sessionId, retry, confirmPayment]);

  const messages = {
    checking: t.checkoutSuccess.checking,
    success: t.checkoutSuccess.title,
    expired: en ? 'Payment session expired' : 'Sesi pembayaran kedaluwarsa',
    timeout: en ? 'Payment not confirmed yet' : 'Pembayaran belum terkonfirmasi',
    error: en ? 'Unable to verify payment' : 'Status pembayaran belum dapat diperiksa',
    invalid: en ? 'Invalid payment link' : 'Tautan pembayaran tidak valid',
  };
  const canRetry = status === 'error' || status === 'timeout';

  return (
    <div data-testid="checkout-success-page" className="pt-24 pb-16 min-h-screen bg-[#0D0D0D] flex items-center justify-center">
      <div className="glass rounded-xl p-8 text-center max-w-md mx-4">
        {status === 'checking' ? (
          <SpinnerGap size={48} className="text-amber mx-auto mb-4 motion-safe:animate-spin" />
        ) : status === 'success' ? (
          <CheckCircle size={48} weight="fill" className="text-green-500 mx-auto mb-4" />
        ) : (
          <Warning size={48} className="text-amber mx-auto mb-4" />
        )}
        <h1 role="status" className="font-rajdhani font-bold text-white text-2xl">{messages[status]}</h1>
        {status === 'success' && <p className="text-gray-300 mt-2">{t.checkoutSuccess.desc}</p>}
        {canRetry && (
          <>
            <p className="text-gray-300 mt-2">{en ? 'Check the status before paying again.' : 'Periksa status sebelum membayar ulang.'}</p>
            <button data-testid="retry-payment" className="block mx-auto text-amber underline p-3" onClick={() => setRetry(n => n + 1)}>
              {en ? 'Check again' : 'Periksa lagi'}
            </button>
          </>
        )}
        <Link to="/spare-parts" data-testid="back-to-shop" className="inline-block mt-6 bg-racing hover:bg-[#D62828] text-white font-bold px-6 py-3 rounded-md">
          {t.checkoutSuccess.back}
        </Link>
      </div>
    </div>
  );
}
