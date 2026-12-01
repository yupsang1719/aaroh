// The Aaroh mark (the triangle "A" in cyan and orange) and the website files made from it.
// Run with `npm run site` from aaroh-logo/. Writes:
//   source/aaroh-mark.svg             master vector of the mark
//   app-icon/*                        app icons (ivory square, mark centred)
//   ../client/public/brand/*          header icon, favicons, app icons, default share image
//   ../client/public/favicon.ico
//
// The mark was redrawn from the artwork in app-icon/aaroh entertainment copy.png. Every edge is
// one of a few parallel lines at the same slope, so the geometry below is just those lines and
// where they cross.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import opentype from 'opentype.js';
import { Resvg } from '@resvg/resvg-js';
import pngToIco from 'png-to-ico';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const out = (...p) => path.join(ROOT, ...p);
const SITE = out('..', 'client', 'public');

const IVORY = '#F7F1E6';
const TEAL = '#163A37';

// ---------------------------------------------------------------------------------------------
// GEOMETRY (units: pixels of the 1920×1080 source artwork)
// ---------------------------------------------------------------------------------------------

// Slope of every diagonal: horizontal run per unit of drop.
const A = 0.62;
// "/" edges: x = c - A·(y - 380). "\" edges: x = c + A·(y - 380). Named by their x at y = 380.
const up = (c) => ({ c, s: -1 });
const down = (c) => ({ c, s: 1 });
const L1 = up(865); // outer left edge of the big A
const L2 = up(888); // its inner edge
const D1 = up(941); // long cyan diagonal, left edge
const D2 = up(963); // long cyan diagonal, right edge
const O2 = down(999); // outer right edge of the big A (and the top arm)
const O1 = down(976); // its inner edge
const I1 = down(937 - A * 60); // inner orange stroke, left edge (937 at y = 440)
const I2 = down(960 - A * 60); // inner orange stroke, right edge
const K = up(957 - A * 60); // the cut that ends the top arm (957 at y = 320)

const xAt = (l, y) => l.c + l.s * A * (y - 380);
/** Where two diagonals cross. */
function cross(l, m) {
  const y = 380 + (m.c - l.c) / (A * (l.s - m.s));
  return [xAt(l, y), y];
}
const onY = (l, y) => [xAt(l, y), y];

const BASE = 572; // bottom of everything
const BAR = 552; // top of the base bars

const cyan = [
  cross(L1, O2), // apex
  cross(O2, K),
  cross(K, O1),
  cross(O1, L2), // inner apex
  onY(L2, BAR),
  onY(D1, BAR),
  cross(D1, O2), // top of the long diagonal
  cross(O2, D2),
  onY(D2, BASE),
  onY(L1, BASE),
];
const orange = [
  cross(O2, D2),
  onY(O2, BASE),
  onY(I1, BASE),
  cross(I1, D2),
  cross(D2, I2),
  onY(I2, BAR),
  onY(O1, BAR),
  cross(O1, D2),
];
// Small triangle at the foot: apex at y = 492.5, sides at the same slope.
const TRI_TOP = 492.5;
const tri = [
  [932, TRI_TOP],
  [932 + A * (BASE - TRI_TOP), BASE],
  [932 - A * (BASE - TRI_TOP), BASE],
];
const BLUE_TOP = 521;
const blue = [
  [932 + A * (BLUE_TOP - TRI_TOP), BLUE_TOP],
  [932 + A * (BASE - TRI_TOP), BASE],
  [932 + A * (BLUE_TOP - TRI_TOP) - A * (BASE - BLUE_TOP), BASE],
];

const all = [...cyan, ...orange, ...tri];
const X0 = Math.min(...all.map(([x]) => x));
const Y0 = Math.min(...all.map(([, y]) => y));
const W = Math.max(...all.map(([x]) => x)) - X0;
const H = BASE - Y0;

const num = (n) => String(Math.round(n * 100) / 100);
const pts = (poly) => poly.map(([x, y]) => `${num(x - X0)},${num(y - Y0)}`).join(' ');
const at = (x, y) =>
  `x1="${num(x[0] - X0)}" y1="${num(x[1] - Y0)}" x2="${num(y[0] - X0)}" y2="${num(y[1] - Y0)}"`;

/**
 * The mark's shapes and gradients, to place inside an <svg> whose user space is the mark's own
 * (0 0 W H). `id` keeps gradient ids unique when several copies share a page.
 */
function markBody(id = 'aaroh') {
  const g = (name) => `${id}-${name}`;
  const grad = (name, from, to, stops) =>
    `<linearGradient id="${g(name)}" gradientUnits="userSpaceOnUse" ${at(from, to)}>` +
    stops.map(([o, c]) => `<stop offset="${o}" stop-color="${c}"/>`).join('') +
    '</linearGradient>';
  return (
    '<defs>' +
    grad('c', onY(L1, BASE), cross(D1, O2), [
      [0, '#00E2E8'],
      [1, '#009CE2'],
    ]) +
    grad('o', cross(O2, D2), onY(O2, BASE), [
      [0, '#F52E00'],
      [0.12, '#FF5A00'],
      [0.4, '#FF7C00'],
      [1, '#FF2600'],
    ]) +
    grad('t', tri[0], tri[2], [
      [0, '#FF0000'],
      [1, '#FF6200'],
    ]) +
    grad('b', blue[0], blue[1], [
      [0, '#0050DA'],
      [1, '#00CCE6'],
    ]) +
    '</defs>' +
    `<polygon fill="url(#${g('o')})" points="${pts(orange)}"/>` +
    `<polygon fill="url(#${g('c')})" points="${pts(cyan)}"/>` +
    `<polygon fill="url(#${g('t')})" points="${pts(tri)}"/>` +
    `<polygon fill="url(#${g('b')})" points="${pts(blue)}"/>`
  );
}

