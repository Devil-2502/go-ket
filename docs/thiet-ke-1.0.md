# Gỡ Kẹt 1.0: bản thiết kế

Trạng thái: **đã duyệt** · Cập nhật 24/12/2026

## 1. Mục đích

Khi một trang web báo lỗi mà không nói rõ phải sửa gì, người dùng bấm icon Gỡ Kẹt và thấy ngay cách sửa.

Điểm mới là **kho dữ liệu mở**: trang nào, báo câu gì, phải sửa thế nào. Extension là cách để dùng kho đó. Đây là dự án cho portfolio, ưu tiên mới lạ hơn số người dùng.

## 2. Phạm vi

**Có trong 1.0**
1. Tra kho theo trang đang mở và câu báo lỗi trên trang.
2. Tự gõ câu báo lỗi để tìm trong cả kho.
3. Chỉ ra các ô form đang sai, nếu trang có ghi quy tắc trong HTML.
4. Chia sẻ cách sửa qua GitHub.
5. Giao diện tiếng Việt và tiếng Anh. Nội dung cách sửa chỉ có tiếng Việt.

**Không có trong 1.0**
- AI, tài khoản, server, chạy ngầm, theo dõi trang người dùng vào.
- Tự điền hoặc tự nộp form.
- Trang web tra lỗi, đếm lượt xác nhận (để bản sau).

## 3. Các cách đã cân nhắc

| Cách | Được | Mất |
|---|---|---|
| **A. Extension + kho trên GitHub (chọn)** | Gọn, miễn phí, làm nổi bật kho dữ liệu | Chỉ dùng trên máy tính |
| B. A + trang web tra lỗi | Dùng trên điện thoại, tìm được qua Google | Thêm việc khi kho còn ít |
| C. Extension + server riêng | Góp ý hiện ngay | Tốn tiền, phải chống spam |

Làm A trước. Khi có khoảng 30 mục đã thử lại thì làm B, dùng chung kho.

## 4. Giao diện

Popup rộng 360 px, tự theo chế độ sáng/tối của máy, dùng được bằng bàn phím.

```
Gỡ Kẹt                              hsa.edu.vn
------------------------------------------------
Tìm thấy 1 lỗi trên trang này

"Số CCCD không trùng khớp với dữ liệu
 trên Thẻ căn cước."

Vì sao   Nhập sai số CCCD, hoặc ảnh thẻ mờ.
Cách sửa Kiểm tra lại số CCCD, họ tên, ngày
         sinh, giới tính. Nếu đã đúng hết thì
         có thể bỏ qua cảnh báo và đi tiếp.

Nguồn: www.hsa.edu.vn · Chưa thử lại
------------------------------------------------
[ Gõ câu báo lỗi khác... ]     [ Chia sẻ cách sửa ]
```

Thứ tự hiển thị: lỗi khớp trong kho → ô form đang sai → lỗi khác của cùng trang (thu gọn).

### Mọi trạng thái của popup

| Tình huống | Hiện gì |
|---|---|
| Đang đọc trang | "Đang đọc trang..." |
| Có lỗi khớp | Thẻ cách sửa như hình trên |
| Không khớp, nhưng trang có trong kho | "Chưa thấy lỗi nào khớp" + lỗi khác của trang này |
| Trang chưa có trong kho | "Chưa có dữ liệu cho trang này" + ô tìm + nút Chia sẻ |
| Trang không đọc được (`chrome://`, Chrome Web Store, PDF...) | "Chrome không cho đọc trang này" + ô tìm |
| Mất mạng | Dùng kho đã lưu, không báo lỗi |
| Mục `nghi_cu` | Thêm dòng "Trang này có thể đã đổi, cách sửa có thể không còn đúng" |

## 5. Dữ liệu

`data/loi.json`:

```json
{ "phien_ban": 1, "muc": [ { "id": "...", "ten_mien": ["..."] } ] }
```

