# Gỡ Kẹt

Trang web báo lỗi mà không nói phải sửa gì? Gỡ Kẹt là một **kho mở** ghi lại: trang nào, báo câu gì, và sửa thế nào.

> **Đang xây dựng.** Hiện đã có kho dữ liệu và phần tra kho. Extension cho Chrome chưa dùng được.

## Ví dụ

| Trang | Báo lỗi | Cách sửa |
|---|---|---|
| Thi HSA | Số CCCD không trùng khớp với dữ liệu trên Thẻ căn cước | Kiểm tra lại thông tin. Nếu đã đúng hết thì có thể bỏ qua cảnh báo và đi tiếp |
| Hộ chiếu online | Khoảng cách giữa 2 mắt quá nhỏ (pixel) | Cắt ảnh sát khuôn mặt hơn, hoặc chụp lại |

## Kho dữ liệu

Tất cả nằm trong [`data/loi.json`](data/loi.json), mỗi mục đều có link nguồn.

Các mục hiện được tổng hợp từ trang hướng dẫn và **chưa được thử lại trên trang thật** (`"trang_thai": "chua_thu"`). Mục ghi `nghi_cu` có thể không còn đúng.

Dự án này không thuộc và không đại diện cho cơ quan hay công ty nào có tên trong kho.

## Chạy thử

Cần Node.js 22 trở lên, không phải cài thêm thư viện:

```
npm test
```

## Tiến độ

- [x] Kho dữ liệu và phần tra kho
- [ ] Popup, đọc trang, đóng gói
- [ ] Ô tự gõ để tìm, giao diện tiếng Anh
- [ ] Chỉ ra ô form đang sai
- [ ] Chia sẻ cách sửa qua GitHub
- [ ] Phát hành 1.0

Chi tiết: [bản thiết kế](docs/thiet-ke-1.0.md).

## Giấy phép

[MIT](LICENSE)
