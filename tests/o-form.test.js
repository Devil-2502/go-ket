import { test } from 'node:test';
import assert from 'node:assert/strict';
import { moTaO, lapDanhSachO } from '../src/o-form.js';

const mt = (o) => { const m = moTaO({ ten: 'X', ...o }); return [m.khoa, ...m.thay]; };

test('mẫu chỉ gồm số thì nói bằng số lượng', () => {
  const p = (mau, them = {}) => mt({ kieu: 'patternMismatch', mau, ...them });
  assert.deepEqual(p('[0-9]{12}'), ['of_so_dung', '12']);
  assert.deepEqual(p('^\\d{9}$'), ['of_so_dung', '9']);
  assert.deepEqual(p('0[0-9]{9}'), ['of_so_dau', '10', '0']);
  assert.deepEqual(p('\\d{9,12}'), ['of_so_khoang', '9', '12']);
  assert.deepEqual(p('0[0-9]{9}', { coKhoangTrang: true }), ['of_so_dau_trang', '10', '0']);
  assert.deepEqual(p('[0-9]{12}', { coKhoangTrang: true }), ['of_so_dung_trang', '12']);
});

test('mẫu phức tạp: dùng gợi ý của trang, không có thì nói chung', () => {
  assert.deepEqual(mt({ kieu: 'patternMismatch', mau: '[A-Z]{2}\\d+', goiY: ' Hai chữ hoa rồi tới số ' }), ['of_goi_y', 'Hai chữ hoa rồi tới số']);
  assert.deepEqual(mt({ kieu: 'patternMismatch', mau: '[A-Z]{2}\\d+' }), ['of_dinh_dang']);
});

test('các kiểu sai khác', () => {
  assert.deepEqual(mt({ kieu: 'typeMismatch', loai: 'email' }), ['of_email']);
  assert.deepEqual(mt({ kieu: 'typeMismatch', loai: 'url' }), ['of_url']);
  assert.deepEqual(mt({ kieu: 'rangeUnderflow', min: '18' }), ['of_min', '18']);
  assert.deepEqual(mt({ kieu: 'rangeOverflow', max: '2026-12-31' }), ['of_max', '2026-12-31']);
  assert.deepEqual(mt({ kieu: 'tooShort', minLength: 8 }), ['of_ngan', '8']);
  assert.deepEqual(mt({ kieu: 'tooLong', maxLength: 30 }), ['of_dai', '30']);
  assert.deepEqual(mt({ kieu: 'badInput', loai: 'number' }), ['of_so']);
  assert.deepEqual(mt({ kieu: 'badInput', loai: 'date' }), ['of_dinh_dang']);
  assert.deepEqual(mt({ kieu: 'customError', cauCuaTrang: 'Mã đã dùng' }), ['of_goi_y', 'Mã đã dùng']);
  assert.deepEqual(mt({ kieu: 'stepMismatch' }), ['of_dinh_dang']);
});

test('file: viết gọn loại file được nhận', () => {
  assert.deepEqual(mt({ kieu: 'file', accept: '.jpg,.JPEG, image/png,application/pdf,.jpg' }), ['of_file', '.jpg, .jpeg, .png, .pdf']);
  assert.deepEqual(mt({ kieu: 'file', accept: 'image/*' }), ['of_file_anh']);
});

test('gộp ô bắt buộc còn trống, tối đa 5 ô sai', () => {
  const o = [
    { ten: 'Họ tên', kieu: 'valueMissing' }, { ten: 'Email', kieu: 'typeMismatch', loai: 'email' }, { ten: 'Ngày sinh', kieu: 'valueMissing' },
    ...Array.from({ length: 6 }, (_, i) => ({ ten: `Ô ${i}`, kieu: 'stepMismatch' })),
  ];
  const kq = lapDanhSachO(o);
  assert.equal(kq.sai.length, 5);
  assert.equal(kq.tongSai, 7);
  assert.deepEqual(kq.sai[0], { ten: 'Email', khoa: 'of_email', thay: [] });
  assert.deepEqual(kq.trong, ['Họ tên', 'Ngày sinh']);
  assert.deepEqual(lapDanhSachO([]), { sai: [], tongSai: 0, trong: [] });
});
