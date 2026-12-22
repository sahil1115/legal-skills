/**
 * A minimal ZIP writer, enough to hand someone a folder of skills in one file.
 *
 * Built on the platform: text is encoded with TextEncoder and compressed with
 * the standard CompressionStream ("deflate-raw", the method ZIP calls 8). Where
 * that is missing, entries are stored uncompressed (method 0), which every
 * unzip tool also reads. No dependency, no network: the archive is assembled
 * in memory from strings already in the page.
 *
 * Writes a plain ZIP (not ZIP64), so it suits archives up to 4 GB and 65,535
 * entries, far beyond a few hundred skill files. Names are UTF-8, flagged as
 * such, with forward slashes for folders.
 */

export interface ZipEntry {
  /** Path inside the archive, e.g. "skills/uk-acas-disciplinary-checker/SKILL.md". */
  path: string;
  /** File contents, written as UTF-8. */
  text: string;
}

const CRC_TABLE = (() => {
  const table = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    table[n] = c >>> 0;
  }
  return table;
})();

/** The CRC-32 that ZIP records for each entry, over the uncompressed bytes. */
export function crc32(bytes: Uint8Array): number {
  let crc = 0xffffffff;
  for (let i = 0; i < bytes.length; i++) crc = CRC_TABLE[(crc ^ bytes[i]) & 0xff] ^ (crc >>> 8);
  return (crc ^ 0xffffffff) >>> 0;
}

async function deflateRaw(bytes: Uint8Array): Promise<Uint8Array | null> {
  if (typeof CompressionStream === 'undefined') return null;
  try {
    const stream = new Blob([bytes as BlobPart]).stream().pipeThrough(new CompressionStream('deflate-raw'));
    return new Uint8Array(await new Response(stream).arrayBuffer());
  } catch {
    // An engine without "deflate-raw" throws on construction: store instead.
    return null;
  }
}

/** DOS date and time, as ZIP headers carry them. */
function dosDateTime(date: Date): { time: number; day: number } {
  const year = Math.max(date.getFullYear(), 1980);
  return {
    time: (date.getHours() << 11) | (date.getMinutes() << 5) | Math.floor(date.getSeconds() / 2),
    day: ((year - 1980) << 9) | ((date.getMonth() + 1) << 5) | date.getDate(),
  };
}

/** UTF-8 file names (general purpose flag, bit 11). */
const UTF8_FLAG = 0x0800;

/**
 * The archive's bytes. Entries keep the order given; a later entry with the
 * same path as an earlier one is a caller error and is not checked for.
 */
export async function zipBytes(entries: ZipEntry[], modified = new Date()): Promise<Uint8Array> {
  const encoder = new TextEncoder();
  const { time, day } = dosDateTime(modified);
  const parts: Uint8Array[] = [];
  const central: Uint8Array[] = [];
  let offset = 0;

  for (const entry of entries) {
    const name = encoder.encode(entry.path);
    const raw = encoder.encode(entry.text);
    const crc = crc32(raw);
    const deflated = await deflateRaw(raw);
    // Keep the smaller: tiny files can grow when compressed.
    const useDeflate = deflated !== null && deflated.length < raw.length;
    const data = useDeflate ? deflated : raw;
    const method = useDeflate ? 8 : 0;

    const local = new Uint8Array(30 + name.length);
    const lv = new DataView(local.buffer);
    lv.setUint32(0, 0x04034b50, true); // local file header signature
    lv.setUint16(4, 20, true); // version needed: 2.0
    lv.setUint16(6, UTF8_FLAG, true);
    lv.setUint16(8, method, true);
    lv.setUint16(10, time, true);
    lv.setUint16(12, day, true);
    lv.setUint32(14, crc, true);
    lv.setUint32(18, data.length, true);
    lv.setUint32(22, raw.length, true);
    lv.setUint16(26, name.length, true);
    lv.setUint16(28, 0, true); // extra field length
    local.set(name, 30);

    const head = new Uint8Array(46 + name.length);
    const cv = new DataView(head.buffer);
    cv.setUint32(0, 0x02014b50, true); // central directory header signature
    cv.setUint16(4, 20, true); // version made by
    cv.setUint16(6, 20, true); // version needed
    cv.setUint16(8, UTF8_FLAG, true);
    cv.setUint16(10, method, true);
    cv.setUint16(12, time, true);
    cv.setUint16(14, day, true);
    cv.setUint32(16, crc, true);
    cv.setUint32(20, data.length, true);
    cv.setUint32(24, raw.length, true);
    cv.setUint16(28, name.length, true);
    // Extra, comment, disk number, internal and external attributes: all zero.
    cv.setUint32(42, offset, true); // where the local header starts
    head.set(name, 46);

    parts.push(local, data);
    central.push(head);
    offset += local.length + data.length;
  }

  const centralSize = central.reduce((n, c) => n + c.length, 0);
  const end = new Uint8Array(22);
  const ev = new DataView(end.buffer);
  ev.setUint32(0, 0x06054b50, true); // end of central directory signature
  ev.setUint16(8, entries.length, true); // entries on this disk
  ev.setUint16(10, entries.length, true); // entries in total
  ev.setUint32(12, centralSize, true);
  ev.setUint32(16, offset, true); // central directory offset

  const all = [...parts, ...central, end];
  const out = new Uint8Array(all.reduce((n, p) => n + p.length, 0));
  let at = 0;
  for (const p of all) {
    out.set(p, at);
    at += p.length;
  }
  return out;
}