`phien_ban` giúp đổi cấu trúc sau này: extension cũ gặp số lạ thì bỏ qua file mới và dùng bản đang có.

| Trường | Bắt buộc | Quy tắc |
|---|---|---|
| `id` | có | Duy nhất, `a-z 0-9 -` |
| `trang` | có | Tên dễ hiểu, tối đa 100 ký tự |
| `ten_mien` | có | Mảng, ít nhất 1 tên miền, chữ thường, không có `https://` hay đường dẫn |
| `buoc` | có | Đang làm gì thì gặp lỗi |
| `loi` | có | Câu báo lỗi, 5 đến 300 ký tự. Câu có phần thay đổi (số MB, tên tệp) thì chỉ ghi đoạn cố định |
| `nguyen_van` | có | `true` nếu chép đúng từng chữ |
| `kieu_khop` | có | `chua` hoặc `nguyen_dong` |
| `nguyen_nhan` | có thể `null` | Để `null` nếu không biết, không đoán |
| `cach_sua` | có | Tối đa 600 ký tự, chỉ là chữ |
| `nguon` | có | Link `https://` |
| `loai_nguon` | có | `chinh_thuc`, `doanh_nghiep`, `bao_chi_blog`, `nguoi_dung` |
| `ngay_nguon` | có thể `null` | `YYYY-MM-DD` |
| `trang_thai` | có | `chua_thu`, `da_thu`, `nghi_cu` |
| `ngay_thu` | có thể `null` | Bắt buộc khi `da_thu` |

**Vòng đời một mục:** mới vào là `chua_thu` → có người tự gặp và sửa được thì `da_thu` kèm ngày → trang đổi hệ thống thì `nghi_cu` → lỗi chắc chắn không còn thì xóa khỏi file (lịch sử Git vẫn giữ).

**Không nhận:** cách lách kiểm tra danh tính, khai sai sự thật, tắt bảo mật, tải phần mềm từ nguồn lạ, thông tin cá nhân, nội dung chép nguyên bài của người khác.

## 6. Cách hoạt động

### 6.1 Khi bấm icon
1. Lấy địa chỉ tab đang mở. Không phải `http(s)` thì hiện trạng thái "không đọc được".
2. Nạp kho từ bộ nhớ; chưa có thì dùng bản đóng gói sẵn.
3. Chạy `doc-trang.js` trong trang, nhận về chữ hiển thị và danh sách ô sai.
4. So khớp, hiện kết quả.
5. Nếu kho đã lưu quá 24 giờ thì tải bản mới **sau khi** đã hiện kết quả, có thay đổi thì vẽ lại. Người dùng không phải chờ mạng.

### 6.2 Tải kho
- Địa chỉ: `https://raw.githubusercontent.com/Devil-2502/go-ket/main/data/loi.json`.
- Chờ tối đa 5 giây. Lỗi mạng, sai `phien_ban` hoặc file hỏng: giữ bản cũ, lần mở sau thử lại.
- Kiểm tra từng mục theo bảng ở phần 5, mục sai thì bỏ riêng mục đó.
- Luôn tải **cả file**, nên GitHub không biết người dùng đang ở trang nào.

### 6.3 So khớp
Hàm thuần `timLoi(kho, tenMien, chu)`, không đụng tới trình duyệt để dễ test.

1. **Tên miền** khớp khi bằng đúng, hoặc kết thúc bằng `.` + tên miền trong kho. `www.hsa.edu.vn` khớp `hsa.edu.vn`; `giahsa.edu.vn` và `hsa.edu.vn.trangla.com` thì không.
2. **Chuẩn hóa** cả hai bên: Unicode NFC, chữ thường, gộp khoảng trắng, đổi ngoặc kép cong thành thẳng, bỏ dấu câu ở cuối.
3. `chua`: câu lỗi nằm trong chữ của trang. `nguyen_dong`: có một dòng bằng đúng câu lỗi, dùng cho câu ngắn như "No data".
4. Nhiều mục cùng khớp: câu dài hơn đứng trước.

