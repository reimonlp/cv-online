// The pixels the picture files of the built site hold, read from their headers: jsdom decodes no image.
import { readFileSync } from 'node:fs';

const fail = (message: string): never => { throw new Error(message); };

/** The pixels a WebP file holds, from its header: lossy, lossless or extended. */
export const webpSize = (file: string) => {
  const bytes = readFileSync(file);
  const kind = bytes.toString('ascii', 12, 16);
  if (kind === 'VP8 ') return { width: bytes.readUInt16LE(26) & 0x3fff, height: bytes.readUInt16LE(28) & 0x3fff };
  if (kind === 'VP8L') return { width: (bytes.readUInt32LE(21) & 0x3fff) + 1, height: ((bytes.readUInt32LE(21) >>> 14) & 0x3fff) + 1 };
  return kind === 'VP8X' ? { width: bytes.readUIntLE(24, 3) + 1, height: bytes.readUIntLE(27, 3) + 1 } : fail(`${file} is no WebP image`);
};

/** The pixels a JPEG file holds, from its frame header. */
export const jpegSize = (file: string) => {
  const bytes = readFileSync(file);
  if (bytes.readUInt16BE(0) !== 0xffd8) fail(`${file} is no JPEG image`);
  for (let at = 2; at + 8 < bytes.length; at += 2 + bytes.readUInt16BE(at + 2)) {
    const marker = bytes[at + 1];
    if (marker >= 0xc0 && marker <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(marker)) return { width: bytes.readUInt16BE(at + 7), height: bytes.readUInt16BE(at + 5) };
  }
  return fail(`${file} has no frame header`);
};
