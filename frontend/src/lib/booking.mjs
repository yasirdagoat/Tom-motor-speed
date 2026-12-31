const hours = ['08:00','09:00','10:00','11:00','13:00','14:00','15:00','16:00'];
export function jakarta() {
  return new Date().toLocaleString('sv-SE', {timeZone:'Asia/Jakarta'});
}
export function slots(date, now=jakarta()) {
  const day = new Date(date + 'T12:00:00Z').getUTCDay();
  return hours.filter(time => day && (day !== 6 || time < '15:00') && date+' '+time > now);
}

export function bookingLink(phone,summary) {
  if (!/^[1-9][0-9]{7,14}$/.test(phone)) throw new Error('Invalid WhatsApp destination');
  return 'https://wa.me/'+phone+'?text='+encodeURIComponent(summary);
}
