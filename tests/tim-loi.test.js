import { test } from 'node:test';
import assert from 'node:assert/strict';
import { chuanHoa, khopTenMien, timLoi, loiCungTrang, timTuDo } from '../src/tim-loi.js';

const muc = [
  { id: 'cccd', ten_mien: ['hsa.edu.vn', 'khaothi.vnu.edu.vn'], loi: 'Số CCCD không trùng khớp với dữ liệu trên Thẻ căn cước.', kieu_khop: 'chua' },
  { id: 'no-data', ten_mien: ['hsa.edu.vn'], loi: 'No data', kieu_khop: 'nguyen_dong' },
  { id: 'cccd-ngan', ten_mien: ['hsa.edu.vn'], loi: 'không trùng khớp', kieu_khop: 'chua' },
  { id: 'thao-tac', ten_mien: ['dichvucong.bocongan.gov.vn'], loi: 'không được phép thao tác', kieu_khop: 'chua' },
  { id: 'thoa-man', ten_mien: ['dichvucong.gov.vn'], loi: 'Không tìm thấy hồ sơ nào thoả mãn điều kiện tìm kiếm', kieu_khop: 'chua' },
];
const ids = (ds) => ds.map((m) => m.id);

test('tên miền: đúng hoặc là tên miền con', () => {
  assert.ok(khopTenMien('hsa.edu.vn', ['hsa.edu.vn']));
  assert.ok(khopTenMien('www.hsa.edu.vn', ['hsa.edu.vn']));
  assert.ok(khopTenMien('HSA.EDU.VN.', ['hsa.edu.vn']));
});

test('tên miền: chặn tên miền giả', () => {
  for (const gia of ['giahsa.edu.vn', 'hsa.edu.vn.trangla.com', 'edu.vn', ''])
    assert.equal(khopTenMien(gia, ['hsa.edu.vn']), false, gia);
  assert.equal(khopTenMien('dichvucong.bocongan.gov.vn', ['dichvucong.gov.vn']), false);
});

test('chuẩn hóa: Unicode, hoa thường, khoảng trắng, ngoặc, dấu câu cuối', () => {
  assert.equal(chuanHoa('Phông nền'.normalize('NFD')), chuanHoa('PHÔNG   NỀN'));
  assert.equal(chuanHoa('“Lỗi”!'), chuanHoa('"lỗi"'));
  assert.equal(chuanHoa('Có\u00a0lỗi\u200b...'), 'có lỗi');
});

test('chuẩn hóa: dấu kiểu cũ và kiểu mới như nhau', () => {
  assert.equal(chuanHoa('thoả mãn, hoà, uỷ quyền'), chuanHoa('thỏa mãn, hòa, ủy quyền'));
});

test('tìm đúng lỗi, câu dài đứng trước', () => {
  const chu = 'Đăng ký\nSố CCCD không trùng khớp với dữ liệu trên Thẻ căn cước\nĐóng';
  assert.deepEqual(ids(timLoi(muc, 'www.hsa.edu.vn', chu)), ['cccd', 'cccd-ngan']);
});

test('câu lỗi bị xuống dòng giữa chừng vẫn khớp', () => {
  assert.deepEqual(ids(timLoi(muc, 'khaothi.vnu.edu.vn', 'Số CCCD không trùng khớp\nvới dữ liệu trên  Thẻ căn cước.')), ['cccd']);
});

test('dấu kiểu mới trên trang khớp dấu kiểu cũ trong kho', () => {
  assert.deepEqual(ids(timLoi(muc, 'dichvucong.gov.vn', 'Không tìm thấy hồ sơ nào thỏa mãn điều kiện tìm kiếm.')), ['thoa-man']);
});

test('nguyen_dong chỉ khớp khi cả dòng bằng đúng câu lỗi', () => {
  assert.deepEqual(ids(timLoi(muc, 'hsa.edu.vn', 'Trường\n  No Data \nTiếp')), ['no-data']);
  assert.deepEqual(timLoi(muc, 'hsa.edu.vn', 'There is no data plan here'), []);
});

test('đúng câu lỗi nhưng khác trang thì không khớp', () => {
  assert.deepEqual(timLoi(muc, 'example.com', 'không được phép thao tác'), []);
});

test('trang trống không gây lỗi', () => {
  assert.deepEqual(timLoi(muc, 'hsa.edu.vn', ''), []);
  assert.deepEqual(timLoi(muc, 'hsa.edu.vn', undefined), []);
});

test('lỗi cùng trang, bỏ qua mục đã hiện', () => {
  assert.deepEqual(ids(loiCungTrang(muc, 'hsa.edu.vn', ['cccd'])), ['no-data', 'cccd-ngan']);
});

test('tự gõ không dấu vẫn ra', () => {
  assert.equal(timTuDo(muc, 'khong duoc phep')[0].id, 'thao-tac');
  assert.equal(timTuDo(muc, 'so cccd khong trung khop du lieu')[0].id, 'cccd');
  assert.equal(timTuDo([{ id: 'd', loi: 'Đã hết hạn' }], 'da het han')[0].id, 'd');
});

test('tự gõ kèm tên trang thì ưu tiên trang đó', () => {
  const ds = [
    { id: 'thue', trang: 'Cổng Thuế', loi: 'Sai mã pin' },
    { id: 'yt', trang: 'YouTube Studio', loi: 'Rejected (file too small)' },
    { id: 'hq', trang: 'Hải quan', loi: 'Sai mã pin' },
  ];
  assert.equal(timTuDo(ds, 'hai quan sai ma pin')[0].id, 'hq');
  assert.equal(timTuDo(ds, 'youtube rejected')[0].id, 'yt');
});

test('tự gõ: rỗng, không liên quan, giới hạn số kết quả', () => {
  assert.deepEqual(timTuDo(muc, '  '), []);
  assert.deepEqual(timTuDo(muc, 'xyz abc'), []);
  const nhieu = Array.from({ length: 9 }, (_, i) => ({ id: String(i), loi: 'lỗi mạng' }));
  assert.equal(timTuDo(nhieu, 'loi mang').length, 5);
});
