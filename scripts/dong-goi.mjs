// Kiểm tra kho, gộp src + data vào dist/, rồi tạo file zip để phát hành.
import { cp, mkdir, readFile, readdir, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { crc32, deflateRawSync } from 'node:zlib';
import { docKho, loiCuaMuc } from '../src/kho.js';

const GOC = fileURLToPath(new URL('..', import.meta.url));

// Zip tối giản, để không cần thư viện ngoài. Ngày giờ cố định nên cùng nội dung cho ra cùng một file.
function taoZip(ds) {
  const than = [], mucLuc = [];
  let viTri = 0;
  for (const { ten, du } of ds) {
    const t = Buffer.from(ten), nen = deflateRawSync(du);
    const chung = Buffer.alloc(26);
    chung.writeUInt16LE(20, 0);
    chung.writeUInt16LE(0x0800, 2); // tên file là UTF-8
    chung.writeUInt16LE(8, 4);
    chung.writeUInt16LE(0x5c21, 8); // 01/01/2026
    chung.writeUInt32LE(crc32(du), 10);
    chung.writeUInt32LE(nen.length, 14);
    chung.writeUInt32LE(du.length, 18);
    chung.writeUInt16LE(t.length, 22);
    than.push(Buffer.from('PK\x03\x04', 'latin1'), chung, t, nen);
    const cuoi = Buffer.alloc(14);
    cuoi.writeUInt32LE(viTri, 10);
    mucLuc.push(Buffer.from('PK\x01\x02\x14\x00', 'latin1'), chung, cuoi, t);
    viTri += 30 + t.length + nen.length;
  }
  const dai = mucLuc.reduce((n, b) => n + b.length, 0);
  const het = Buffer.alloc(22);
  het.write('PK\x05\x06', 'latin1');
  het.writeUInt16LE(ds.length, 8);
  het.writeUInt16LE(ds.length, 10);
  het.writeUInt32LE(dai, 12);
  het.writeUInt32LE(viTri, 16);
  return Buffer.concat([...than, ...mucLuc, het]);
}

export async function dongGoi(ra = GOC) {
  const kho = JSON.parse(await readFile(path.join(GOC, 'data/loi.json'), 'utf8'));
  const hong = (kho.muc ?? []).flatMap((m) => loiCuaMuc(m).map((l) => `${m?.id}: ${l}`));
  if (hong.length || docKho(kho)?.length !== kho.muc?.length) throw new Error('data/loi.json có lỗi:\n' + (hong.join('\n') || 'sai phien_ban hoặc trùng id'));

  const { version } = JSON.parse(await readFile(path.join(GOC, 'package.json'), 'utf8'));
  const dist = path.join(ra, 'dist');
  await rm(dist, { recursive: true, force: true });
  await mkdir(dist, { recursive: true });
  await cp(path.join(GOC, 'src'), dist, { recursive: true });
  await cp(path.join(GOC, 'data'), path.join(dist, 'data'), { recursive: true });
  const mf = JSON.parse(await readFile(path.join(dist, 'manifest.json'), 'utf8'));
  await writeFile(path.join(dist, 'manifest.json'), JSON.stringify({ ...mf, version }, null, 2) + '\n');

  const ten = (await readdir(dist, { recursive: true, withFileTypes: true }))
    .filter((f) => f.isFile())
    .map((f) => path.relative(dist, path.join(f.parentPath, f.name)).split(path.sep).join('/'))
    .sort((a, b) => (b === 'manifest.json') - (a === 'manifest.json') || (a < b ? -1 : 1));
  const zip = path.join(ra, `go-ket-${version}.zip`);
  await writeFile(zip, taoZip(await Promise.all(ten.map(async (t) => ({ ten: t, du: await readFile(path.join(dist, t)) })))));
  return { dist, zip, soLoi: kho.muc.length, version };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const kq = await dongGoi();
  console.log(`Gỡ Kẹt ${kq.version}, ${kq.soLoi} lỗi\nNạp vào Chrome: ${kq.dist}\nFile phát hành: ${kq.zip}`);
}
