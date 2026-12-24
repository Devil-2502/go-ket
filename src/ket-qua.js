// Quyết định popup hiện gì. Hàm thuần để test được.
import { timLoi, loiCungTrang } from './tim-loi.js';

export function tenMienCua(diaChi) {
  if (!URL.canParse(diaChi)) return null;
  const u = new URL(diaChi);
  return u.protocol === 'https:' || u.protocol === 'http:' ? u.hostname : null;
}

// chu là null khi Chrome không cho đọc trang.
export function lapKetQua(muc, tenMien, chu) {
  if (tenMien === null || chu === null) return { kieu: 'khong_doc_duoc', khop: [], cungTrang: [] };
  const khop = timLoi(muc, tenMien, chu);
  const cungTrang = loiCungTrang(muc, tenMien, khop.map((m) => m.id));
  const kieu = khop.length ? 'co' : cungTrang.length ? 'chua_khop' : 'chua_co_trang';
  return { kieu, khop, cungTrang };
}
