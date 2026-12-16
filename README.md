# GroMind · Đi chợ thông minh

Ứng dụng demo mua sắm thực phẩm tiếng Việt: danh mục, tìm kiếm có/không dấu, giỏ hàng, yêu thích, tài khoản, đơn hàng và trợ lý công thức Minder. Frontend React/Vite; API Express/MongoDB; Gemini chỉ dùng cho các chức năng công thức được kết nối.

## Xem giao diện không cần dữ liệu thật

Cần Node.js 22.12+ và npm.

```sh
git clone https://github.com/hzjanuary/gromind-storefront.git
cd gromind-storefront/frontend
npm ci
npm run dev -- --host 127.0.0.1
```

Mở địa chỉ Vite hiện ra rồi chọn **Xem thử dữ liệu mẫu cục bộ**. Chế độ này dùng một danh mục minh họa, giỏ riêng theo tab, không đăng nhập, gọi Gemini hay gửi đơn thật. Quay về dữ liệu thật từ thanh thông báo.

## Chạy cùng backend

1. Tạo `backend/.env` từ `backend/.env.example`. Dùng một cơ sở dữ liệu thử nghiệm riêng; điền `JWT_SECRET` ngẫu nhiên, giữ khóa Gemini ở backend. Không dùng dữ liệu khách hàng thật để trình diễn.
2. Trong `backend/`, chạy `npm ci`, sau đó `npm start`.
3. Trong `frontend/`, chạy `npm ci` và `npm run dev`. Vite chuyển `/api` sang `http://127.0.0.1:5000`; có thể đổi đích dev qua biến môi trường tiến trình `VITE_DEV_API_TARGET`.
4. Khi triển khai frontend tách riêng, đặt `VITE_API_BASE_URL=https://api.example.com/api` trước lúc build; để trống nếu reverse proxy production đã chuyển `/api` đến Express. Frontend không tự chuyển sang dữ liệu mẫu khi mất kết nối.

Phần thanh toán tạo bản ghi đơn hàng; không có cổng thanh toán trực tuyến. Giá đơn được xác nhận từ danh mục hiện tại trên máy chủ, không tự chấp nhận tổng cũ khi giá thay đổi. Khuyến mãi hết hạn không được áp dụng. Thiết lập quyền admin, dữ liệu và chính sách cửa hàng theo môi trường trước khi công khai.

## Kiểm tra

```sh
npm --prefix frontend run lint
npm --prefix frontend test
npm --prefix frontend run build
npm --prefix backend test
```

Các tests dùng dữ liệu tổng hợp. Không cần MongoDB hoặc khóa AI để chạy các bài test trên.
