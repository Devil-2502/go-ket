// Tìm cách sửa trong kho. Toàn hàm thuần, không đụng tới trình duyệt hay mạng.

// "hòa" và "hoà" là một chữ, chỉ khác chỗ đặt dấu. Đưa về cùng một kiểu trước khi so.
const DAU_KIEU_CU = {
  òa: 'oà', óa: 'oá', ỏa: 'oả', õa: 'oã', ọa: 'oạ',
  òe: 'oè', óe: 'oé', ỏe: 'oẻ', õe: 'oẽ', ọe: 'oẹ',
  ùy: 'uỳ', úy: 'uý', ủy: 'uỷ', ũy: 'uỹ', ụy: 'uỵ',
};
const RE_DAU = new RegExp(Object.keys(DAU_KIEU_CU).join('|'), 'g');

export function chuanHoa(chu) {
  return String(chu ?? '')
    .normalize('NFC')
    .toLowerCase()
    .replace(/[\u200b-\u200d\u2060\ufeff\u00ad]/g, '') // ký tự ẩn
    .replace(/[“”]/g, '"')
    .replace(/[‘’]/g, "'")
    .replace(RE_DAU, (c) => DAU_KIEU_CU[c])
    .replace(/\s+/g, ' ')
    .replace(/[\s.,;:!?…]+$/, '')
    .trim();
}

export function khopTenMien(tenMien, danhSach) {
  const t = String(tenMien ?? '').toLowerCase().replace(/\.$/, '');
  return danhSach.some((d) => t === d || t.endsWith('.' + d));
}

export function timLoi(muc, tenMien, chu) {
  const cuaTrang = muc.filter((m) => khopTenMien(tenMien, m.ten_mien));
  if (!cuaTrang.length) return [];
  const caTrang = chuanHoa(chu);
  const cacDong = new Set(String(chu ?? '').split(/\r?\n/).map(chuanHoa));
  return cuaTrang
    .filter((m) => {
      const cau = chuanHoa(m.loi);
      return m.kieu_khop === 'nguyen_dong' ? cacDong.has(cau) : caTrang.includes(cau);
    })
    .sort((a, b) => b.loi.length - a.loi.length);
}

export function loiCungTrang(muc, tenMien, boQua = []) {
  return muc.filter((m) => khopTenMien(tenMien, m.ten_mien) && !boQua.includes(m.id));
}

function tachTu(chu) {
  const khongDau = chuanHoa(chu).normalize('NFD').replace(/\p{M}/gu, '').replace(/đ/g, 'd');
  return new Set(khongDau.match(/[\p{L}\p{N}]+/gu) ?? []);
}

export function timTuDo(muc, cau, toiDa = 5) {
  const can = tachTu(cau);
  if (!can.size) return [];
  return muc
    .map((m) => {
      const co = tachTu(m.loi);
      const coCaTrang = new Set([...co, ...tachTu(m.trang)]);
      const trung = [...can].filter((t) => coCaTrang.has(t)).length;
      return { m, trung, doPhu: trung / co.size };
    })
    .filter((x) => x.trung > 0 && x.trung >= can.size / 2)
    .sort((a, b) => b.trung - a.trung || b.doPhu - a.doPhu)
    .slice(0, toiDa)
    .map((x) => x.m);
}
