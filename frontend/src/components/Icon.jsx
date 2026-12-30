import React from 'react';

const paths = {
  '/': 'M3 11 12 3l9 8M5 10v11h5v-7h4v7h5V10',
  '/layanan': 'M15 4a5 5 0 0 0-6 6l-6 6a3 3 0 0 0 5 5l6-6a6 6 0 0 0 7-7l-4 4-5-5 3-3Z',
  '/booking': 'M4 5h16v16H4zM8 3v4m8-4v4M4 10h16m-12 5 3 3 5-5',
  '/kontak': 'M3 4h18v13H10l-5 4v-4H3zM7 9h10M7 13h6',
  '/tentang': 'M12 3a9 9 0 1 0 0 18 9 9 0 1 0 0-18ZM12 11v6m0-10v.5',
  globe: 'M12 3a9 9 0 1 0 0 18 9 9 0 1 0 0-18ZM3 12h18M12 3q-8 9 0 18 8-9 0-18Z',
  menu:'M3 6h18M3 12h18M3 18h18', close:'M5 5l14 14M5 19 19 5',
  tune:'M4 8l5-5 9 9-5 5zM7 11l5-5m3 9 3 3m1-3 3 1m-7 3 1 3M3 4l3 2',
  diagnosis:'M4 8h3l2-3h6l2 3h3v10H9l-3-3H4zM1 9v6m21-5v6M10 2h4M7 12h3l1-2 2 5 1-3h3',
  emisi:'M2 4h6v7h3v5H7a5 5 0 0 1-5-5zM2 7h6m6 4h3a3 3 0 1 0-3-3m0 6h8m-8 3h3a2 2 0 1 1-2 2',
  ecu:'M5 5h14v14H5zM9 9h6v6H9zM9 2v3m6-3v3M9 19v3m6-3v3M2 9h3m-3 6h3m14-6h3m-3 6h3',
};

export default function Icon({name}) {
  return <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor"
    strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><path d={paths[name]}/></svg>;
}