**Ô tự gõ** tìm trong cả kho: bỏ dấu tiếng Việt (kể cả đ → d), tách từ, xếp theo số từ trùng, hiện tối đa 5 mục có ít nhất một nửa số từ trùng. Nhờ vậy gõ "khong duoc phep" vẫn ra.

### 6.4 Đọc trang
- Dùng `document.body.innerText`, tối đa 200.000 ký tự. Cách này không lấy chữ người dùng đã gõ trong ô nhập.
- Đọc cả khung nhúng mà Chrome cho phép.
- Kết quả chỉ giữ trong popup, đóng popup là mất.

### 6.5 Ô form đang sai
Chỉ xét ô đang hiển thị, không bị khóa. **Bỏ qua hoàn toàn ô mật khẩu** và ô thẻ thanh toán (`autocomplete` bắt đầu bằng `cc-`).

| Trình duyệt báo | Câu hiện ra |
|---|---|
| `valueMissing` | Gộp một dòng: "Còn 3 ô bắt buộc chưa điền: ..." |
| `typeMismatch` | "Cần nhập đúng dạng email" hoặc "địa chỉ web" |
| `patternMismatch` | Dùng gợi ý `title` của trang nếu có. Nhận ra mẫu chỉ gồm số thì nói "Cần đúng N chữ số". Còn lại: "Chưa đúng định dạng trang yêu cầu" |
| `rangeUnderflow` / `rangeOverflow` | "Nhỏ nhất là ..." / "Lớn nhất là ..." |
| `tooShort` | "Cần ít nhất N ký tự" |
| File không hợp với `accept` | "Chỉ nhận file: .jpg, .png" |

Tên ô lấy theo thứ tự: nhãn `label`, `aria-label`, `placeholder`, `name`. Hiện tối đa 5 ô. Không hiện lại giá trị người dùng đã nhập.

### 6.6 Chia sẻ
1. Form trong popup có tên miền (điền sẵn), câu báo lỗi, cách sửa. Sửa được cả ba.
2. Nếu có email hoặc dãy từ 9 chữ số trở lên thì cảnh báo: "Có vẻ còn thông tin cá nhân. Góp ý này sẽ công khai."
3. Bấm tiếp thì mở `github.com/Devil-2502/go-ket/issues/new` với mẫu đã điền. Người dùng đăng nhập GitHub và **tự bấm gửi**.
4. Bạn duyệt, thêm vào `loi.json`. GitHub Actions tự kiểm tra file. Người dùng nhận được trong vòng 24 giờ ở lần mở popup tiếp theo.

## 7. Quyền, riêng tư, an toàn

| Quyền | Để làm gì |
|---|---|
| `activeTab` | Đọc trang đang mở, chỉ khi người dùng bấm icon |
| `scripting` | Chạy `doc-trang.js` trong trang đó |
| `storage` | Lưu bản kho đã tải |

- Không xin quyền truy cập mọi trang.
- Dữ liệu tải về chỉ là chữ, luôn hiện bằng `textContent`. Không chạy code tải từ mạng.
- Link nguồn chỉ mở nếu là `https://`, kèm tên miền để người dùng thấy trước.
- Tài khoản GitHub bật xác thực 2 bước, vì ai sửa được kho là sửa được nội dung người dùng đọc.

## 8. Cấu trúc repo

