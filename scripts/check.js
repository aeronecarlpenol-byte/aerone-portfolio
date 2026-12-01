'use strict';
const fs = require('node:fs');
const path = require('node:path');
const { execFileSync } = require('node:child_process');
for (const folder of ['api', 'js', 'scripts']) {
  for (const file of fs.readdirSync(folder).filter(file => file.endsWith('.js'))) {
    execFileSync(process.execPath, ['--check', path.join(folder, file)], { stdio: 'inherit' });
  }
}
const pages = ['index.html', 'research/index.html', ...fs.readdirSync('pages').filter(file => file.endsWith('.html')).map(file => 'pages/' + file)];
for (const page of pages) {
  const html = fs.readFileSync(page, 'utf8');
  for (const [, reference] of html.matchAll(/(?:src|href|data-lightbox-src)="([^"?#]+)"/g)) {
    if (/^(?:[a-z]+:|\/\/)/i.test(reference)) continue;
    const file = reference.startsWith('/') ? reference.slice(1) : path.join(path.dirname(page), reference);
    const target = file === 'research' ? 'research/index.html' : file;
    if (!fs.existsSync(target)) throw new Error('Missing asset or link in ' + page + ': ' + reference);
  }
}
// Only public portfolio assets belong in the static deployment output.
fs.mkdirSync('dist', { recursive: true });
const verificationFiles = fs.readdirSync('.').filter(file => /^google[a-z0-9]+\.html$/i.test(file));
for (const entry of ['index.html', 'robots.txt', 'sitemap.xml', ...verificationFiles, 'research', 'css', 'js', 'assets', 'pages']) {
  fs.cpSync(entry, path.join('dist', entry), { recursive: true });
}
console.log('Syntax and asset checks passed. Static portfolio built in dist/.');
