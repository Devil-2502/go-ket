import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { chuanTenMien, coThongTinCaNhan, oSai, taoLink } from '../src/chia-se.js';

const mau = { tenMien: 'vidu.vn', loi: 'Có lỗi & "lạ" #1?', cachSua: 'Đổi 100% ảnh sang JPG\nrồi tải lại + chờ.' };

test('tên miền: dán cả link cũng được, bỏ đường dẫn riêng tư', () => {
  assert.equal(chuanTenMien(' https://www.Vidu.vn/ho-so?ma=123#a '), 'www.vidu.vn');
  assert.equal(chuanTenMien('vidu.vn/abc'), 'vidu.vn');
  for (const x of ['', 'không phải tên miền', 'gov.vn', 'localhost', 'chrome://extensions']) assert.equal(chuanTenMien(x), '', x);
});

test('nhận ra email và dãy số dài', () => {
  for (const x of ['gửi a.b+c@vidu.com.vn nhé', 'CCCD 079203001234', 'gọi 0901 234 567', '0901-234-567', '0901.234.567'])
    assert.equal(coThongTinCaNhan(x), true, x);
  for (const x of ['', 'ảnh 600 x 600 pixel dưới 240 KB', 'ngày 24/12/2026', 'mã lỗi 12345678', 'user@', 'HTKK 5.5.6'])
    assert.equal(coThongTinCaNhan(x), false, x);
});

test('chỉ ra ô còn thiếu hoặc sai', () => {
  assert.deepEqual(oSai(mau), []);
  assert.deepEqual(oSai({ tenMien: 'x', loi: 'abc', cachSua: '  ngắn ' }), ['tenMien', 'loi', 'cachSua']);
  assert.deepEqual(oSai({ ...mau, loi: 'x'.repeat(301), cachSua: 'x'.repeat(601) }), ['loi', 'cachSua']);
});

test('link giữ đúng mọi ký tự và chỉ mở repo này', () => {
  const u = new URL(taoLink(mau));
  assert.equal(u.origin + u.pathname, 'https://github.com/Devil-2502/go-ket/issues/new');
  assert.equal(u.searchParams.get('loi'), mau.loi);
  assert.equal(u.searchParams.get('cach_sua'), mau.cachSua);
  assert.equal(u.searchParams.get('ten_mien'), 'vidu.vn');
});

test('link dài quá mức GitHub nhận thì báo ở ô cách sửa', () => {
  assert.deepEqual(oSai({ ...mau, loi: 'ế'.repeat(300), cachSua: 'ế'.repeat(600) }), ['cachSua']);
});

test('mẫu trên GitHub có đúng các ô mà link điền sẵn', async () => {
  const u = new URL(taoLink(mau));
  const yml = await readFile(`.github/ISSUE_TEMPLATE/${u.searchParams.get('template')}`, 'utf8');
  const ids = [...yml.matchAll(/^\s+id: (\w+)$/gm)].map((m) => m[1]);
  for (const k of ['ten_mien', 'loi', 'cach_sua']) assert.ok(ids.includes(k), k);
});