const TITLE = '<title>Aaroh Entertainment Limited</title>';
const markSvg = (title = true) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${num(W)} ${num(H)}">${title ? TITLE : ''}${markBody()}</svg>`;

/** The mark `size` wide, centred at (cx, cy), as an element for a larger SVG. */
function placedMark(cx, cy, width, id) {
  const k = width / W;
  return `<g transform="translate(${num(cx - (W * k) / 2)} ${num(cy - (H * k) / 2)}) scale(${k})">${markBody(id)}</g>`;
}

/** Square icon: ivory background, mark `share` of the width, sitting a touch above centre. */
function squareIcon(size, share = 0.64) {
  return (
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${size} ${size}">${TITLE}` +
    `<rect width="${size}" height="${size}" fill="${IVORY}"/>` +
    placedMark(size / 2, size * 0.48, size * share, 'i') +
    '</svg>'
  );
}

// Default share image: ivory, the mark above AAROH / ENTERTAINMENT in teal.
function shareImage() {
  const w = 1200;
  const h = 630;
  const nameFont = opentype.loadSync(out('fonts', 'CormorantGaramond-SemiBold.ttf'));
  const subFont = opentype.loadSync(out('fonts', 'Jost-Medium.ttf'));
  const nameSize = 96;
  const name = nameFont.getPath('AAROH', 0, 0, nameSize, { letterSpacing: 0.08 });
  const nb = name.getBoundingBox();
  const sub1 = subFont.getPath('ENTERTAINMENT', 0, 0, 1, { letterSpacing: 0.68 }).getBoundingBox();
  const subSize = (nb.x2 - nb.x1) / (sub1.x2 - sub1.x1);
  const sub = subFont.getPath('ENTERTAINMENT', 0, 0, subSize, { letterSpacing: 0.68 });
  const sb = sub.getBoundingBox();

  const markW = 250;
  const markH = (H / W) * markW;
  const gap1 = 44;
  const gap2 = 22;
  const block = markH + gap1 + (nb.y2 - nb.y1) + gap2 + (sb.y2 - sb.y1);
  let y = (h - block) / 2;
  const mark = placedMark(w / 2, y + markH / 2, markW, 's');
  y += markH + gap1;
  const nameD = nameFont
    .getPath('AAROH', w / 2 - (nb.x1 + nb.x2) / 2, y - nb.y1, nameSize, { letterSpacing: 0.08 })
    .toPathData(2);
  y += nb.y2 - nb.y1 + gap2;
  const subD = subFont
    .getPath('ENTERTAINMENT', w / 2 - (sb.x1 + sb.x2) / 2, y - sb.y1, subSize, {
      letterSpacing: 0.68,
    })
    .toPathData(2);
  return (
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}">` +
    `<rect width="${w}" height="${h}" fill="${IVORY}"/>${mark}` +
    `<path fill="${TEAL}" d="${nameD}"/><path fill="${TEAL}" d="${subD}"/></svg>`
  );
}

// ---------------------------------------------------------------------------------------------
// OUTPUT
// ---------------------------------------------------------------------------------------------

const written = [];
function write(file, data) {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, data);
  written.push(path.relative(ROOT, file));
}
const png = (svg, width) =>
  new Resvg(svg, { fitTo: { mode: 'width', value: width } }).render().asPng();

// Master artwork.
write(out('source', 'aaroh-mark.svg'), markSvg() + '\n');

// App icons.
const app = squareIcon(1024);
write(out('app-icon', 'aaroh-app-icon.svg'), app + '\n');
write(out('app-icon', 'aaroh-app-icon-1024.png'), png(app, 1024));
write(out('app-icon', 'apple-touch-icon.png'), png(app, 180));
write(out('app-icon', 'android-chrome-192.png'), png(app, 192));
write(out('app-icon', 'android-chrome-512.png'), png(app, 512));

// Website. The header shows icon.svg beside the name (no title: the link is named by the text).
write(path.join(SITE, 'brand', 'icon.svg'), markSvg(false) + '\n');
// Favicon: the mark alone, square, on a transparent background.
const side = Math.max(W, H) * 1.06;
const favicon =
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${num(side)} ${num(side)}">${TITLE}` +
  placedMark(side / 2, side / 2, W, 'f') +
  '</svg>';
write(path.join(SITE, 'brand', 'favicon.svg'), favicon + '\n');
write(path.join(SITE, 'favicon.ico'), await pngToIco([16, 32, 48].map((s) => png(favicon, s))));
write(path.join(SITE, 'brand', 'apple-touch-icon.png'), png(app, 180));
write(path.join(SITE, 'brand', 'icon-192.png'), png(app, 192));
// Also the logo in search results (Organization JSON-LD).
write(path.join(SITE, 'brand', 'icon-512.png'), png(app, 512));
// Default share image (pages without their own).
write(path.join(SITE, 'brand', 'og-default.png'), png(shareImage(), 1200));

console.log(
  `Mark ${num(W)} × ${num(H)}. Wrote ${written.length} files:\n  ${written.join('\n  ')}`,
);