```
go-ket/
├── data/loi.json              kho, chỉ có một bản duy nhất
├── src/
│   ├── manifest.json          Manifest V3
│   ├── popup.html, popup.css
│   ├── popup.js               điều phối và hiển thị
│   ├── tim-loi.js             chuẩn hóa, so khớp, tìm (hàm thuần)
│   ├── kho.js                 nạp, kiểm tra, tải, lưu kho
│   ├── doc-trang.js           đọc chữ và ô form trong trang
│   ├── chia-se.js             kiểm tra và tạo link GitHub
│   ├── _locales/vi, en
│   └── icons/                 16, 48, 128 px
├── scripts/dong-goi.mjs       kiểm tra kho, gộp src + data vào dist/, tạo zip
├── tests/                     test và trang HTML giả lập
├── .github/                   mẫu góp ý, GitHub Actions
├── docs/thiet-ke-1.0.md
├── store/                     ảnh và nội dung đăng Chrome Web Store
└── README.md, PRIVACY.md, LICENSE (MIT)
```

JavaScript thuần, không thư viện khi chạy. Khi phát triển, nạp thư mục `dist/` vào Chrome.

## 9. Kiểm tra

**Test tự động (bộ test của Node)**
- Tên miền: đúng, có `www`, giả ở đầu, giả ở cuối.
- Chuẩn hóa: Unicode dựng sẵn và tổ hợp, hoa/thường, nhiều khoảng trắng, xuống dòng giữa câu.
- `nguyen_dong` không khớp khi câu nằm giữa đoạn dài.
- Tự gõ không dấu vẫn ra kết quả.
- Kho: file hỏng, sai `phien_ban`, một mục sai, mất mạng.
- Chia sẻ: ký tự đặc biệt trong link, cảnh báo thông tin cá nhân.

**Test trong Chrome:** mỗi mục trong kho có một trang giả lập, một trang bình thường không có lỗi, một form đủ các quy tắc ở 6.5, một trang có khung nhúng, và `chrome://extensions`.

## 10. Khi nào coi là xong

- Test tự động đạt, trang giả lập của mọi mục hiện đúng cách sửa.
- Trang bình thường không bị nhận nhầm.
- Mất mạng vẫn tra được.
- Tab Network chỉ có lượt tải `loi.json`, không gửi đi gì khác.
- Có mục `da_thu` trên trang thật, và mục chưa thử phải ghi rõ là chưa thử. Mốc ban đầu là 5 mục; bản 1.0 phát hành với 2 mục, phần còn lại thử tiếp sau.

## 11. Thứ tự làm

| Bước | Kết quả thấy được |
|---|---|
| 1. `tim-loi.js`, `kho.js`, test | Chạy test ra đúng cách sửa |
| 2. Popup, đọc trang, đóng gói | Nạp vào Chrome và dùng được: `v0.1.0` |
| 3. Ô tự gõ, mọi trạng thái, tiếng Anh | `v0.2.0` |
| 4. Chia sẻ, mẫu góp ý, GitHub Actions | `v0.3.0` |
| 5. Ô form đang sai | `v0.4.0` |
| 6. Thử lại một số mục, README, PRIVACY, icon | `v1.0.0` trên GitHub |
| 7. Đăng Chrome Web Store | Gửi duyệt |

## 12. Giới hạn và rủi ro

- **Kho mau cũ.** Các cổng nhà nước đang gộp về `dichvucong.gov.vn`, nên mục về hộ chiếu và thuế có thể hết đúng. Cách xử lý: `trang_thai`, và rà lại kho mỗi 3 tháng.
- **Câu lỗi đổi một chữ là không khớp.** Người dùng còn ô tự gõ và danh sách lỗi cùng trang.
- **Trang quốc tế có nhiều ngôn ngữ.** Mục của tài khoản Google, Drive và DS-160 đang ghi câu tiếng Anh, nên không tự khớp khi giao diện là tiếng Việt. Cần bổ sung câu tiếng Việt lấy từ trang thật.
- **Thông báo biến mất nhanh hoặc hộp thoại `alert`**: phải tự gõ.
- **Khung nhúng từ tên miền khác**: có thể không đọc được.
- **Muốn chia sẻ phải có tài khoản GitHub**, nên sẽ ít người góp.
