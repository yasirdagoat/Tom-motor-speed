import React from 'react';
import { useLanguage } from '../context/LanguageContext';
import BusinessCard from '../components/BusinessCard';
import WorkshopGallery from '../components/WorkshopGallery';

export default function AboutPage() {
  const { t, lang } = useLanguage();

  return (
    <div data-testid="about-page" className="pt-24 pb-16 min-h-screen bg-[#0D0D0D]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div data-reveal="">
          <p className="text-xs uppercase tracking-[0.2em] text-amber font-inter">About</p>
          <h1 className="text-4xl sm:text-5xl font-rajdhani font-bold text-white mt-2">{t.about.title}</h1>
          <div className="accent-line mt-4 mb-2"></div>
        </div>

        <div className="my-10 grid lg:grid-cols-2 items-center gap-10">
          <BusinessCard />
          <div>
            <h2 className="font-rajdhani text-white text-4xl mb-5">TomSpeed Levin Motor Sport</h2>
            <p className="text-gray-300 leading-relaxed">{lang === 'id'
              ? 'Di Jalan Peta, Bandung, tim TomSpeed menangani mesin injeksi. Ceritakan kapan keluhan muncul dan bagaimana kondisi mobil saat itu agar mekanik bisa menelusuri penyebabnya.'
              : 'At our workshop on Jalan Peta in Bandung, we work on fuel injection engines. Tell us when the problem occurs and how your car behaves to help the mechanic trace the cause.'}</p>
            <ul className="mt-6 space-y-3 text-white list-disc pl-5 marker:text-racing">
              <li>Tune Up Engine Injection</li>
              <li>Diagnosa / Engine Check Trouble</li>
              <li>ECU Remaping / No. Limit RPM</li>
              <li>Rubah Data ECU</li>
              <li>Modifikasi Engine / Powor Up</li>
              <li>Drag Race Spec Engine</li>
              <li>Spare Part Racing</li>
            </ul>
          </div>
        </div>
      </div>
      <WorkshopGallery />
    </div>
  );
}
