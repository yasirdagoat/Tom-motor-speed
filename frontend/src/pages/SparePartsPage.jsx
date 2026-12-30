import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useLanguage } from '../context/LanguageContext';
import { useCart } from '../context/CartContext';
import { MagnifyingGlass, Heart, Plus, ShoppingCart } from '@phosphor-icons/react';
import { formatIDR, API_URL } from '../lib/utils-app';
import PartIcon, { categoryName } from '../components/PartIcon';
import { toast } from 'sonner';

function readFavorites() {
  try {
    const saved = JSON.parse(localStorage.getItem('tomspeed_favorites'));
    return Array.isArray(saved) ? saved.filter(id => typeof id === 'string') : [];
  } catch { return []; }
}

export default function SparePartsPage() {
  const { t, lang } = useLanguage();
  const { addItem, items, itemCount } = useCart();
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [activeCategory, setActiveCategory] = useState('all');
  const [search, setSearch] = useState('');
  const [sort, setSort] = useState('');
  const [favorites, setFavorites] = useState(readFavorites);
  const [onlyFavorites, setOnlyFavorites] = useState(false);
  const [status, setStatus] = useState('loading');
  const [retry, setRetry] = useState(0);
  const en = lang === 'en';

  useEffect(() => {
    const controller = new AbortController();
    fetch(`${API_URL}/categories`, { signal: controller.signal })
      .then(res => res.ok ? res.json() : [])
      .then(data => {
        if (Array.isArray(data)) setCategories(data.filter(c => typeof c === 'string'));
      })
      .catch(() => setCategories([]));
    return () => controller.abort();
  }, [retry]);

  useEffect(() => {
    const controller = new AbortController();
    setStatus('loading');
    const timer = setTimeout(async () => {
      try {
        const params = new URLSearchParams();
        if (activeCategory !== 'all') params.set('kategori', activeCategory);
        if (search.trim()) params.set('search', search.trim());
        const res = await fetch(`${API_URL}/products?${params}`, { signal: controller.signal });
        if (!res.ok) throw new Error();
        const data = await res.json();
        if (!Array.isArray(data)) throw new Error();
        if (controller.signal.aborted) return;
        setProducts(data);
        setStatus('ready');
      } catch {
        if (!controller.signal.aborted) setStatus('error');
      }
    }, search ? 250 : 0);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [activeCategory, search, retry]);

  const toggleFavorite = id => {
    const next = favorites.includes(id) ? favorites.filter(f => f !== id) : [...favorites, id];
    setFavorites(next);
    try {
      localStorage.setItem('tomspeed_favorites', JSON.stringify(next));
    } catch {
      toast.error(en ? 'Favorites only available until you leave this page.' : 'Favorit hanya tersedia selama halaman ini terbuka.');
    }
  };

  const visible = products.filter(p => !onlyFavorites || favorites.includes(p.id));
  if (sort === 'price-asc') visible.sort((a, b) => a.harga - b.harga);
  if (sort === 'price-desc') visible.sort((a, b) => b.harga - a.harga);
  if (sort === 'name') visible.sort((a, b) => a.nama.localeCompare(b.nama, lang));

  return (
    <div data-testid="spare-parts-page" className="pt-24 pb-16 min-h-screen bg-[#0D0D0D] text-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-wrap gap-3 items-center justify-between">
          <h1 className="text-4xl sm:text-5xl font-rajdhani font-bold">{t.spareParts.title}</h1>
          <p className="max-w-xl mt-3 text-gray-300">{lang === 'id'
            ? 'Cari komponen berdasarkan nama atau kategori. Cocokkan tipe mesin dan tahun mobil dengan bengkel sebelum memesan.'
            : 'Search by part name or category. Confirm your engine model and vehicle year with the workshop before ordering.'}</p>
          <Link to="/cart" className="inline-flex items-center gap-2 py-3 text-sm text-amber hover:underline">
            <ShoppingCart size={20} />{t.cart.title} ({itemCount})
          </Link>
        </div>
        <div className="accent-line mt-4 mb-6" />

        {/* Search & Filter */}
        <div className="flex flex-wrap gap-3 mb-4 text-sm">
          <div className="relative flex-1 min-w-[min(100%,16rem)]">
            <MagnifyingGlass size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              data-testid="search-input"
              type="search"
              maxLength={100}
              aria-label={t.spareParts.search}
              placeholder={t.spareParts.search}
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="w-full h-12 bg-white/5 border border-white/15 rounded-lg pl-10 pr-4 placeholder-gray-400"
            />
          </div>
          <select
            data-testid="sort-products"
            aria-label={en ? 'Sort products' : 'Urutkan produk'}
            value={sort}
            onChange={e => setSort(e.target.value)}
            className="h-12 px-3 rounded-lg border border-white/15 bg-[#191919]"
          >
            <option value="">{en ? 'Sort by' : 'Urutkan'}</option>
            <option value="price-asc">{en ? 'Lowest price' : 'Harga terendah'}</option>
            <option value="price-desc">{en ? 'Highest price' : 'Harga tertinggi'}</option>
            <option value="name">{en ? 'Name A–Z' : 'Nama A–Z'}</option>
          </select>
          <button
            data-testid="filter-favorites"
            aria-pressed={onlyFavorites}
            onClick={() => setOnlyFavorites(!onlyFavorites)}
            className="inline-flex items-center gap-2 h-12 px-3 border border-white/15 rounded-lg aria-pressed:bg-white/10 aria-pressed:text-amber"
          >
            <Heart size={18} weight={onlyFavorites ? 'fill' : 'regular'} />
            {en ? 'Favorites' : 'Favorit'} ({favorites.length})
          </button>
        </div>
        <div className="flex gap-2 flex-wrap mb-8">
          {['all', ...categories].map(cat => (
            <button
              key={cat}
              data-testid={`filter-${cat}`}
              aria-pressed={activeCategory === cat}
              onClick={() => setActiveCategory(cat)}
              className="px-4 min-h-11 text-sm rounded-lg text-gray-300 hover:text-white border border-white/10 aria-pressed:bg-white aria-pressed:text-black"
            >
              {cat === 'all' ? t.spareParts.all : categoryName(cat, lang)}
            </button>
          ))}
        </div>

        {/* Products Grid */}
        {status === 'loading' ? (
          <p role="status" className="py-8 text-gray-300">{en ? 'Loading parts…' : 'Memuat suku cadang…'}</p>
        ) : status === 'error' ? (
          <div role="alert" className="py-8">
            <p>{en ? 'Could not load the catalog.' : 'Katalog gagal dimuat.'}</p>
            <button className="py-3 text-amber underline" data-testid="retry-products" onClick={() => setRetry(n => n + 1)}>
              {en ? 'Try again' : 'Coba lagi'}
            </button>
          </div>
        ) : !visible.length ? (
          <p role="status" className="py-8 text-gray-300">
            {onlyFavorites && !favorites.length
              ? (en ? 'Tap a heart to save a part.' : 'Ketuk ikon hati untuk menyimpan suku cadang.')
              : (en ? 'No matching parts.' : 'Tidak ada suku cadang yang cocok.')}
          </p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {visible.map(product => {
              const saved = favorites.includes(product.id);
              const quantity = items.find(i => i.id === product.id)?.quantity ?? 0;
              const atLimit = quantity >= product.stok;
              return (
                <article key={product.id} className="glass rounded-xl p-5 flex flex-col">
                  <div className="flex gap-3 items-center">
                    <PartIcon category={product.kategori} />
                    <span className="text-xs uppercase tracking-wider text-amber">{categoryName(product.kategori, lang)}</span>
                    <button
                      data-testid={`favorite-${product.id}`}
                      aria-pressed={saved}
                      aria-label={`${en ? 'Favorite' : 'Favorit'} ${product.nama}`}
                      onClick={() => toggleFavorite(product.id)}
                      className="ml-auto p-3 text-gray-300 hover:text-white aria-pressed:text-amber"
                    >
                      <Heart size={22} weight={saved ? 'fill' : 'regular'} />
                    </button>
                  </div>
                  <h2 className="font-bold text-lg mt-5 leading-tight">{product.nama}</h2>
                  <p className="text-sm text-gray-400 mt-2 mb-5">{product.deskripsi}</p>
                  <div className="flex flex-wrap gap-2 items-center justify-between mt-auto">
                    <span className="font-bold text-lg">{formatIDR(product.harga)}</span>
                    <span className="text-xs text-gray-300">{t.spareParts.stock}: {product.stok}</span>
                  </div>
                  <button
                    data-testid={`add-to-cart-${product.id}`}
                    onClick={() => {
                      addItem(product);
                      toast.success(`${product.nama} ${en ? 'added to cart' : 'ditambahkan ke keranjang'}`);
                    }}
                    disabled={atLimit}
                    className="w-full mt-4 flex items-center justify-center gap-2 px-3 min-h-11 rounded-md text-sm font-bold bg-racing hover:bg-[#D62828] disabled:bg-white/10 disabled:text-gray-300"
                  >
                    {!atLimit ? <><Plus size={16} />{t.spareParts.addToCart}</> :
                      product.stok <= 0 ? t.spareParts.outOfStock : (en ? 'Stock limit reached' : 'Batas stok tercapai')}
                  </button>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
