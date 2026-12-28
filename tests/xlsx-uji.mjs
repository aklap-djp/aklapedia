// Penulis XLSX kecil tanpa pustaka (ZIP stored atau deflate) untuk uji dan pratinjau. Data selalu sintetis.
import zlib from 'node:zlib';

/* ---------- Penulis XLSX kecil (ZIP stored atau deflate) ---------- */
const crcT = Array.from({ length: 256 }, (_, n) => { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; return c >>> 0; });
const crc32 = (b) => { let c = 0xffffffff; for (const x of b) c = crcT[(c ^ x) & 0xff] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; };
export function zip(files, deflate) {
  const lokal = [], pusat = []; let off = 0;
  for (const [nama, isi] of Object.entries(files)) {
    const n = Buffer.from(nama), raw = Buffer.from(isi), data = deflate ? zlib.deflateRawSync(raw) : raw, crc = crc32(raw), m = deflate ? 8 : 0;
    const h = Buffer.alloc(30); h.writeUInt32LE(0x04034b50, 0); h.writeUInt16LE(20, 4); h.writeUInt16LE(m, 8); h.writeUInt32LE(crc, 14); h.writeUInt32LE(data.length, 18); h.writeUInt32LE(raw.length, 22); h.writeUInt16LE(n.length, 26);
    lokal.push(h, n, data);
    const c = Buffer.alloc(46); c.writeUInt32LE(0x02014b50, 0); c.writeUInt16LE(20, 4); c.writeUInt16LE(20, 6); c.writeUInt16LE(m, 10); c.writeUInt32LE(crc, 16); c.writeUInt32LE(data.length, 20); c.writeUInt32LE(raw.length, 24); c.writeUInt16LE(n.length, 28); c.writeUInt32LE(off, 42);
    pusat.push(c, n); off += 30 + n.length + data.length;
  }
  const cd = Buffer.concat(pusat), e = Buffer.alloc(22); e.writeUInt32LE(0x06054b50, 0); e.writeUInt16LE(Object.keys(files).length, 8); e.writeUInt16LE(Object.keys(files).length, 10); e.writeUInt32LE(cd.length, 12); e.writeUInt32LE(off, 16);
  return Buffer.concat([...lokal, cd, e]);
}
const esc = (v) => String(v).replace(/&/g, '&amp;').replace(/</g, '&lt;');
const kol = (i) => { let s = ''; i++; while (i) { const m = (i - 1) % 26; s = String.fromCharCode(65 + m) + s; i = Math.floor((i - 1) / 26); } return s; };
export function xlsx(sheets, deflate = true) {
  const ss = [], idx = new Map(); const si = (v) => { if (!idx.has(v)) { idx.set(v, ss.length); ss.push(v); } return idx.get(v); };
  const files = { '[Content_Types].xml': '<Types/>' };
  const wb = sheets.map((s, i) => `<sheet name="${esc(s.nama)}" sheetId="${i + 1}" r:id="rId${i + 1}"/>`).join('');
  files['xl/workbook.xml'] = `<workbook xmlns:r="r"><sheets>${wb}</sheets></workbook>`;
  files['xl/_rels/workbook.xml.rels'] = `<Relationships>${sheets.map((s, i) => `<Relationship Id="rId${i + 1}" Target="worksheets/sheet${i + 1}.xml"/>`).join('')}</Relationships>`;
  sheets.forEach((s, i) => {
    const rows = s.rows.map((r, ri) => `<row r="${ri + 1}">${r.map((v, ci) => (v === '' || v == null ? '' : typeof v === 'number' ? `<c r="${kol(ci)}${ri + 1}"><v>${v}</v></c>` : `<c r="${kol(ci)}${ri + 1}" t="s"><v>${si(String(v))}</v></c>`)).join('')}</row>`).join('');
    files[`xl/worksheets/sheet${i + 1}.xml`] = `<worksheet><sheetData>${rows}</sheetData></worksheet>`;
  });
  files['xl/sharedStrings.xml'] = `<sst>${ss.map((v) => `<si><t>${esc(v)}</t></si>`).join('')}</sst>`;
  return zip(files, deflate);
}

