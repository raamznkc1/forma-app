/**
 * FORMA uygulama ikonlarını üretir (bağımlılık yok: saf Node + zlib).
 * Kullanım: node scripts/make-icons.js
 *
 * Tasarım: koyu zemin üzerinde kalın, geometrik bir "F" ve lime renkli kare nokta ("F.").
 */
const fs = require('fs');
const path = require('path');
const zlib = require('zlib');

const BG = [10, 10, 11];
const INK = [243, 239, 230];
const LIME = [198, 255, 46];

// ---------- PNG encoder ----------
const crcTable = new Uint32Array(256).map((_, n) => {
  let c = n;
  for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  return c >>> 0;
});
const crc32 = (buf) => {
  let c = 0xffffffff;
  for (const b of buf) c = crcTable[(c ^ b) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
};
const chunk = (type, data) => {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length);
  const td = Buffer.concat([Buffer.from(type), data]);
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(td));
  return Buffer.concat([len, td, crc]);
};
function png(w, h, rgba) {
  const raw = Buffer.alloc((w * 4 + 1) * h);
  for (let y = 0; y < h; y++) {
    raw[y * (w * 4 + 1)] = 0;
    rgba.copy(raw, y * (w * 4 + 1) + 1, y * w * 4, (y + 1) * w * 4);
  }
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(w, 0);
  ihdr.writeUInt32BE(h, 4);
  ihdr[8] = 8;
  ihdr[9] = 6;
  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    chunk('IHDR', ihdr),
    chunk('IDAT', zlib.deflateSync(raw, { level: 9 })),
    chunk('IEND', Buffer.alloc(0)),
  ]);
}

// ---------- Shapes (unit coordinates 0..1) ----------
const rrect = (x, y, w, h, r) => (px, py) => {
  const cx = Math.max(x + r, Math.min(px, x + w - r));
  const cy = Math.max(y + r, Math.min(py, y + h - r));
  return (px - cx) ** 2 + (py - cy) ** 2 <= r * r && px >= x && px <= x + w && py >= y && py <= y + h;
};

/** Logo: "F" + lime kare. scale = logonun kapladığı oran, merkezlenmiş. */
function logoShapes(scale) {
  // Logo bounding box in a 100x100 design grid
  const s = scale / 100;
  const o = (1 - scale) / 2;
  const R = (x, y, w, h, r = 3) => rrect(o + x * s, o + y * s, w * s, h * s, r * s);
  return [
    { fn: R(14, 8, 22, 84), color: INK }, // F stem
    { fn: R(14, 8, 64, 22), color: INK }, // top bar
    { fn: R(14, 42, 48, 20), color: INK }, // middle bar
    { fn: R(64, 70, 22, 22, 4), color: LIME }, // dot
  ];
}

function render(size, { bg, shapes, radius = 0, ss = 3 }) {
  const buf = Buffer.alloc(size * size * 4);
  const bgShape = radius > 0 ? rrect(0, 0, 1, 1, radius) : () => true;
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      let r = 0,
        g = 0,
        b = 0,
        a = 0;
      for (let sy = 0; sy < ss; sy++) {
        for (let sx = 0; sx < ss; sx++) {
          const px = (x + (sx + 0.5) / ss) / size;
          const py = (y + (sy + 0.5) / ss) / size;
          let col = null;
          for (const sh of shapes) if (sh.fn(px, py)) col = sh.color;
          if (!col && bg && bgShape(px, py)) col = bg;
          if (col) {
            r += col[0];
            g += col[1];
            b += col[2];
            a += 255;
          }
        }
      }
      const n = ss * ss;
      const i = (y * size + x) * 4;
      const cov = a / 255;
      buf[i] = cov ? Math.round(r / cov) : 0;
      buf[i + 1] = cov ? Math.round(g / cov) : 0;
      buf[i + 2] = cov ? Math.round(b / cov) : 0;
      buf[i + 3] = Math.round(a / n);
    }
  }
  return png(size, size, buf);
}

const out = (name, data) => {
  fs.writeFileSync(path.join(__dirname, '..', 'assets', name), data);
  console.log('wrote', name, data.length, 'bytes');
};

out('icon.png', render(1024, { bg: BG, shapes: logoShapes(0.56), ss: 2 }));
out('splash-icon.png', render(512, { bg: null, shapes: logoShapes(0.9) }));
out('android-icon-foreground.png', render(1024, { bg: null, shapes: logoShapes(0.42), ss: 2 }));
out('android-icon-background.png', render(256, { bg: BG, shapes: [], ss: 1 }));
out(
  'android-icon-monochrome.png',
  render(1024, { bg: null, shapes: logoShapes(0.42).map((s) => ({ ...s, color: [255, 255, 255] })), ss: 2 }),
);
out('favicon.png', render(64, { bg: BG, shapes: logoShapes(0.64), radius: 0.22, ss: 4 }));

// PWA ikonları (web'den ana ekrana ekleme)
const outPublic = (name, data) => {
  fs.mkdirSync(path.join(__dirname, '..', 'public'), { recursive: true });
  fs.writeFileSync(path.join(__dirname, '..', 'public', name), data);
  console.log('wrote public/' + name, data.length, 'bytes');
};
outPublic('icon-192.png', render(192, { bg: BG, shapes: logoShapes(0.56), ss: 3 }));
outPublic('icon-512.png', render(512, { bg: BG, shapes: logoShapes(0.56), ss: 2 }));
outPublic('apple-touch-icon.png', render(180, { bg: BG, shapes: logoShapes(0.56), ss: 3 }));
