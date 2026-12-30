// The typeface a font file says it is, read from its name table: a face is the file it loads, whatever a stylesheet calls it.
import { readFileSync } from 'node:fs';
import { brotliDecompressSync } from 'node:zlib';

const fail = (message: string): never => { throw new Error(message); };
// The tags a WOFF2 table directory writes as a number, as far as the ones a text face holds.
const KNOWN_TAGS = ['cmap', 'head', 'hhea', 'hmtx', 'maxp', 'name', 'OS/2', 'post', 'cvt ', 'fpgm', 'glyf', 'loca', 'prep'];
const FAMILY = 1;
const STYLE = 2;
const TYPOGRAPHIC_FAMILY = 16;

/** The family and the style (Regular, Italic…) a WOFF2 file names, and the weight its outlines are drawn in. */
export function faceOf(file: string) {
  const data = readFileSync(file);
  if (data.toString('ascii', 0, 4) !== 'wOF2') fail(`${file} is no WOFF2 font`);
  let at = 48;
  const number = () => {
    let value = 0;
    for (;;) {
      const byte = data[at++];
      value = value * 128 + (byte & 127);
      if (!(byte & 128)) return value;
    }
  };
  const tables = Array.from({ length: data.readUInt16BE(12) }, () => {
    const flags = data[at++];
    const index = flags & 63;
    if (index === 63) at += 4;
    const tag = index === 63 ? data.toString('latin1', at - 4, at) : KNOWN_TAGS[index] ?? '';
    const original = number();
    // Outlines are transformed unless they say otherwise; every other table only when it says so.
    const transformed = tag === 'glyf' || tag === 'loca' ? flags >> 6 === 0 : flags >> 6 !== 0;
    return { tag, length: transformed ? number() : original };
  });
  const body = brotliDecompressSync(data.subarray(at, at + data.readUInt32BE(20)));
  const tableOf = (tag: string) => {
    const start = tables.slice(0, tables.findIndex((table) => table.tag === tag)).reduce((sum, table) => sum + table.length, 0);
    return body.subarray(start, start + (tables.find((table) => table.tag === tag)?.length ?? fail(`${file} has no ${tag} table`)));
  };
  const name = tableOf('name');
  const names = new Map<number, string>();
  for (let index = 0; index < name.readUInt16BE(2); index += 1) {
    const [platform, , , id, length, offset] = [0, 2, 4, 6, 8, 10].map((field) => name.readUInt16BE(6 + index * 12 + field));
    const raw = name.subarray(name.readUInt16BE(4) + offset, name.readUInt16BE(4) + offset + length);
    names.set(id, platform === 1 ? raw.toString('latin1') : Buffer.from(raw).swap16().toString('utf16le'));
  }
  return { family: names.get(TYPOGRAPHIC_FAMILY) ?? names.get(FAMILY) ?? fail(`${file} names no family`), style: names.get(STYLE) ?? '', weight: tableOf('OS/2').readUInt16BE(4) };
}
