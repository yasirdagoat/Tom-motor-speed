import React from 'react';
import { Link } from 'react-router-dom';
import { useLanguage } from '../context/LanguageContext';
import { useCart } from '../context/CartContext';
import { motion } from 'framer-motion';
import { Trash, Minus, Plus, ShoppingCart, ArrowLeft } from '@phosphor-icons/react';
import { formatIDR, API_URL } from '../lib/utils-app';
import { toast } from 'sonner';

export default function CartPage() {
  const { t } = useLanguage();
  const { items, removeItem, updateQuantity, total, clearCart } = useCart();

  const handleCheckout = async () => {
    if (items.length === 0) return;
    try {
      const res = await fetch(`${API_URL}/checkout`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          product_ids: items.map(i => i.id),
          quantities: items.map(i => i.quantity),
          origin_url: window.location.origin,
        }),
      });
      const data = await res.json();
      if (data.url) {
        clearCart();
        window.location.href = data.url;
      } else {
        toast.error('Checkout failed');
      }
    } catch (err) {
      toast.error('Checkout error');
      console.error(err);
    }
  };

  return (
    <div data-testid="cart-page" className="pt-24 pb-16 min-h-screen bg-[#0D0D0D]">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
          <Link to="/spare-parts" className="inline-flex items-center gap-2 text-sm text-gray-400 hover:text-white font-inter mb-6 transition-colors">
            <ArrowLeft size={14} /> {t.spareParts.title}
          </Link>
          <h1 className="text-4xl font-rajdhani font-bold text-white">{t.cart.title}</h1>
          <div className="accent-line mt-4 mb-8"></div>
        </motion.div>

        {items.length === 0 ? (
          <div className="glass rounded-xl p-12 text-center">
            <ShoppingCart size={48} className="text-gray-600 mx-auto mb-4" />
            <p className="text-gray-400 font-inter">{t.cart.empty}</p>
            <Link
              to="/spare-parts"
              data-testid="continue-shopping"
              className="inline-block mt-4 bg-racing hover:bg-[#D62828] text-white font-rajdhani font-bold tracking-widest uppercase px-6 py-2.5 rounded-md transition-all duration-300 text-sm"
            >
              {t.spareParts.title}
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            {items.map((item, i) => (
              <motion.div
                key={item.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.05 }}
                className="glass rounded-xl p-4 flex items-center gap-4"
              >
                <img
                  src={item.gambar || 'https://images.pexels.com/photos/13972229/pexels-photo-13972229.jpeg?auto=compress&w=100'}
                  alt={item.nama}
                  className="w-16 h-16 rounded-lg object-cover"
                />
                <div className="flex-1 min-w-0">
                  <h3 className="font-rajdhani font-bold text-white text-sm truncate">{item.nama}</h3>
                  <p className="text-racing font-rajdhani font-bold text-sm">{formatIDR(item.harga)}</p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    data-testid={`qty-minus-${item.id}`}
                    onClick={() => updateQuantity(item.id, item.quantity - 1)}
                    className="w-8 h-8 bg-white/5 border border-white/10 rounded flex items-center justify-center text-gray-400 hover:text-white hover:border-white/20 transition-all"
                  >
                    <Minus size={12} />
                  </button>
                  <span className="w-8 text-center text-sm text-white font-inter">{item.quantity}</span>
                  <button
                    data-testid={`qty-plus-${item.id}`}
                    onClick={() => updateQuantity(item.id, item.quantity + 1)}
                    className="w-8 h-8 bg-white/5 border border-white/10 rounded flex items-center justify-center text-gray-400 hover:text-white hover:border-white/20 transition-all"
                  >
                    <Plus size={12} />
                  </button>
                </div>
                <p className="text-white font-rajdhani font-bold text-sm w-24 text-right">{formatIDR(item.harga * item.quantity)}</p>
                <button
                  data-testid={`remove-${item.id}`}
                  onClick={() => removeItem(item.id)}
                  className="p-2 text-gray-500 hover:text-racing transition-colors"
                >
                  <Trash size={16} />
                </button>
              </motion.div>
            ))}

            {/* Total & Checkout */}
            <div className="glass rounded-xl p-6 mt-6">
              <div className="flex items-center justify-between mb-4">
                <span className="text-gray-400 font-inter">{t.cart.total}</span>
                <span className="text-2xl font-rajdhani font-bold text-white">{formatIDR(total)}</span>
              </div>
              <button
                data-testid="checkout-btn"
                onClick={handleCheckout}
                className="w-full bg-racing hover:bg-[#D62828] text-white font-rajdhani font-bold tracking-widest uppercase px-6 py-3 rounded-md transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_8px_20px_rgba(230,57,70,0.3)] text-sm"
              >
                {t.cart.checkout}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
