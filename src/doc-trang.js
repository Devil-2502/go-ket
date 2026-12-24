// Chạy trong trang đang mở, chỉ khi người dùng bấm icon.
// Không bao giờ trả về chữ người dùng đã nhập: chỉ có chữ đang hiện và quy tắc của các ô đang sai.
(() => {
  const BO_QUA = new Set(['hidden', 'password', 'submit', 'button', 'reset', 'image']);
  const NHAY_CAM = /(^|\s)(cc-|current-password|new-password|one-time-code)/;
  const KIEU = ['badInput', 'typeMismatch', 'patternMismatch', 'rangeUnderflow', 'rangeOverflow', 'tooShort', 'tooLong', 'stepMismatch', 'customError', 'valueMissing'];

  const gon = (s) => (s ?? '').replace(/\s+/g, ' ').replace(/[\s*:]+$/, '').trim().slice(0, 60);
  const dangHien = (e) => Boolean(e?.checkVisibility({ visibilityProperty: true, opacityProperty: true }));

  function tenO(o) {
    const nhan = o.type === 'radio' ? o.closest('fieldset')?.querySelector('legend') : o.labels?.[0];
    const theoId = (o.getAttribute('aria-labelledby') ?? '').split(/\s+/).map((id) => id && document.getElementById(id)?.innerText).filter(Boolean).join(' ');
    return [nhan?.innerText, theoId, o.getAttribute('aria-label'), o.getAttribute('placeholder'), o.name, o.id].map(gon).find(Boolean) ?? '?';
  }

  function fileSaiLoai(o) {
    const nhan = (o.accept ?? '').split(',').map((x) => x.trim().toLowerCase()).filter(Boolean);
    if (!nhan.length) return false;
    return [...o.files].some((f) => {
      const ten = f.name.toLowerCase();
      if (!f.type && !nhan.some((x) => x.startsWith('.'))) return false; // không đủ thông tin để kết luận
      return !nhan.some((x) => (x.startsWith('.') ? ten.endsWith(x) : x.endsWith('/*') ? f.type.startsWith(x.slice(0, -1)) : f.type === x));
    });
  }

  const daDien = (o) =>
    o.type === 'checkbox' || o.type === 'radio' ? o.checked !== o.defaultChecked
      : o.type === 'file' ? o.files.length > 0
        : o.tagName === 'SELECT' ? [...o.options].some((x) => x.selected !== x.defaultSelected)
          : o.value !== o.defaultValue;

  function docO() {
    const ds = [], daCoRadio = new Set();
    const tatCa = [...document.querySelectorAll('input, select, textarea')];
    const nhom = (o) => o.form ?? document;
    // Form chưa ai đụng tới thì ô trống không phải là lỗi.
    const dangDien = new Set(tatCa.filter((o) => o.type !== 'hidden' && (daDien(o) || o.matches(':user-invalid'))).map(nhom));
    for (const o of tatCa) {
      if (BO_QUA.has(o.type) || !o.willValidate || NHAY_CAM.test(o.autocomplete)) continue;
      if (!dangHien(o) && !(['file', 'checkbox', 'radio'].includes(o.type) && dangHien(o.labels?.[0]))) continue;
      const kieu = o.type === 'file' && fileSaiLoai(o) ? 'file' : KIEU.find((k) => o.validity[k]);
      if (!kieu) continue;
      if (kieu === 'valueMissing') {
        if (!dangDien.has(nhom(o))) continue;
        if (o.type === 'radio') {
          if (daCoRadio.has(o.name)) continue;
          daCoRadio.add(o.name);
        }
      }
      ds.push({
        ten: tenO(o), kieu, loai: o.type, mau: o.pattern, goiY: o.title.slice(0, 200), min: o.min, max: o.max,
        minLength: o.minLength, maxLength: o.maxLength, accept: o.accept,
        coKhoangTrang: kieu === 'patternMismatch' && /\s/.test(o.value),
        cauCuaTrang: kieu === 'customError' ? o.validationMessage.slice(0, 200) : '',
      });
      if (ds.length >= 100) break;
    }
    return ds;
  }

  let o = [];
  try {
    o = docO();
  } catch {
    // Trang có cấu trúc lạ: vẫn tra được theo chữ trên trang.
  }
  return { chu: (document.body?.innerText ?? '').slice(0, 200_000), o };
})();
