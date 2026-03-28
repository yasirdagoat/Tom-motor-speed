import React, { useState, useEffect } from 'react';
import { useLanguage } from '../context/LanguageContext';
import { useCart } from '../context/CartContext';
import { motion } from 'framer-motion';
import { MagnifyingGlass, ShoppingCart, Plus } from '@phosphor-icons/react';
import { formatIDR, API_URL } from '../lib/utils-app';
import { toast } from 'sonner';

const fadeUp = {
  hidden: { opacity: 0, y: 20 },
  visible: (i) => ({ opacity: 1, y: 0, transition: { delay: i * 0.06, duration: 0.4 } }),
};

export default function SparePartsPage() {
  const { t } = useLanguage();
  const { addItem } = useCart();
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [activeCategory, setActiveCategory] = useState('all');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadProducts();
    loadCategories();
  }, [activeCategory, search]);

  const loadProducts = async () => {
    try {
      const params = new URLSearchParams();
      if (activeCategory !== 'all') params.append('kategori', activeCategory);
      if (search) params.append('search', search);
      const res = await fetch(`${API_URL}/products?${params}`);
      const data = await res.json();
      setProducts(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const loadCategories = async () => {
    try {
      const res = await fetch(`${API_URL}/categories`);
      const data = await res.json();
      setCategories(data);
    } catch (err) {
      console.error(err);
    }
  };

  const handleAddToCart = (product) => {
    addItem(product);
    toast.success(`${product.nama} ditambahkan ke keranjang`);
  };

  return (
    <div data-testid="spare-parts-page" className="pt-24 pb-16 min-h-screen bg-[#0D0D0D]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
          <p className="text-xs uppercase tracking-[0.2em] text-amber font-inter">Shop</p>
          <h1 className="text-4xl sm:text-5xl font-rajdhani font-bold text-white mt-2">{t.spareParts.title}</h1>
          <div className="accent-line mt-4 mb-6"></div>
        </motion.div>

        {/* Search & Filter */}
        <div className="flex flex-col sm:flex-row gap-4 mb-8">
          <div className="relative flex-1">
            <MagnifyingGlass size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" />
            <input
              data-testid="search-input"
              type="text"
              placeholder={t.spareParts.search}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full bg-surface border border-white/10 rounded-md pl-10 pr-4 py-2.5 text-sm text-white font-inter placeholder-gray-500 focus:border-racing focus:outline-none transition-colors"
            />
          </div>
          <div className="flex gap-2 flex-wrap">
            <button
              data-testid="filter-all"
              onClick={() => setActiveCategory('all')}
              className={`px-4 py-2 text-xs font-rajdhani font-bold uppercase tracking-wider rounded-md transition-all duration-200 ${
                activeCategory === 'all' ? 'bg-racing text-white' : 'bg-white/5 text-gray-400 hover:text-white border border-white/10'
              }`}
            >
              {t.spareParts.all}
            </button>
            {categories.map(cat => (
              <button
                key={cat}
                data-testid={`filter-${cat}`}
                onClick={() => setActiveCategory(cat)}
                className={`px-4 py-2 text-xs font-rajdhani font-bold uppercase tracking-wider rounded-md transition-all duration-200 ${
                  activeCategory === cat ? 'bg-racing text-white' : 'bg-white/5 text-gray-400 hover:text-white border border-white/10'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* Products Grid */}
        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="glass rounded-xl p-4 animate-pulse">
                <div className="w-full h-40 bg-white/5 rounded-lg mb-4"></div>
                <div className="h-4 bg-white/5 rounded w-3/4 mb-2"></div>
                <div className="h-4 bg-white/5 rounded w-1/2"></div>
              </div>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {products.map((product, i) => (
              <motion.div
                key={product.id}
                custom={i}
                initial="hidden"
                animate="visible"
                variants={fadeUp}
                className="glass rounded-xl overflow-hidden group hover:-translate-y-1 transition-all duration-300"
              >
                <div className="w-full h-40 bg-white/5 overflow-hidden">
                  <img
                    src={product.gambar || 'https://images.pexels.com/photos/13972229/pexels-photo-13972229.jpeg?auto=compress&w=400'}
                    alt={product.nama}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                </div>
                <div className="p-4">
                  <span className="text-xs text-amber font-inter uppercase tracking-wider">{product.kategori}</span>
                  <h3 className="font-rajdhani font-bold text-white mt-1 text-base leading-tight">{product.nama}</h3>
                  <p className="text-xs text-gray-500 font-inter mt-1">{product.deskripsi}</p>
                  <div className="flex items-center justify-between mt-3">
                    <span className="font-rajdhani font-bold text-racing text-lg">{formatIDR(product.harga)}</span>
                    <span className="text-xs text-gray-500">{t.spareParts.stock}: {product.stok}</span>
                  </div>
                  <button
                    data-testid={`add-to-cart-${product.id}`}
                    onClick={() => handleAddToCart(product)}
                    disabled={product.stok <= 0}
                    className={`w-full mt-3 flex items-center justify-center gap-2 px-4 py-2 rounded-md text-sm font-rajdhani font-bold uppercase tracking-wider transition-all duration-300 ${
                      product.stok > 0
                        ? 'bg-racing hover:bg-[#D62828] text-white hover:-translate-y-0.5'
                        : 'bg-gray-700 text-gray-500 cursor-not-allowed'
                    }`}
                  >
                    {product.stok > 0 ? (
                      <>
                        <Plus size={14} />
                        {t.spareParts.addToCart}
                      </>
                    ) : (
                      t.spareParts.outOfStock
                    )}
                  </button>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
