export function formatIDR(amount) {
  return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(amount);
}

const backend = globalThis.window?.location.hostname === 'tomspeed-web.onrender.com'
  ? 'https://tomspeed-api.onrender.com'
  : import.meta.env.REACT_APP_BACKEND_URL || '';

export const API_URL = `${backend}/api`;
