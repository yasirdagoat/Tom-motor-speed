import React from 'react';
import { BatteryCharging, Disc, Drop, Gear, Headlights, Lightning, MapPin } from '@phosphor-icons/react';

const categories = new Map([
  ['Oli & Filter', [Drop, 'Oil & filters']],
  ['Aki', [BatteryCharging, 'Battery']],
  ['Rem', [Disc, 'Brakes']],
  ['Busi', [Lightning, 'Spark plugs']],
  ['Lampu', [Headlights, 'Lights']],
  ['Aksesoris', [MapPin, 'Accessories']],
]);

export function categoryName(category, lang) {
  return lang === 'en' ? categories.get(category)?.[1] ?? category : category;
}

export default function PartIcon({ category }) {
  const Icon = categories.get(category)?.[0] ?? Gear;
  return (
    <span aria-hidden="true" className="grid place-items-center w-12 h-12 shrink-0 text-amber rounded-xl bg-white/5 border border-white/10">
      <Icon size={28} weight="duotone" />
    </span>
  );
}
