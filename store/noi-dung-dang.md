# Nội dung đăng Chrome Web Store

Mở [Developer Dashboard](https://chrome.google.com/webstore/devconsole), bấm **New item**, tải `go-ket-<phiên bản>.zip` lên, rồi chép từng phần dưới đây vào ô tương ứng.

## Tab Store listing

**Category:** Tools (hoặc mục gần nhất trong Productivity)
**Language:** Vietnamese

**Description (tiếng Việt)**

```
Trang web báo "Dữ liệu không hợp lệ" mà không nói phải sửa gì? Bấm Gỡ Kẹt để xem cách sửa ngay tại trang đó.

GỠ KẸT GIÚP BẠN
• Tìm câu báo lỗi trên trang trong một kho mở, rồi cho biết vì sao bị lỗi và sửa thế nào.
• Chỉ ra ô nào đang điền sai: thiếu số, thừa dấu cách, sai loại file, còn ô bắt buộc chưa điền.
• Tìm bằng cách gõ câu báo lỗi, không cần dấu, khi thông báo đã biến mất.
• Chia sẻ cách bạn đã tự sửa được để giúp người sau.

KHO LỖI
Kho tập trung vào các trang được dùng ở Việt Nam, còn nhỏ và đang được bổ sung. Mỗi mục đều có link nguồn và ghi rõ đã được thử lại hay chưa.

RIÊNG TƯ
• Chỉ đọc trang khi bạn bấm icon, và xử lý ngay trên máy bạn.
• Không cần tài khoản, không quảng cáo, không theo dõi.
• Mã nguồn mở: https://github.com/Devil-2502/go-ket

LƯU Ý
Gỡ Kẹt là dự án độc lập, không thuộc và không đại diện cho cơ quan hay công ty nào có tên trong kho. Tiện ích không tự điền và không tự nộp form thay bạn.
```

**Description (English)**, thêm sau khi chọn thêm ngôn ngữ English

```
A website says "Invalid data" but not what to fix? Click Gỡ Kẹt to see how to fix it, right on that page.

WHAT IT DOES
• Looks up the error message on the page in an open list, and shows why it happens and how to fix it.
• Points out which form fields are wrong: missing digits, extra spaces, wrong file type, empty required fields.
• Lets you type the error message if it has already disappeared.
• Lets you share a fix you found to help the next person.

THE LIST
It focuses on websites used in Vietnam. It is still small and growing. Fixes are written in Vietnamese for now. Every entry links to its source and says whether it has been retested.

PRIVACY
• Reads a page only when you click the icon, and processes it on your device.
• No account, no ads, no tracking.
• Open source: https://github.com/Devil-2502/go-ket

NOTE
Gỡ Kẹt is an independent project. It is not affiliated with any agency or company named in the list. It never fills in or submits forms for you.
```

**Hình ảnh**

| Ô | File |
|---|---|
| Store icon | `src/icons/128.png` |
| Screenshots | `store/anh-1.png` đến `store/anh-4.png` |
| Small promo tile | `store/anh-nho.png` |

**Homepage URL:** https://github.com/Devil-2502/go-ket
**Support URL:** https://github.com/Devil-2502/go-ket/issues

## Tab Privacy practices

**Single purpose**

```
Explain error messages and invalid form fields on the page the user is viewing, and show how to fix them.
```

**Permission justification**

`activeTab`
```
Needed to read the visible text, domain and invalid form fields of the current page, only after the user clicks the extension icon, so the error can be matched and explained.
```

`scripting`
```
Used to run one packaged script (doc-trang.js) in the current tab after the user clicks the icon. It returns the visible text and the rules of invalid fields. It does not modify the page.
```

`storage`
```
Stores the downloaded list of known errors so lookups work offline, and temporarily keeps an unfinished note the user is writing.
```

**Remote code:** chọn **No, I am not using remote code**. Nếu có ô giải thích:

```
All code is packaged. The extension only downloads a JSON data file (error messages and fixes), which is validated and displayed as plain text.
```

**Data usage:** tích **Website content**. Gỡ Kẹt đọc chữ trên trang, và Google yêu cầu khai cả dữ liệu chỉ xử lý trên máy. Đọc mô tả từng mục trên màn hình trước khi tích, và để trống các mục không đúng.

Tích cả ba cam kết ở cuối. Cả ba đều đúng với Gỡ Kẹt: không bán dữ liệu, không dùng ngoài mục đích chính, không dùng để xét tín dụng.

**Privacy policy URL:** https://github.com/Devil-2502/go-ket/blob/main/PRIVACY.md

## Trước khi bấm Submit

- [ ] Mô tả không liệt kê tên các trang trong kho. Bản nộp ngày 24/12/2026 bị từ chối vì lỗi này (Yellow Argon, quá nhiều từ khóa).
- [ ] Mô tả vẫn ghi rõ kho còn nhỏ và mỗi mục cho biết đã thử lại hay chưa.
- [ ] `PRIVACY.md` đã lên GitHub và link mở được khi không đăng nhập.
- [ ] Đã chạy `npm test` và `npm run build`, dùng đúng file zip mới nhất.
- [ ] Ảnh khớp với giao diện của phiên bản đang nộp.
- [ ] Tài khoản Google và GitHub đã bật xác thực 2 bước.
