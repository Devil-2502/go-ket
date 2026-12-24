// Đổi quy tắc của ô nhập thành lời dễ hiểu. Hàm thuần: trả về khóa câu chữ, popup lo phần ngôn ngữ.

const TOI_DA = 5;
const CHI_SO = /^\^?(\d*)(?:\\d|\[0-9\])\{(\d+)(?:,(\d+))?\}\$?$/;
const DUOI = { 'image/jpeg': '.jpg', 'image/png': '.png', 'image/webp': '.webp', 'application/pdf': '.pdf' };

function moTaMau({ mau, goiY, coKhoangTrang }) {
  const m = CHI_SO.exec(mau ?? '');
  if (m) {
    const [, dau, it, nhieu] = m;
    const tong = (n) => String(dau.length + Number(n));
    if (nhieu) return ['of_so_khoang', tong(it), tong(nhieu)];
    const trang = coKhoangTrang ? '_trang' : '';
    return dau ? [`of_so_dau${trang}`, tong(it), dau] : [`of_so_dung${trang}`, it];
  }
  return goiY?.trim() ? ['of_goi_y', goiY.trim()] : ['of_dinh_dang'];
}

function moTaFile(accept) {
  const loai = [...new Set(accept.split(',').map((x) => x.trim().toLowerCase()).filter(Boolean).map((x) => DUOI[x] ?? x))];
  return loai.length === 1 && loai[0] === 'image/*' ? ['of_file_anh'] : ['of_file', loai.join(', ')];
}

export function moTaO(o) {
  const cau = {
    typeMismatch: () => (o.loai === 'email' ? ['of_email'] : o.loai === 'url' ? ['of_url'] : ['of_dinh_dang']),
    patternMismatch: () => moTaMau(o),
    rangeUnderflow: () => ['of_min', o.min],
    rangeOverflow: () => ['of_max', o.max],
    tooShort: () => ['of_ngan', o.minLength],
    tooLong: () => ['of_dai', o.maxLength],
    badInput: () => (o.loai === 'number' ? ['of_so'] : ['of_dinh_dang']),
    file: () => moTaFile(o.accept),
    customError: () => (o.cauCuaTrang ? ['of_goi_y', o.cauCuaTrang] : ['of_dinh_dang']),
  }[o.kieu]?.() ?? ['of_dinh_dang'];
  return { ten: o.ten, khoa: cau[0], thay: cau.slice(1).map(String) };
}

export function lapDanhSachO(ds) {
  const sai = ds.filter((o) => o.kieu !== 'valueMissing');
  return { sai: sai.slice(0, TOI_DA).map(moTaO), tongSai: sai.length, trong: ds.filter((o) => o.kieu === 'valueMissing').map((o) => o.ten) };
}
