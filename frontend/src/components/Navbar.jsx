import { pages, site } from '../lib/metadata.mjs';
import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useLanguage } from '../context/LanguageContext';
import { useCart } from '../context/CartContext';
import { ShoppingCart, List, X, Globe } from '@phosphor-icons/react';

export default function Navbar() {
  const { t, lang, toggleLang } = useLanguage();
  const { itemCount } = useCart();
  const [open, setOpen] = useState(false);
  const location = useLocation();

  React.useEffect(() => {
    setOpen(false);
    window.scrollTo(0, 0);
    const path = location.pathname.replace(/\/$/, '') || '/';
    const [title, description, robots = 'index,follow'] = pages[path] || pages['/'];
    document.title = title;
    for (const [key, value] of Object.entries({
      description, robots, 'og:title': title, 'og:description': description, 'og:url': site + path,
    })) {
      const tag = document.querySelector('meta[name="' + key + '"], meta[property="' + key + '"]');
      if (tag) tag.content = value;
    }
    const canonical = document.querySelector('link[rel=canonical]');
    if (canonical) canonical.href = site + path;
  }, [location.pathname]);

  const links = [
    { to: '/', label: t.nav.home },
    { to: '/layanan', label: t.nav.services },
    { to: '/spare-parts', label: t.nav.spareParts },
    { to: '/booking', label: t.nav.booking },
    { to: '/kontak', label: t.nav.contact },
    { to: '/tentang', label: t.nav.about },
  ];

  const isActive = (path) => location.pathname === path;

  return (
    <nav data-testid="navbar" className="fixed top-0 left-0 right-0 z-50 bg-[#0D0D0D]/80 backdrop-blur-xl border-b border-white/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link to="/" data-testid="logo-link" className="flex items-center gap-2">
            <span className="wordmark"><i />Tom<span>Speed</span></span>
          </Link>

          {/* Desktop Links */}
          <div className="hidden lg:flex items-center gap-1">
            {links.map(link => (
              <Link
                key={link.to}
                to={link.to}
                data-testid={`nav-${link.to.replace('/', '') || 'home'}`}
                className={`px-3 py-2 text-sm font-inter transition-colors duration-200 rounded-md ${
                  isActive(link.to) ? 'text-racing bg-white/5' : 'text-gray-400 hover:text-white hover:bg-white/5'
                }`}
              >
                {link.label}
              </Link>
            ))}
          </div>

          {/* Right Actions */}
          <div className="flex items-center gap-2">
            <button
              data-testid="lang-toggle"
              onClick={toggleLang}
              className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-inter font-medium text-gray-300 hover:text-white border border-white/10 rounded-md hover:border-white/20 transition-all duration-200"
            >
              <Globe size={14} />
              {lang === 'id' ? 'EN' : 'ID'}
            </button>

            <Link
              to="/cart"
              data-testid="cart-link" aria-label={t.cart.title}
              className="relative p-2 text-gray-400 hover:text-white transition-colors"
            >
              <ShoppingCart size={20} />
              {itemCount > 0 && (
                <span className="absolute -top-1 -right-1 w-5 h-5 bg-racing rounded-full text-[10px] font-bold flex items-center justify-center text-white">
                  {itemCount}
                </span>
              )}
            </Link>

            <button
              data-testid="mobile-menu-toggle" aria-label="Menu" aria-expanded={open}
              onClick={() => setOpen(!open)}
              className="lg:hidden p-2 text-gray-400 hover:text-white"
            >
              {open ? <X size={20} /> : <List size={20} />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}

        {open && (
          <div data-reveal=""
            className="lg:hidden bg-[#0D0D0D]/95 backdrop-blur-xl border-b border-white/10"
          >
            <div className="px-4 py-4 space-y-1">
              {links.map(link => (
                <Link
                  key={link.to}
                  to={link.to}
                  onClick={() => setOpen(false)}
                  data-testid={`mobile-nav-${link.to.replace('/', '') || 'home'}`}
                  className={`block px-3 py-2 text-sm font-inter rounded-md ${
                    isActive(link.to) ? 'text-racing bg-white/5' : 'text-gray-400 hover:text-white'
                  }`}
                >
                  {link.label}
                </Link>
              ))}
            </div>
          </div>
        )}

    </nav>
  );
}
