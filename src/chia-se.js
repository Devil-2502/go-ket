// Chuẩn bị góp ý để mở trên GitHub. Hàm thuần, không gửi gì đi.
import { laTenMien } from './kho.js';

const NOI_NHAN = 'https://github.com/Devil-2502/go-ket/issues/new';
const LINK_TOI_DA = 7500; // GitHub từ chối địa chỉ dài hơn khoảng 8.000 ký tự

// Chỉ giữ tên miền: đường dẫn có thể chứa mã hồ sơ hoặc mã đăng nhập.
export function chuanTenMien(chu) {
  const c = String(chu ?? '').trim();
  const diaChi = /^[a-z][a-z0-9+.-]*:/i.test(c) ? c : `https://${c}`;
  if (!URL.canParse(diaChi)) return '';
  const u = new URL(diaChi);
  return /^https?:$/.test(u.protocol) && laTenMien(u.hostname) ? u.hostname : '';
}

export function coThongTinCaNhan(chu) {
  const email = /[^\s@]+@[^\s@]+\.[^\s@]+/;
  const dayTuChinSo = /\d(?:[ .-]?\d){8,}/;
  return email.test(chu) || dayTuChinSo.test(chu);
}

export function taoLink({ tenMien, loi, cachSua }) {
  const u = new URL(NOI_NHAN);
  u.search = new URLSearchParams({
    template: 'gop-y.yml',
    title: `Góp ý: ${chuanTenMien(tenMien)}`,
    ten_mien: chuanTenMien(tenMien),
    loi: loi.trim(),
    cach_sua: cachSua.trim(),
  });
  return u.href;
}

// Tên các ô chưa hợp lệ, theo thứ tự trên form.
export function oSai({ tenMien, loi, cachSua }) {
  const dai = (v) => v.trim().length;
  const sai = [];
  if (!chuanTenMien(tenMien)) sai.push('tenMien');
  if (dai(loi) < 5 || dai(loi) > 300) sai.push('loi');
  if (dai(cachSua) < 10 || dai(cachSua) > 600) sai.push('cachSua');
  if (!sai.length && taoLink({ tenMien, loi, cachSua }).length > LINK_TOI_DA) sai.push('cachSua');
  return sai;
}
