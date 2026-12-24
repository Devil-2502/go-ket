# Bước 1: phần tra kho

**Mục tiêu:** đưa vào tên miền và chữ trên trang, nhận lại đúng cách sửa. Chưa có giao diện.
**Theo:** `docs/thiet-ke-1.0.md`, phần 5, 6.2, 6.3 và 9.
**Ràng buộc:** JavaScript thuần (ES module), không thư viện, Node 22 trở lên để chạy test.

## File

| File | Việc |
|---|---|
| `src/tim-loi.js` | Hàm thuần: chuẩn hóa, so tên miền, so khớp, tìm tự do |
| `src/kho.js` | Kiểm tra, nạp, tải, lưu kho. Mạng và bộ nhớ được truyền từ ngoài vào để test được |
| `tests/tim-loi.test.js`, `tests/kho.test.js` | Test hai file trên |
| `tests/du-lieu.test.js` | Kiểm tra chính `data/loi.json` |

## Hàm mà bước 2 sẽ dùng

- `timLoi(muc, tenMien, chu) -> muc[]`: câu dài đứng trước.
- `loiCungTrang(muc, tenMien, boQua = []) -> muc[]`
- `timTuDo(muc, cau, toiDa = 5) -> muc[]`
- `napKho({ boNho, goiSan }) -> { muc, lucTai }`
- `canTai(lucTai, bayGio) -> boolean`
- `taiKho({ tai, boNho, bayGio }) -> { muc, lucTai } | null`: `null` nghĩa là giữ bản đang có.
- `loiCuaMuc(m) -> string[]`: mảng rỗng là mục hợp lệ. Script đóng gói và GitHub Actions dùng lại.

`boNho` là `{ doc(), ghi(v) }`, đều trả về Promise.

## Tình huống dễ gây lỗi, đã có test

1. Dấu kiểu cũ và kiểu mới: "thoả mãn" và "thỏa mãn" phải khớp nhau.
2. Câu lỗi bị xuống dòng giữa chừng hoặc có ký tự ẩn.
3. Người góp ý ghi tên miền quá rộng như `gov.vn`, làm mục đó hiện ở mọi trang nhà nước.
4. File tải về rỗng hoặc mọi mục đều sai: không được ghi đè kho đang tốt.
5. Đồng hồ máy bị chỉnh lùi: vẫn phải tải lại, không kẹt mãi ở bản cũ.

## Các việc

- [x] `tim-loi.js` và test
- [x] `kho.js` và test
- [x] Test cho dữ liệu thật
