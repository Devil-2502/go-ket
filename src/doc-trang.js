// Chạy trong trang đang mở, chỉ khi người dùng bấm icon.
// innerText chỉ lấy chữ đang hiện, không lấy chữ người dùng đã gõ vào ô nhập.
(() => (document.body?.innerText ?? '').slice(0, 200_000))();
