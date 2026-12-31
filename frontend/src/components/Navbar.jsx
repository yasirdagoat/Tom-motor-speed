import Icon from './Icon';
import { pages, site } from '../lib/metadata.mjs';
import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useLanguage } from '../context/LanguageContext';

export function PageLinks({prefix, onNavigate}) {
  const {t} = useLanguage();
  const location = useLocation();
  const links = [
    { to: '/', label: t.nav.home },
    { to: '/layanan', label: t.nav.services },
    { to: '/booking', label: t.nav.booking },
    { to: '/kontak', label: t.nav.contact },
    { to: '/tentang', label: t.nav.about },
  ];

  const isActive = (path) => location.pathname === path;

  return links.map(({to,label})=>(
    <Link key={to} to={to} onClick={onNavigate} className="page-button"
      aria-current={isActive(to)?'page':undefined}
      data-testid={(prefix?prefix+'-':'')+'nav-'+(to.slice(1)||'home')}>
      <Icon name={to}/> {label}
    </Link>
  ));
}

export default function Navbar() {
  const { lang, toggleLang } = useLanguage();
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

  return (
    <nav data-testid="navbar" className="fixed top-0 left-0 right-0 z-50 bg-[#0D0D0D]/80 backdrop-blur-xl border-b border-white/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link to="/" data-testid="logo-link" className="flex items-center gap-2">
            <span className="wordmark"><i />Tom<span>Speed</span></span>
          </Link>

          {/* Desktop Links */}
          <div className="hidden lg:flex items-center gap-2">
            <PageLinks />
          </div>

          {/* Right Actions */}
          <div className="flex items-center gap-2">
            <button
              data-testid="lang-toggle"
              onClick={toggleLang}
              className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-inter font-medium text-gray-300 hover:text-white border border-white/10 rounded-md hover:border-white/20 transition-all duration-200"
            >
              <Icon name="globe" />
              {lang === 'id' ? 'EN' : 'ID'}
            </button>

            <button
              data-testid="mobile-menu-toggle" aria-label={lang==='id'?'Menu navigasi':'Navigation menu'} aria-controls="mobile-links" aria-expanded={open}
              onClick={() => setOpen(!open)}
              className="lg:hidden p-2 text-gray-400 hover:text-white"
            >
              <Icon name={open ? "close" : "menu"} />
            </button>
          </div>
        </div>
      </div>

      <div id="mobile-links" className={'mobile-links lg:hidden'+(open?' expanded':'')}>
        <PageLinks prefix="mobile" onNavigate={()=>setOpen(false)}/>
      </div>
    </nav>
  );
}
