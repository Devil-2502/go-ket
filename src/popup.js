import { napKho, canTai, taiKho } from './kho.js';
import { tenMienCua, lapKetQua } from './ket-qua.js';
import { timTuDo } from './tim-loi.js';
import { lapDanhSachO } from './o-form.js';
import { ganFormChiaSe } from './form-chia-se.js';

const t = (khoa, ...thay) => chrome.i18n.getMessage(khoa, thay.map(String));
const vung = document.getElementById('ket-qua');
const oTim = document.getElementById('o-tim');

// Kho đã lưu chỉ dùng cho đúng phiên bản đã lưu nó: cài bản mới thì dùng kho đi kèm bản đó.
const ban = chrome.runtime.getManifest().version;
const boNho = {
  doc: async () => {
    const { kho } = await chrome.storage.local.get('kho');
    return kho?.ban === ban ? kho : undefined;
  },
  ghi: (kho) => chrome.storage.local.set({ kho: { ...kho, ban } }),
};
const goiSan = async () => (await fetch(chrome.runtime.getURL('data/loi.json'))).json();

// Luôn gán chữ bằng textContent: dữ liệu tải về không bao giờ được hiểu là HTML.
function tao(the, lop, chu) {
  const e = document.createElement(the);
  if (lop) e.className = lop;
  if (chu !== undefined) e.textContent = chu;
  return e;
}

function noiDungMuc(m) {
  const ds = [];
  if (m.trang_thai === 'nghi_cu') ds.push(tao('p', 'canh', t('nghi_cu')));
  ds.push(tao('h2', '', t('cach_sua')), tao('p', 'sua', m.cach_sua));
  if (m.nguyen_nhan) ds.push(tao('h2', 'vi-sao-nhan', t('vi_sao')), tao('p', 'vi-sao', m.nguyen_nhan));
  const nguon = tao('p', 'nguon', t('nguon') + ' ');
  const link = tao('a', '', new URL(m.nguon).hostname);
  Object.assign(link, { href: m.nguon, target: '_blank', rel: 'noopener noreferrer' });
  nguon.append(link);
  if (m.trang_thai === 'chua_thu') nguon.append(' · ' + t('chua_thu'));
  if (m.trang_thai === 'da_thu') nguon.append(' · ' + t('da_thu', m.ngay_thu.split('-').reverse().join('/')));
  ds.push(nguon);
  return ds;
}

function theLoi(m, kemTrang = false) {
  const the = tao('article', 'the');
  if (kemTrang) the.append(tao('p', 'trang', m.trang));
  the.append(tao('p', 'cau-loi', m.loi), ...noiDungMuc(m));
  return the;
}

function gapLoi(m, kemTrang = false) {
  const gap = tao('details');
  gap.append(tao('summary', '', m.loi));
  if (kemTrang) gap.append(tao('p', 'trang', m.trang));
  gap.append(...noiDungMuc(m));
  return gap;
}

// Mục đầu hiện đủ, các mục sau thu gọn để khỏi phải cuộn dài.
const danhSach = (muc, kemTrang) => muc.map((m, i) => (i === 0 ? theLoi(m, kemTrang) : gapLoi(m, kemTrang)));

function thayNoiDung(ds, coMuc) {
  const ghiChu = t('ngon_ngu_kho');
  if (coMuc && ghiChu) ds.push(tao('p', 'ghi-chu', ghiChu));
  vung.replaceChildren(...ds);
  vung.scrollTop = 0;
}

function hienTimKiem(muc) {
  if (muc.length) thayNoiDung([tao('p', 'tieu-de', t('tim_ra', muc.length)), ...danhSach(muc, true)], true);
  else thayNoiDung([tao('p', 'tieu-de', t('tim_khong_ra')), tao('p', 'goi-y', t('tim_khong_ra_goi_y'))]);
}

