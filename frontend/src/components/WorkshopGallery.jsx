import React, { useEffect, useRef, useState } from 'react';
import { Play, Pause } from '@phosphor-icons/react';
import { useLanguage } from '../context/LanguageContext';

const clips = [
  ['03', 'Pemeriksaan mesin', 'Engine inspection'],
  ['09', 'Ganti oli', 'Oil change'],
  ['05', 'Area servis', 'Service bay'],
  ['04', 'Baterai hybrid', 'Hybrid battery'],
  ['12', 'Perawatan rem', 'Brake service'],
  ['02', 'Filter udara', 'Air filter'],
  ['01', 'Ruang mesin', 'Engine bay'],
  ['06', 'Panel instrumen', 'Instrument panel'],
  ['07', 'Pemeriksaan mobil', 'Vehicle check'],
  ['08', 'Mesin Toyota', 'Toyota engine'],
  ['10', 'Jalan Peta', 'Peta Street'],
  ['11', 'Toyota Corolla Cross', 'Toyota Corolla Cross'],
  ['13', 'Depan bengkel', 'Workshop entrance'],
];

function Clip({ file, label, id, active }) {
  const ref = useRef(null);
  const [nearby, setNearby] = useState(false);
  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      setNearby(true);
      observer.disconnect();
    }, { rootMargin: '250px' });
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);
  const [playing, setPlaying] = useState(false);
  const [error, setError] = useState(false);
  const action = playing ? (id ? 'Jeda' : 'Pause') : (id ? 'Putar' : 'Play');

  async function toggle() {
    const player = ref.current;
    if (!player.paused) return player.pause();
    if (active.current !== player) active.current?.pause();
    active.current = player;
    if (!player.src) player.src = '/workshop/' + file + '.mp4';
    setError(false);
    try {
      await player.play();
    } catch (err) {
      if (err.name !== 'AbortError') setError(true);
    }
  }

  return (
    <figure className="clip">
      <video ref={ref} playsInline muted preload="none" loading="lazy"
        aria-label={label} poster={nearby ? '/workshop/' + file + '.webp' : undefined}
        onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)}
        onEnded={() => setPlaying(false)} />
      <button type="button" data-testid={'play-' + file} aria-label={action + ' · ' + label} onClick={toggle}>
        <span>{playing ? <Pause weight="fill"/> : <Play weight="fill"/>}</span>
      </button>
      <figcaption>{error ? (id ? 'Gagal memutar. Coba lagi.' : 'Playback failed. Retry.') : label}</figcaption>
    </figure>
  );
}

export default function WorkshopGallery() {
  const { lang } = useLanguage();
  const id = lang === 'id';
  const active = useRef(null);
  return (
    <section data-testid="workshop-gallery" className="garage" aria-labelledby="gallery-title">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <p className="pit-kicker"><i/>TomSpeed · Bandung</p>
        <h2 className="font-rajdhani text-white text-4xl sm:text-5xl my-5" id="gallery-title">
          {id ? 'Di balik kap mesin' : 'Under the hood'}
        </h2>
        <p className="text-gray-300 mb-8">{id
          ? 'Dari pemeriksaan mesin hingga perawatan rem. Pilih video untuk melihat pekerjaan mekanik kami.'
          : 'From engine checks to brake service. Pick a video to see our mechanics at work.'}</p>
        <div className="clip-grid">
          {clips.map(([file, title, english]) =>
            <Clip key={file} file={file} id={id} label={id ? title : english} active={active} />)}
        </div>
      </div>
    </section>
  );
}
