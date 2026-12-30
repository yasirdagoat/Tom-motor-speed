import React from 'react';
import { prerender } from 'react-dom/static';
import App from './App';

export async function render(path) {
  const { prelude } = await prerender(<App path={path} />);
  const html = await new Response(prelude).text();
  if (html.match(/<h1\b/g)?.length !== 1) throw new Error('Expected one H1 on ' + path);
  return html;
}
