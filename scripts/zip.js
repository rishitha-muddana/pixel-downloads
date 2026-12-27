// Packs the extension into dist/PixelDownloads.zip, the file people download.
// It needs no other programs, so it works the same on Windows, Mac and Linux.
import { mkdir, readdir, readFile, writeFile } from 'node:fs/promises';
import { join, relative, sep } from 'node:path';
import { crc32, deflateRawSync } from 'node:zlib';

const root = join(import.meta.dirname, '..'), from = join(root, 'extension');

const [manifest, project] = await Promise.all(['extension/manifest.json', 'package.json'].map(async file => JSON.parse(await readFile(join(root, file), 'utf8'))));
if (manifest.version !== project.version) throw new Error('package.json and extension/manifest.json have different versions');

const files = (await readdir(from, { recursive: true, withFileTypes: true }))
  .filter(entry => entry.isFile() && !entry.name.startsWith('.'))
  .map(entry => join(entry.parentPath, entry.name)).sort();

const parts = [], list = [];
let at = 0;
for (const file of files) {
  const data = await readFile(file), packed = deflateRawSync(data, { level: 9 });
  const name = Buffer.from(relative(from, file).split(sep).join('/'));
  const facts = Buffer.alloc(26); // the same facts go in front of the file and in the list at the end
  facts.writeUInt16LE(20, 0); // version of zip that is needed
  facts.writeUInt16LE(8, 4); // deflate
  facts.writeUInt16LE(0x21, 8); // 1 January 1980, so the same files always make the same zip
  facts.writeUInt32LE(crc32(data), 10);
  facts.writeUInt32LE(packed.length, 14);
  facts.writeUInt32LE(data.length, 18);
  facts.writeUInt16LE(name.length, 22);
  parts.push(Buffer.from('PK\x03\x04', 'latin1'), facts, name, packed);

  const rest = Buffer.alloc(14);
  rest.writeUInt32LE(at, 10);
  list.push(Buffer.from('PK\x01\x02\x14\x00', 'latin1'), facts, rest, name);
  at += 4 + facts.length + name.length + packed.length;
}
const listSize = list.reduce((sum, part) => sum + part.length, 0), end = Buffer.alloc(18);
end.writeUInt16LE(files.length, 4);
end.writeUInt16LE(files.length, 6);
end.writeUInt32LE(listSize, 8);
end.writeUInt32LE(at, 12);

const zip = Buffer.concat([...parts, ...list, Buffer.from('PK\x05\x06', 'latin1'), end]);
await mkdir(join(root, 'dist'), { recursive: true });
await writeFile(join(root, 'dist/PixelDownloads.zip'), zip);
console.log(`dist/PixelDownloads.zip, version ${manifest.version}, ${files.length} files, ${Math.round(zip.length / 1024)} KB`);