function phanOForm({ sai, tongSai, trong }) {
  if (!sai.length && !trong.length) return [];
  const phan = tao('section', 'o-form');
  phan.append(tao('p', 'tieu-de', t('of_tieu_de')));
  const ul = tao('ul');
  for (const o of sai) {
    const li = tao('li');
    li.append(tao('strong', '', o.ten), ': ' + t(o.khoa, ...o.thay));
    ul.append(li);
  }
  if (tongSai > sai.length) ul.append(tao('li', '', t('of_con_nua', tongSai - sai.length)));
  if (trong.length) {
    const dau = trong.slice(0, 5).join(', ');
    ul.append(tao('li', '', t('of_trong', trong.length, trong.length > 5 ? `${dau}...` : dau)));
  }
  phan.append(ul);
  return [phan];
}

function hien({ kieu, khop, cungTrang }, oForm) {
  const ds = [];
  const phanO = phanOForm(oForm);
  if (kieu === 'co') {
    ds.push(tao('p', 'tieu-de', t('tim_thay', khop.length)), ...danhSach(khop), ...phanO);
  } else {
    const cau = {
      chua_khop: [t('chua_khop'), t('chua_khop_goi_y')],
      chua_co_trang: [t('chua_co_trang'), t('chua_co_trang_goi_y')],
      khong_doc_duoc: [t('khong_doc_duoc'), t('khong_doc_duoc_goi_y')],
    }[kieu];
    ds.push(...phanO, tao('p', phanO.length ? 'goi-y' : 'tieu-de', cau[0]), tao('p', 'goi-y', cau[1]));
  }
  if (cungTrang.length) {
    const khac = tao('details');
    khac.open = kieu === 'chua_khop' && cungTrang.length <= 5;
    khac.append(tao('summary', '', t('loi_khac', cungTrang.length)), ...cungTrang.map((m) => gapLoi(m)));
    ds.push(khac);
  }
  thayNoiDung(ds, khop.length + cungTrang.length > 0);
}

async function docTrang(tabId) {
  try {
    const khung = await chrome.scripting.executeScript({ target: { tabId, allFrames: true }, files: ['doc-trang.js'] });
    const doc = khung.map((k) => k.result).filter(Boolean);
    return { chu: doc.map((d) => d.chu).join('\n'), o: doc.flatMap((d) => d.o) };
  } catch {
    return null; // Chrome chặn trang này.
  }
}

async function chay() {
  document.documentElement.lang = chrome.i18n.getMessage('@@ui_locale').startsWith('vi') ? 'vi' : 'en';
  oTim.placeholder = t('o_tim');
  oTim.setAttribute('aria-label', t('o_tim'));
  vung.replaceChildren(tao('p', 'goi-y', t('dang_doc')));
  const [[tab], kho] = await Promise.all([chrome.tabs.query({ active: true, currentWindow: true }), napKho({ boNho, goiSan })]);
  const tenMien = tenMienCua(tab?.url);
  document.getElementById('ten-mien').textContent = tenMien ?? '';
  ganFormChiaSe({ t, tenMien, cauDangGo: () => oTim.value });
  const trang = tenMien === null ? null : await docTrang(tab.id);
  const chu = trang?.chu ?? null;
  const oForm = lapDanhSachO(trang?.o ?? []);

  let { muc } = kho;
  const veLai = () => (oTim.value.trim() ? hienTimKiem(timTuDo(muc, oTim.value)) : hien(lapKetQua(muc, tenMien, chu), oForm));
  oTim.addEventListener('input', veLai);
  veLai();
  if (!vung.querySelector('.the, .o-form') && document.activeElement === document.body) oTim.focus(); // chưa có kết quả thì gõ tìm được ngay

  // Đã có kết quả rồi mới tải bản mới, để người dùng không phải chờ mạng.
  if (!canTai(kho.lucTai, Date.now())) return;
  const moi = await taiKho({ tai: (...a) => fetch(...a), boNho, bayGio: Date.now() });
  if (moi && JSON.stringify(moi.muc) !== JSON.stringify(muc)) {
    muc = moi.muc;
    veLai();
  }
}

chay();
