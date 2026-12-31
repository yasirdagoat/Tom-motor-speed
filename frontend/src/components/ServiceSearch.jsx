import React, {useRef, useState} from 'react';
import {useLanguage} from '../context/LanguageContext';
import {getFaq, searchWorkshop} from '../lib/search.mjs';
import {useSelection} from './ServicePicker';

export default function ServiceSearch() {
  const {lang,t} = useLanguage();
  const {services} = useSelection();
  const [query,setQuery] = useState('');
  const input = useRef(null);
  const id = lang === 'id';
  const results = searchWorkshop(query,services,getFaq(lang,t));
  function clear() {
    setQuery('');
    input.current.focus();
  }
  function show({kind,id}) {
    const target = document.getElementById(kind+'-'+id);
    if (kind==='faq') target.open = true;
    setQuery('');
    requestAnimationFrame(()=>{
      target.querySelector('summary,button').focus({preventScroll:true});
      target.scrollIntoView({block:'center'});
    });
  }
  return <div className="service-search" role="search" onKeyDown={e=>{if(e.key==='Escape') clear();}}>
    <div>
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><circle cx="10" cy="10" r="7"/><path d="M15 15l6 6"/></svg>
      <input ref={input} value={query} onChange={e=>setQuery(e.target.value)} maxLength={100}
        aria-label={id?'Cari jasa dan FAQ':'Search services and FAQ'}
        placeholder={id?'Cari jasa, FAQ, atau “mesin brebet”':'Search services, FAQ or “check engine”'}/>
      {query && <button type="button" onClick={clear} aria-label={id?'Hapus pencarian':'Clear search'}>×</button>}
    </div>
    <span role="status" className="sr-only">{query.trim() && results.length+(id?' hasil':' results')}</span>
    {query.trim() && <ul>{results.length ? results.map(r=><li key={r.id}>
      <button type="button" onClick={()=>show(r)}><small>{r.kind==='faq'?'FAQ':id?'Jasa':'Service'}</small>{r.label}</button>
    </li>) : <li>{id?'Tidak ada hasil. ':'No matches. '}<a href="https://wa.me/6282126376545" target="_blank" rel="noreferrer">{id?'Tanya via WhatsApp':'Ask via WhatsApp'} ↗</a></li>}</ul>}
  </div>;
}
