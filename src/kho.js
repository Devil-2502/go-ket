// Kiểm tra, nạp, tải và lưu kho. Mạng và bộ nhớ được truyền từ ngoài vào.

export const PHIEN_BAN = 1;
export const HAN_KHO = 24 * 60 * 60 * 1000;
export const DIA_CHI_KHO = 'https://raw.githubusercontent.com/Devil-2502/go-ket/main/data/loi.json';
const CHO_TOI_DA = 5000;
const DAI_TOI_DA = 2_000_000;

// Đuôi dùng chung: ghi các đuôi này vào kho sẽ làm mục hiện ở trang không liên quan.
const DUOI_CHUNG = new Set(['gov.vn', 'com.vn', 'edu.vn', 'net.vn', 'org.vn', 'co.uk', 'com.au', 'co.jp', 'github.io']);

const laChu = (v, min, max) => typeof v === 'string' && v.trim().length >= min && v.length <= max;
export const laTenMien = (d) =>
  typeof d === 'string' && /^([a-z0-9]([a-z0-9-]*[a-z0-9])?\.)+[a-z][a-z0-9-]*[a-z0-9]$/.test(d) && !DUOI_CHUNG.has(d);
const laNgay = (v) => {
  if (typeof v !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(v)) return false;
  const d = new Date(v + 'T00:00:00Z');
  return !Number.isNaN(d.getTime()) && d.toISOString().startsWith(v);
};
const laHttps = (v) => typeof v === 'string' && URL.canParse(v) && new URL(v).protocol === 'https:';
const trong = (...ds) => (v) => ds.includes(v);
const hoacNull = (f) => (v) => v === null || f(v);

const QUY_TAC = {
  id: (v) => typeof v === 'string' && /^[a-z0-9-]{1,80}$/.test(v),
  trang: (v) => laChu(v, 1, 100),
  ten_mien: (v) => Array.isArray(v) && v.length > 0 && v.every(laTenMien),
  buoc: (v) => laChu(v, 1, 200),
  loi: (v) => laChu(v, 5, 300),
  nguyen_van: (v) => typeof v === 'boolean',
  kieu_khop: trong('chua', 'nguyen_dong'),
  nguyen_nhan: hoacNull((v) => laChu(v, 1, 600)),
  cach_sua: (v) => laChu(v, 1, 600),
  nguon: laHttps,
  loai_nguon: trong('chinh_thuc', 'doanh_nghiep', 'bao_chi_blog', 'nguoi_dung'),
  ngay_nguon: hoacNull(laNgay),
  trang_thai: trong('chua_thu', 'da_thu', 'nghi_cu'),
  ngay_thu: hoacNull(laNgay),
};

export function loiCuaMuc(m) {
  if (typeof m !== 'object' || m === null) return ['mục không phải object'];
  const loi = Object.keys(QUY_TAC).filter((k) => !QUY_TAC[k](m[k])).map((k) => `trường "${k}" không hợp lệ`);
  if (m.trang_thai === 'da_thu' && m.ngay_thu === null) loi.push('"da_thu" phải có "ngay_thu"');
  return loi;
}

// Trả về các mục dùng được, hoặc null nếu cả file không dùng được.
export function docKho(file) {
  if (file?.phien_ban !== PHIEN_BAN || !Array.isArray(file.muc)) return null;
  const daCo = new Set();
  const muc = file.muc.filter((m) => {
    if (loiCuaMuc(m).length || daCo.has(m.id)) return false;
    daCo.add(m.id);
    return true;
  });
  return muc.length ? muc : null;
}

export async function napKho({ boNho, goiSan }) {
  try {
    const luu = await boNho.doc();
    const muc = docKho(luu?.kho);
    if (muc) return { muc, lucTai: luu.lucTai };
  } catch {
    // Bộ nhớ hỏng thì dùng bản đóng gói bên dưới.
  }
  return { muc: docKho(await goiSan()) ?? [], lucTai: 0 };
}

export function canTai(lucTai, bayGio) {
  const tuoi = bayGio - lucTai;
  return !(tuoi >= 0 && tuoi < HAN_KHO);
}

// null nghĩa là không có bản mới dùng được, cứ giữ bản đang có.
export async function taiKho({ tai, boNho, bayGio }) {
  let kho;
  try {
    const tra = await tai(DIA_CHI_KHO, { signal: AbortSignal.timeout(CHO_TOI_DA), credentials: 'omit', cache: 'no-cache' });
    if (!tra.ok) return null;
    const chu = await tra.text();
    if (chu.length > DAI_TOI_DA) return null;
    kho = JSON.parse(chu);
  } catch {
    return null;
  }
  const muc = docKho(kho);
  if (!muc) return null;
  try {
    await boNho.ghi({ kho, lucTai: bayGio });
  } catch {
    // Không lưu được thì lần sau tải lại.
  }
  return { muc, lucTai: bayGio };
}
