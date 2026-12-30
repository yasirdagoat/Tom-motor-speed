import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useLanguage } from '../context/LanguageContext';
import { useCart } from '../context/CartContext';
import { Trash, Minus, Plus, ShoppingCart, ArrowLeft } from '@phosphor-icons/react';
import { formatIDR, API_URL } from '../lib/utils-app';
import PartIcon from '../components/PartIcon';

export default function CartPage() {
  const { t, lang } = useLanguage();
  const { items, removeItem, updateQuantity, total } = useCart();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const en = lang === 'en';
  const stepStyle = 'w-10 h-10 bg-white/5 border border-white/10 rounded grid place-items-center text-white hover:border-white/40 disabled:opacity-40';

  const handleCheckout = async () => {
    if (busy || !items.length) return;
    setBusy(true);
    setError('');
    try {
      const res = await fetch(`${API_URL}/checkout`, {
        method: 'POST',
        signal: AbortSignal.timeout(15000),
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          product_ids: items.map(i => i.id),
          quantities: items.map(i => i.quantity),
          origin_url: window.location.origin,
        }),
      });
      if (res.status === 503) {
        setError(en ? 'Online payment is unavailable. Your cart is saved.' : 'Pembayaran online belum tersedia. Keranjang Anda tetap tersimpan.');
        return;
      }
      if (res.status === 400 || res.status === 404) {
        setError(en ? 'Check product availability and quantities before trying again.' : 'Periksa ketersediaan dan jumlah barang sebelum mencoba lagi.');
        return;
      }
      if (!res.ok) throw new Error();
      const { url, session_id: sessionId } = await res.json();
      const target = new URL(url);
      if (target.origin !== 'https://checkout.stripe.com' || target.username || target.password ||
          !/^cs_[A-Za-z0-9_]+$/.test(sessionId) || target.pathname !== `/c/pay/${sessionId}`) {
        throw new Error();
      }
      sessionStorage.setItem('tomspeed_checkout', JSON.stringify({ sessionId, items }));
      window.location.assign(target.href);
    } catch {
      setError(en ? 'Could not start payment. Please try again.' : 'Pembayaran gagal dimulai. Silakan coba lagi.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div data-testid="cart-page" className="pt-24 pb-16 min-h-screen bg-[#0D0D0D]">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <Link to="/spare-parts" className="inline-flex items-center gap-2 text-sm text-gray-400 hover:text-white mb-6">
          <ArrowLeft size={14} /> {t.spareParts.title}
        </Link>
        <h1 className="text-4xl font-rajdhani font-bold text-white">{t.cart.title}</h1>
        <div className="accent-line mt-4 mb-8" />
        {!items.length ? (
          <div className="glass rounded-xl p-12 text-center">
            <ShoppingCart size={48} className="text-gray-400 mx-auto mb-4" />
            <p className="text-gray-300">{t.cart.empty}</p>
            <Link to="/spare-parts" data-testid="continue-shopping" className="inline-block mt-4 bg-racing hover:bg-[#D62828] text-white font-bold px-6 py-3 rounded-md">
              {t.spareParts.title}
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            {items.map(item => (
              <div key={item.id} className="glass rounded-xl p-4 flex flex-wrap items-center gap-3 text-white">
                <PartIcon category={item.kategori} />
                <div className="flex-1 min-w-[calc(100%-4rem)] sm:min-w-0">
                  <h2 className="font-bold text-sm break-words">{item.nama}</h2>
                  <p className="text-sm text-amber">{formatIDR(item.harga)} · {t.spareParts.stock} {item.stok}</p>
                </div>
                <div className="flex items-center gap-1">
                  <button
                    data-testid={`qty-minus-${item.id}`}
                    aria-label={`${en ? 'Decrease quantity' : 'Kurangi jumlah'} ${item.nama}`}
                    disabled={busy}
                    onClick={() => updateQuantity(item.id, item.quantity - 1)}
                    className={stepStyle}
                  >
                    <Minus size={16} />
                  </button>
                  <span className="min-w-5 text-center text-sm">{item.quantity}</span>
                  <button
                    data-testid={`qty-plus-${item.id}`}
                    aria-label={`${en ? 'Increase quantity' : 'Tambah jumlah'} ${item.nama}`}
                    disabled={busy || item.quantity >= item.stok}
                    onClick={() => updateQuantity(item.id, item.quantity + 1)}
                    className={stepStyle}
                  >
                    <Plus size={16} />
                  </button>
                </div>
                <p className="font-bold text-sm flex-1 sm:flex-none sm:w-28 text-right">{formatIDR(item.harga * item.quantity)}</p>
                <button
                  data-testid={`remove-${item.id}`}
                  aria-label={`${t.cart.remove} ${item.nama}`}
                  disabled={busy}
                  onClick={() => removeItem(item.id)}
                  className="p-2.5 text-gray-300 hover:text-racing"
                >
                  <Trash size={18} />
                </button>
              </div>
            ))}

            {/* Total & Checkout */}
            <div className="glass rounded-xl p-6 mt-6">
              <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
                <span className="text-gray-300">{t.cart.total}</span>
                <span className="text-2xl font-rajdhani font-bold text-white">{formatIDR(total)}</span>
              </div>
              {error && <p role="alert" data-testid="checkout-error" className="mb-4 text-amber text-sm">{error}</p>}
              <button
                data-testid="checkout-btn"
                onClick={handleCheckout}
                disabled={busy}
                aria-busy={busy}
                className="w-full bg-racing hover:bg-[#D62828] text-white font-bold px-6 py-3 rounded-md disabled:opacity-60"
              >
                {busy ? (en ? 'Processing…' : 'Memproses…') : t.cart.checkout}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
