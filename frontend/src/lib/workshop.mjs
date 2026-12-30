const postalAddress = {
  '@type': 'PostalAddress',
  streetAddress: 'Jl. Peta No.240, Suka Asih, Bojongloa Kaler',
  addressLocality: 'Kota Bandung',
  postalCode: '40233',
  addressCountry: 'ID',
};

export const workshop = {
  name: 'BENGKEL MOBIL TOMSPEED LEVIN MOTOR SPORT',
  postalAddress,
  address: `${postalAddress.streetAddress}, ${postalAddress.addressLocality} ${postalAddress.postalCode}`,
  maps: 'https://maps.app.goo.gl/TiF2rv5gVB1UrzXf6',
  phone: '+62 22 6046910',
  telephone: '+62226046910',
  latitude: -6.9292954,
  longitude: 107.5876117,
};

export const carBrands = [
  'Toyota', 'Mitsubishi', 'Honda', 'Mazda', 'Suzuki', 'Daewoo', 'Kia', 'Nissan', 'Lexus', 'Hyundai',
];
