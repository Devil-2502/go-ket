# Gỡ Kẹt

Trang web báo lỗi mà không nói phải sửa gì? Bấm Gỡ Kẹt để xem cách sửa ngay tại trang đó.

Phía sau là một **kho mở** ghi lại: trang nào, báo câu gì, và sửa thế nào.

**[Cài từ Chrome Web Store](https://chromewebstore.google.com/detail/ibmagmnehnlfpjkjjlmbhplcigglfaoo)** (miễn phí, Chrome 120 trở lên trên máy tính)

![Gỡ Kẹt hiện cách sửa ngay trên trang đang báo lỗi](store/anh-1.png)

## Ví dụ

| Trang | Báo lỗi | Cách sửa |
|---|---|---|
| Thi HSA | Số CCCD không trùng khớp với dữ liệu trên Thẻ căn cước | Kiểm tra lại thông tin. Nếu đã đúng hết thì có thể bỏ qua cảnh báo và đi tiếp |
| Hộ chiếu online | Khoảng cách giữa 2 mắt quá nhỏ (pixel) | Cắt ảnh sát khuôn mặt hơn, hoặc chụp lại |

## Kho dữ liệu

Tất cả nằm trong [`data/loi.json`](data/loi.json), mỗi mục đều có link nguồn.

Hầu hết các mục được tổng hợp từ nguồn có sẵn và **chưa được thử lại trên trang thật** (`"trang_thai": "chua_thu"`). Mục đã tự thử và sửa được ghi `da_thu` kèm ngày. Mục ghi `nghi_cu` có thể không còn đúng.

Dự án này không thuộc và không đại diện cho cơ quan hay công ty nào có tên trong kho.

## Cài đặt

Cách nhanh nhất là [cài từ Chrome Web Store](https://chromewebstore.google.com/detail/ibmagmnehnlfpjkjjlmbhplcigglfaoo).

Muốn chạy từ mã nguồn thì cần thêm Node.js 22 trở lên, không phải cài thư viện nào:

1. Tải repo về, mở terminal trong thư mục đó và chạy `npm run build`.
2. Mở `chrome://extensions`, bật **Developer mode**.
3. Bấm **Load unpacked** và chọn thư mục `dist`.

Chạy test: `npm test`

## Riêng tư

Gỡ Kẹt chỉ đọc trang khi bạn bấm icon, và xử lý ngay trên máy bạn. Thứ duy nhất nó tải từ mạng là file `loi.json` ở repo này, tối đa một lần mỗi ngày.

Khi bạn bấm **Chia sẻ cách sửa**, nội dung chỉ được điền sẵn vào GitHub. Bạn xem lại và tự bấm gửi.

Chi tiết: [Chính sách riêng tư](PRIVACY.md).

## Đóng góp

Bạn từng gặp và tự sửa được một lỗi khó hiểu? Bấm **Chia sẻ cách sửa** trong Gỡ Kẹt, hoặc [mở mẫu góp ý](https://github.com/Devil-2502/go-ket/issues/new?template=gop-y.yml).

Lỗi mà bạn tự gặp quý hơn lỗi chép từ nơi khác. Kho không nhận cách lách kiểm tra danh tính, khai sai, tắt bảo mật, và không nhận thông tin cá nhân.

## Tiến độ

- [x] Kho dữ liệu và phần tra kho
- [x] Popup, đọc trang, đóng gói
- [x] Ô tự gõ để tìm, giao diện tiếng Anh
- [x] Chỉ ra ô form đang sai
- [x] Chia sẻ cách sửa qua GitHub
- [x] Phát hành 1.0
- [x] Đăng Chrome Web Store
- [ ] Thử lại thêm các mục trong kho trên trang thật

Chi tiết: [bản thiết kế](docs/thiet-ke-1.0.md).

## Giấy phép

[MIT](LICENSE)
