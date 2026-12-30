import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { site, pages } from './src/lib/metadata.mjs';
import { workshop } from './src/lib/workshop.mjs';

import { render } from './.ssg/prerender.mjs';

const template = await readFile('build/index.html', 'utf8');
const schema = {
  '@context': 'https://schema.org',
  '@type': 'AutoRepair',
  '@id': site + '/#bengkel',
  url: site + '/',
  name: workshop.name,
  address: workshop.postalAddress,
  telephone: workshop.phone,
  geo: { '@type': 'GeoCoordinates', latitude: workshop.latitude, longitude: workshop.longitude },
  openingHours: ['Mo-Fr 08:00-17:00', 'Sa 08:00-15:00'],
  hasMap: workshop.maps,
  image: site + '/workshop/13.webp',
};

for (const [path, [title, description, robots = 'index,follow']] of Object.entries(pages)) {
  const url = site + path;
  const tags = [
    '<title>' + title + '</title>',
    '<meta name="description" content="' + description + '">',
    '<meta name="robots" content="' + robots + '">',
    '<link rel="canonical" href="' + url + '">',
    '<meta property="og:title" content="' + title + '">',
    '<meta property="og:description" content="' + description + '">',
    '<meta property="og:url" content="' + url + '">',
    '<meta property="og:image" content="' + schema.image + '">',
    '<meta property="og:image:alt" content="Papan bengkel TomSpeed di Jalan Peta, Bandung">',
    '<meta property="og:type" content="website">',
    '<meta property="og:locale" content="id_ID">',
    '<meta property="og:site_name" content="' + workshop.name + '">',
    '<script type="application/ld+json">' + JSON.stringify(schema) + '</script>',
  ];
  if (path === '/') tags.push('<meta name="google-site-verification" content="GMTT2XiGsRoUxiEFmBPc4H6qeU7WiAvBf_H1RAkv8lI" />');
  const content = robots.startsWith('noindex') ? '' : await render(path);
  const html = template.replace('<div id="root"></div>', () => '<div id="root">' + content + '</div>').replace(/<title>.*?<\/title>/, tags.join('\n    '));
  const file = 'build' + (path === '/' ? '/index' : path) + '.html';
  await mkdir(file.slice(0, file.lastIndexOf('/')), { recursive: true });
  await writeFile(file, html);
}

for (const route of ['spare-parts', 'cart', 'checkout', 'checkout/success']) {
  const file = 'build/' + route + '.html';
  await mkdir(file.slice(0, file.lastIndexOf('/')), { recursive: true });
  await writeFile(file, '<!doctype html><html lang="id"><head><meta charset="utf-8"><link rel="icon" href="/favicon.svg"><meta http-equiv="refresh" content="0;url=/layanan"><link rel="canonical" href="' + site + '/layanan"><title>Layanan TomSpeed</title></head><body><a href="/layanan">Layanan TomSpeed</a></body></html>');
}
