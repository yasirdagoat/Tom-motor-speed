import React, { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useLanguage } from '../context/LanguageContext';
import { motion } from 'framer-motion';
import { CheckCircle, SpinnerGap, Warning } from '@phosphor-icons/react';
import { API_URL } from '../lib/utils-app';

export default function CheckoutSuccessPage() {
  const { t } = useLanguage();
  const [searchParams] = useSearchParams();
  const sessionId = searchParams.get('session_id');
  const [status, setStatus] = useState('checking');
  const [attempts, setAttempts] = useState(0);

  useEffect(() => {
    if (!sessionId) { setStatus('error'); return; }
    pollStatus();
  }, [sessionId]);

  const pollStatus = async () => {
    if (attempts >= 5) { setStatus('timeout'); return; }
    try {
      const res = await fetch(`${API_URL}/checkout/status/${sessionId}`);
      const data = await res.json();
      if (data.payment_status === 'paid') {
        setStatus('success');
      } else if (data.status === 'expired') {
        setStatus('expired');
      } else {
        setTimeout(() => {
          setAttempts(prev => prev + 1);
          pollStatus();
        }, 2000);
      }
    } catch {
      setStatus('error');
    }
  };

  return (
    <div data-testid="checkout-success-page" className="pt-24 pb-16 min-h-screen bg-[#0D0D0D] flex items-center justify-center">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="glass rounded-xl p-12 text-center max-w-md mx-4"
      >
        {status === 'checking' && (
          <>
            <SpinnerGap size={48} className="text-amber mx-auto mb-4 animate-spin" />
            <h2 className="font-rajdhani font-bold text-white text-2xl">{t.checkoutSuccess.checking}</h2>
          </>
        )}
        {status === 'success' && (
          <>
            <CheckCircle size={48} weight="fill" className="text-green-500 mx-auto mb-4" />
            <h2 className="font-rajdhani font-bold text-white text-2xl">{t.checkoutSuccess.title}</h2>
            <p className="text-gray-400 font-inter mt-2">{t.checkoutSuccess.desc}</p>
          </>
        )}
        {(status === 'error' || status === 'timeout' || status === 'expired') && (
          <>
            <Warning size={48} className="text-racing mx-auto mb-4" />
            <h2 className="font-rajdhani font-bold text-white text-2xl">
              {status === 'expired' ? 'Payment Expired' : 'Error'}
            </h2>
          </>
        )}
        <Link
          to="/spare-parts"
          data-testid="back-to-shop"
          className="inline-block mt-6 bg-racing hover:bg-[#D62828] text-white font-rajdhani font-bold tracking-widest uppercase px-6 py-2.5 rounded-md transition-all duration-300 text-sm"
        >
          {t.checkoutSuccess.back}
        </Link>
      </motion.div>
    </div>
  );
}
