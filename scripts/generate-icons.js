/**
 * Genera le icone PWA dai file vettoriali del brand (Brand Book §24).
 * Uso: node scripts/generate-icons.js   (richiede il pacchetto "sharp")
 * Sorgente: brand/logo/svg/mip-simbolo-colore.svg · Sfondo: Farina Natural #F6F4EE
 * Il simbolo occupa il 74% della tela (icone "any") e il 58% (maskable, dentro la zona sicura dell'80%).
 */
import sharp from 'sharp';
import fs from 'fs';
import path from 'path';

const FARINA = '#F6F4EE';
const symbol = fs.readFileSync(path.resolve('brand/logo/svg/mip-simbolo-colore.svg'));

async function icon(size, fraction, out) {
  const inner = Math.round(size * fraction);
  const mark = await sharp(symbol, { density: 400 }).resize(inner, inner).png().toBuffer();
  await sharp({ create: { width: size, height: size, channels: 4, background: FARINA } })
    .composite([{ input: mark, gravity: 'centre' }])
    .png({ compressionLevel: 9 })
    .toFile(out);
  console.log('Generato', out);
}

await icon(192, 0.74, 'public/pwa-192x192.png');
await icon(512, 0.74, 'public/pwa-512x512.png');
await icon(180, 0.72, 'public/apple-touch-icon.png');
await icon(192, 0.58, 'public/pwa-maskable-192x192.png');
await icon(512, 0.58, 'public/pwa-maskable-512x512.png');
