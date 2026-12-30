import React from 'react';
import { prerender } from 'react-dom/static';
import { renderToString } from 'react-dom/server';
import App from './App';

export async function render(path) {
  const app = <App path={path} />;
  // Resolve lazy routes first, then emit synchronous HTML without inline Suspense scripts.
  const { prelude } = await prerender(app);
  await prelude.cancel();
  const html = renderToString(app);
  if (html.includes('<script') || html.includes('<!--$!')) throw new Error('Incomplete HTML on ' + path);
  if (html.match(/<h1\b/g)?.length !== 1) throw new Error('Expected one H1 on ' + path);
  return html;
}
