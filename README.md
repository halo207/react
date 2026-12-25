# Letters Social Mini 4.0

Ứng dụng bảng tin mini được xây dựng với React và Vite để thực hành
Component, Props, State, `map()`, `useEffect` và form Controlled/Uncontrolled.
Phiên bản 4.0 bổ sung kết nối REST API bằng `fetch`, `useEffect`, GET/POST,
Loading/Error và nút tải lại dữ liệu.

Khi mở ứng dụng, người dùng sẽ đăng nhập hoặc đăng ký trước khi vào bảng tin.
Đăng nhập/đăng ký hiện là bản demo phía trình duyệt; dự án chưa có máy chủ xác
thực, vì vậy không dùng mật khẩu thật hoặc xem đây là xác thực an toàn.

Giao diện bảng tin có tìm kiếm, lọc chủ đề, bài đã thích và bài đã lưu.

## Chức năng

- Hiển thị 5 bài viết mẫu.
- Tải bài viết từ JSONPlaceholder và gửi bài mới bằng REST API.
- Thích bài viết, cập nhật số lượt thích và hiển thị hiệu ứng trái tim.
- Tìm kiếm bài viết, lọc theo chủ đề/trạng thái thích và lưu bài viết trong phiên.
- Đăng ký, đăng nhập và đăng xuất tài khoản demo trong phiên hiện tại.
- Ẩn hoặc hiện bảng tin.
- Đăng bài mới với xác thực và làm sạch dữ liệu đầu vào.
- Gửi góp ý nhanh bằng `useRef`.
- Cập nhật tiêu đề tab theo số lượng bài viết.

## Chạy dự án

```sh
npm install
npm run dev
```

Mở địa chỉ localhost được hiển thị trong terminal.

## Bản trực tuyến

https://halo207.github.io/react/

Mỗi lần đẩy thay đổi lên nhánh `main`, GitHub Actions sẽ build và cập nhật trang.
