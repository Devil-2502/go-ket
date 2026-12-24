import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, readFile, rm, stat } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { inflateRawSync } from 'node:zlib';
import { dongGoi } from '../scripts/dong-goi.mjs';

const doc = async (...p) => JSON.parse(await readFile(path.join(...p), 'utf8'));

test('đóng gói đủ file, đúng quyền, zip mở được', async () => {
  const ra = await mkdtemp(path.join(tmpdir(), 'go-ket-'));
  try {
    const { zip } = await dongGoi(ra);
    const goi = path.join(ra, 'dist');
    const mf = await doc(goi, 'manifest.json');
    assert.equal(mf.version, (await doc('package.json')).version);
    assert.deepEqual([...mf.permissions].sort(), ['activeTab', 'scripting', 'storage']);
    assert.equal(mf.host_permissions, undefined);
    assert.equal(mf.content_scripts, undefined);
    for (const f of [mf.action.default_popup, 'doc-trang.js', 'kho.js', 'data/loi.json', '_locales/vi/messages.json', ...Object.values(mf.icons)])
      assert.ok((await stat(path.join(goi, f))).size > 0, f);

    const z = await readFile(zip);
    assert.equal(z.readUInt32LE(0), 0x04034b50);
    const ten = z.toString('utf8', 30, 30 + z.readUInt16LE(26));
    const dau = 30 + z.readUInt16LE(26);
    assert.equal(ten, 'manifest.json');
    assert.equal(JSON.parse(inflateRawSync(z.subarray(dau, dau + z.readUInt32LE(18)))).version, mf.version);
  } finally {
    await rm(ra, { recursive: true, force: true });
  }
});

test('bản tiếng Anh đủ câu và đủ chỗ điền như bản tiếng Việt', async () => {
  const [vi, en] = await Promise.all(['vi', 'en'].map((n) => doc(`src/_locales/${n}/messages.json`)));
  assert.deepEqual(Object.keys(en), Object.keys(vi));
  for (const k of Object.keys(vi)) {
    assert.deepEqual(en[k].placeholders, vi[k].placeholders, k);
    for (const c of Object.keys(vi[k].placeholders ?? {})) assert.ok(en[k].message.includes(`$${c.toUpperCase()}$`), k);
  }
  assert.ok(en.mo_ta.message.length <= 132 && vi.mo_ta.message.length <= 132);
});

test('mọi câu chữ mà popup dùng đều có trong _locales', async () => {
  const cau = await doc('src/_locales/vi/messages.json');
  const nguon = (await readFile('src/popup.js', 'utf8')) + (await readFile('src/form-chia-se.js', 'utf8')) + (await readFile('src/o-form.js', 'utf8')) + (await readFile('src/manifest.json', 'utf8'));
  const dung = [...nguon.matchAll(/\bt\('(\w+)'|__MSG_(\w+)__|'((?:cs|of)_\w+)'/g)].map((m) => m[1] ?? m[2] ?? m[3]);
  assert.ok(dung.length > 5);
  for (const k of dung) assert.equal(typeof cau[k]?.message, 'string', k);
});
