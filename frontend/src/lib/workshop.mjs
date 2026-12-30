const postalAddress = {
  '@type': 'PostalAddress',
  streetAddress: 'Jl. Peta No.240, Suka Asih, Kec. Bojongloa Kaler',
  addressLocality: 'Kota Bandung',
  addressRegion: 'Jawa Barat',
  postalCode: '40233',
  addressCountry: 'ID',
};

export const workshop = {
  name: 'BENGKEL MOBIL TOMSPEED LEVIN MOTOR SPORT',
  postalAddress,
  address: `${postalAddress.streetAddress}, ${postalAddress.addressLocality}, ${postalAddress.addressRegion} ${postalAddress.postalCode}`,
  maps: 'https://maps.app.goo.gl/XpwjqTgPsKKRaFvCA',
  phone: '(022) 6046910',
  telephone: '+62226046910',
  latitude: -6.9292954,
  longitude: 107.5876117,
};

export const carBrands = [
  'Toyota', 'Mitsubishi', 'Honda', 'Mazda', 'Suzuki', 'Daewoo', 'Kia', 'Nissan', 'Lexus', 'Hyundai',
];
