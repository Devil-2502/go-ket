import { test } from 'node:test';
import assert from 'node:assert/strict';
import { tenMienCua, lapKetQua } from '../src/ket-qua.js';

const muc = [
  { id: 'a', ten_mien: ['vidu.vn'], loi: 'Có lỗi A rồi', kieu_khop: 'chua' },
  { id: 'b', ten_mien: ['vidu.vn'], loi: 'Có lỗi B rồi', kieu_khop: 'chua' },
];

test('lấy tên miền, chỉ nhận trang web thường', () => {
  assert.equal(tenMienCua('https://www.vidu.vn/a?b=1#c'), 'www.vidu.vn');
  assert.equal(tenMienCua('http://vidu.vn:8080/'), 'vidu.vn');
  for (const u of ['chrome://extensions', 'file:///C:/a.html', 'about:blank', '', undefined]) assert.equal(tenMienCua(u), null, u);
});

test('không đọc được trang', () => {
  assert.equal(lapKetQua(muc, null, null).kieu, 'khong_doc_duoc');
  assert.equal(lapKetQua(muc, 'vidu.vn', null).kieu, 'khong_doc_duoc');
});

test('có lỗi khớp, lỗi cùng trang không lặp lại', () => {
  const kq = lapKetQua(muc, 'vidu.vn', 'Có lỗi A rồi');
  assert.deepEqual([kq.kieu, kq.khop.map((m) => m.id), kq.cungTrang.map((m) => m.id)], ['co', ['a'], ['b']]);
});

test('trang có trong kho nhưng chưa thấy lỗi', () => {
  const kq = lapKetQua(muc, 'vidu.vn', 'Trang chủ');
  assert.deepEqual([kq.kieu, kq.khop.length, kq.cungTrang.length], ['chua_khop', 0, 2]);
});

test('trang trống vẫn là đọc được', () => assert.equal(lapKetQua(muc, 'vidu.vn', '').kieu, 'chua_khop'));

test('trang chưa có trong kho', () => assert.equal(lapKetQua(muc, 'khac.vn', 'Có lỗi A rồi').kieu, 'chua_co_trang'));
