export function formatIDR(amount) {
  return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(amount);
}

export const API_URL = `${process.env.REACT_APP_BACKEND_URL}/api`;
