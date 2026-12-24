import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { loiCuaMuc, docKho } from '../src/kho.js';
import { timLoi, timTuDo } from '../src/tim-loi.js';

const file = JSON.parse(await readFile(new URL('../data/loi.json', import.meta.url), 'utf8'));

test('mọi mục trong data/loi.json hợp lệ, không trùng id', () => {
  for (const m of file.muc) assert.deepEqual(loiCuaMuc(m), [], m.id);
  assert.equal(docKho(file).length, file.muc.length);
});

test('mỗi mục tìm ra chính nó, ở mọi tên miền của nó', () => {
  for (const m of file.muc) for (const d of m.ten_mien)
    assert.equal(timLoi(file.muc, d, `Trang chủ\n${m.loi}\nĐóng`)[0]?.id, m.id, `${m.id} @ ${d}`);
});

test('mỗi mục tìm được bằng ô tự gõ', () => {
  for (const m of file.muc) assert.ok(timTuDo(file.muc, m.loi).some((x) => x.id === m.id), m.id);
});

test('trang bình thường không bị nhận nhầm', () => {
  const chu = 'Trang chủ\nĐăng nhập\nTài khoản\nMật khẩu\nQuên mật khẩu?\nNộp hồ sơ trực tuyến\nTra cứu hồ sơ\n'
    + 'Chọn tệp tải lên\nẢnh chân dung\nChữ ký số\nMã xác thực\nĐăng ký tài khoản\nLiên hệ hỗ trợ\nUpload videos\nShare\nSign in';
  for (const d of new Set(file.muc.flatMap((m) => m.ten_mien))) assert.deepEqual(timLoi(file.muc, d, chu), [], d);
});
