// Form góp ý trong popup. Không gửi gì đi: chỉ mở GitHub với nội dung đã điền.
import { coThongTinCaNhan, oSai, taoLink } from './chia-se.js';

const $ = (id) => document.getElementById(id);
const O = ['tenMien', 'loi', 'cachSua'];
const giaTri = () => Object.fromEntries(O.map((k) => [k, $(`cs-${k}`).value]));

// Popup tự đóng khi bấm ra ngoài, ví dụ để chép câu báo lỗi. Bản nháp nằm trong bộ nhớ tạm,
// không ghi xuống ổ đĩa và mất khi tắt Chrome.
const nhap = {
  doc: async () => (await chrome.storage.session.get('nhap')).nhap,
  ghi: (v) => chrome.storage.session.set({ nhap: v }),
  xoa: () => chrome.storage.session.remove('nhap'),
};

export async function ganFormChiaSe({ t, tenMien, cauDangGo }) {
  const form = $('chia-se');
  const phanTra = [$('o-tim'), $('ket-qua'), document.querySelector('footer')];
  const nhan = { tenMien: 'cs_trang', loi: 'cs_loi', cachSua: 'cs_cach' };
  const cauSai = { tenMien: t('cs_trang_sai'), loi: t('cs_loi_sai'), cachSua: t('cs_cach_sai') };
  for (const k of O) form.querySelector(`label[for="cs-${k}"]`).textContent = t(nhan[k]);
  $('cs-mo-dau').textContent = t('chia_se_mo_dau');
  $('cs-cong-khai').textContent = t('cs_cong_khai');
  $('cs-ca-nhan').textContent = t('cs_ca_nhan');
  $('mo-chia-se').textContent = t('chia_se');
  form.querySelector('.chinh').textContent = t('cs_tiep');
  $('cs-quay-lai').textContent = t('cs_quay_lai');

  const chuyen = (moForm) => {
    form.hidden = !moForm;
    for (const e of phanTra) e.hidden = moForm;
  };
  const danhDau = (ds) => {
    for (const k of O) {
      const sai = ds.includes(k), p = $(`cs-${k}-sai`), o = $(`cs-${k}`);
      p.textContent = sai ? cauSai[k] : '';
      p.hidden = !sai;
      if (sai) {
        o.setAttribute('aria-invalid', 'true');
        o.setAttribute('aria-describedby', p.id);
      } else {
        o.removeAttribute('aria-invalid');
        o.removeAttribute('aria-describedby');
      }
    }
  };
  const soatCaNhan = () => {
    const v = giaTri();
    $('cs-ca-nhan').hidden = !(coThongTinCaNhan(v.loi) || coThongTinCaNhan(v.cachSua));
  };
  const mo = (v, tieuDiem) => {
    for (const k of O) $(`cs-${k}`).value = v[k] ?? '';
    danhDau([]);
    soatCaNhan();
    chuyen(true);
    $(`cs-${tieuDiem}`).focus();
  };

  const luuNhap = () => nhap.ghi({ ...giaTri(), moTu: tenMien });
  const coNoiDung = (v) => Boolean(v?.loi.trim() || v?.cachSua.trim());

  $('mo-chia-se').addEventListener('click', async () => {
    const cu = await nhap.doc();
    if (coNoiDung(cu)) return mo(cu, 'cachSua');
    const loi = cauDangGo().trim();
    mo({ tenMien: tenMien ?? '', loi }, !tenMien ? 'tenMien' : loi ? 'cachSua' : 'loi');
  });
  form.addEventListener('input', (e) => {
    const k = e.target.id.replace('cs-', '');
    if (e.target.getAttribute('aria-invalid') && !oSai(giaTri()).includes(k)) danhDau(O.filter((x) => x !== k && $(`cs-${x}`).getAttribute('aria-invalid')));
    soatCaNhan();
    luuNhap();
  });
  $('cs-quay-lai').addEventListener('click', async () => {
    // Giữ bản nháp để bấm Chia sẻ là viết tiếp được, nhưng không tự mở form lần sau.
    const v = giaTri();
    if (coNoiDung(v)) await nhap.ghi(v);
    else await nhap.xoa();
    chuyen(false);
    $('mo-chia-se').focus();
  });
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const v = giaTri();
    const sai = oSai(v);
    danhDau(sai);
    if (sai.length) return $(`cs-${sai[0]}`).focus();
    await nhap.xoa();
    await chrome.tabs.create({ url: taoLink(v) });
  });

  // Chỉ tự mở lại ở đúng trang đang viết dở. Ở trang khác, popup vẫn tra lỗi như thường.
  const cu = await nhap.doc();
  if (coNoiDung(cu) && 'moTu' in cu && cu.moTu === tenMien) mo(cu, 'cachSua');
}
