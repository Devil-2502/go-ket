import { test } from 'node:test';
import assert from 'node:assert/strict';
import { loiCuaMuc, docKho, napKho, canTai, taiKho, HAN_KHO, DIA_CHI_KHO } from '../src/kho.js';

const mau = (them = {}) => ({
  id: 'mau-1', trang: 'Trang mẫu', ten_mien: ['vidu.vn'], buoc: 'Đăng nhập', loi: 'Có lỗi mẫu',
  nguyen_van: true, kieu_khop: 'chua', nguyen_nhan: null, cach_sua: 'Thử lại.', nguon: 'https://vidu.vn/a',
  loai_nguon: 'chinh_thuc', ngay_nguon: null, trang_thai: 'chua_thu', ngay_thu: null, ...them,
});
const file = (...ds) => ({ phien_ban: 1, muc: ds });
const taoBoNho = (dau) => { let v = dau; return { doc: async () => v, ghi: async (x) => { v = x; }, xem: () => v }; };
const traVe = (noiDung, ok = true) => async () => ({ ok, text: async () => (typeof noiDung === 'string' ? noiDung : JSON.stringify(noiDung)) });

test('mục hợp lệ', () => assert.deepEqual(loiCuaMuc(mau()), []));

test('mục sai bị phát hiện', () => {
  const sai = {
    id: 'Có Dấu', trang: '', ten_mien: [], buoc: 5, loi: 'abc', nguyen_van: 'true', kieu_khop: 'khac',
    nguyen_nhan: 1, cach_sua: 'x'.repeat(601), nguon: 'http://vidu.vn', loai_nguon: 'khac',
    ngay_nguon: '2026-02-31', trang_thai: 'xong', ngay_thu: '24/12/2026',
  };
  for (const [k, v] of Object.entries(sai)) assert.equal(loiCuaMuc(mau({ [k]: v })).length, 1, k);
  assert.ok(loiCuaMuc(null).length);
  assert.ok(loiCuaMuc(mau({ nguon: 'javascript:alert(1)' })).length);
});

test('tên miền sai dạng hoặc quá rộng bị từ chối', () => {
  for (const d of ['gov.vn', 'com', 'com.vn', 'https://vidu.vn', 'vidu.vn/a', 'VIDU.vn', ''])
    assert.ok(loiCuaMuc(mau({ ten_mien: [d] })).length, d);
});

test('da_thu phải có ngày thử', () => {
  assert.ok(loiCuaMuc(mau({ trang_thai: 'da_thu' })).length);
  assert.deepEqual(loiCuaMuc(mau({ trang_thai: 'da_thu', ngay_thu: '2026-12-24' })), []);
});

test('đọc kho: bỏ riêng mục sai và mục trùng id', () => {
  const kq = docKho(file(mau(), mau({ id: 'mau-2', nguon: 'x' }), mau()));
  assert.deepEqual(kq.map((m) => m.id), ['mau-1']);
});

test('đọc kho: sai phiên bản, hỏng hoặc không còn mục nào thì null', () => {
  for (const x of [null, 5, [], {}, { phien_ban: 2, muc: [mau()] }, { phien_ban: 1, muc: {} }, file(), file({})])
    assert.equal(docKho(x), null);
});

test('nạp kho: ưu tiên bản đã lưu, hỏng thì dùng bản đóng gói', async () => {
  const goiSan = async () => file(mau({ id: 'goi-san' }));
  const a = await napKho({ boNho: taoBoNho({ kho: file(mau({ id: 'da-luu' })), lucTai: 7 }), goiSan });
  assert.deepEqual([a.muc[0].id, a.lucTai], ['da-luu', 7]);
  for (const hong of [undefined, { kho: 'rác' }]) {
    const b = await napKho({ boNho: taoBoNho(hong), goiSan });
    assert.deepEqual([b.muc[0].id, b.lucTai], ['goi-san', 0]);
  }
  const c = await napKho({ boNho: { doc: async () => { throw new Error('x'); } }, goiSan });
  assert.equal(c.muc[0].id, 'goi-san');
});

test('chỉ tải lại sau 24 giờ, đồng hồ lùi cũng tải', () => {
  assert.equal(HAN_KHO, 24 * 60 * 60 * 1000);
  assert.equal(canTai(1000, 1000 + HAN_KHO - 1), false);
  assert.equal(canTai(1000, 1000 + HAN_KHO), true);
  assert.equal(canTai(5000, 1000), true);
  assert.equal(canTai(undefined, 1000), true);
});

test('tải kho: tải cả file, lưu lại', async () => {
  const boNho = taoBoNho(); let goi;
  const tai = async (url, opt) => { goi = { url, opt }; return traVe(file(mau()))(); };
  const kq = await taiKho({ tai, boNho, bayGio: 99 });
  assert.deepEqual([kq.muc.length, kq.lucTai, boNho.xem().lucTai], [1, 99, 99]);
  assert.equal(goi.url, DIA_CHI_KHO);
  assert.equal(new URL(goi.url).search, '');
  assert.ok(goi.opt.signal instanceof AbortSignal);
  assert.equal(goi.opt.credentials, 'omit');
});

test('tải kho hỏng thì null và giữ nguyên bản đã lưu', async () => {
  const cu = { kho: file(mau()), lucTai: 1 };
  const cacKieu = [async () => { throw new Error('mất mạng'); }, traVe('không phải json'), traVe(file(mau()), false),
    traVe({ phien_ban: 9, muc: [mau()] }), traVe(file()), traVe(' '.repeat(2_000_001) + JSON.stringify(file(mau())))];
  for (const tai of cacKieu) {
    const boNho = taoBoNho(cu);
    assert.equal(await taiKho({ tai, boNho, bayGio: 99 }), null);
    assert.equal(boNho.xem(), cu);
  }
});

test('không lưu được thì vẫn dùng bản vừa tải', async () => {
  const boNho = { ghi: async () => { throw new Error('đầy'); } };
  assert.equal((await taiKho({ tai: traVe(file(mau())), boNho, bayGio: 1 })).muc.length, 1);
});
