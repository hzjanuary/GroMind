# GroMind · Đi chợ thông minh

**[Mở demo GroMind](https://gromind-storefront-demo.vercel.app/)** · Dữ liệu mẫu, không cần tài khoản, không tạo đơn thật.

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

## Bản xem trước công khai tĩnh (Public Demo)

Cờ biên dịch `VITE_PUBLIC_DEMO=true` (khớp đúng chuỗi `'true'`) khóa frontend vào chế độ xem trước công khai chỉ đọc bằng dữ liệu mẫu tổng hợp:

- Khởi động thẳng vào dữ liệu mẫu ngay từ lần tải đầu tiên, hiển thị nhãn chỉ đọc và ẩn mọi nút chuyển sang dữ liệu thật trên toàn bộ màn hình.
- Các đường dẫn trực tiếp (sản phẩm, danh mục, `/checkout`, `/account`, `/orders`, `/favorites`, `/admin`) đều mở được bằng dữ liệu mẫu hoặc thông báo không khả dụng an toàn; không đọc/ghi khóa đăng nhập, không đặt đơn hàng thật và không gọi Gemini AI.
- Ngoài lớp chặn ở giao diện, `apiClient` tự từ chối mọi yêu cầu mạng ngay tại trình duyệt (fail-closed) trước khi phát sinh HTTP request. Khi không đặt cờ, hành vi kết nối backend và tùy chọn xem thử cục bộ được giữ nguyên.

**Ảnh danh mục mẫu:** 12 ảnh minh họa GroMind tạo bằng AI, không đại diện cho hàng hóa hoặc bao bì thật. Tham khảo cách trưng bày và hình dáng nguyên liệu từ [Bách hóa XANH](https://www.bachhoaxanh.com/rau-sach/cai-bo-xoi-tui-300gr), [Kingfoodmart](https://kingfoodmart.com/duong/duong-phen-vang-thien-nhien-pro-bien-hoa-tui-500g-1-tui-59410) và [Cún Giỏ](https://cungiominimart.com/cam-sanh-huu-co-chin-cay-trang-trai-ltt.html); không tải về hay nhúng ảnh của các cửa hàng.

Build bản tĩnh chỉ gồm frontend (không dùng backend hay secrets):

```sh
npm --prefix frontend ci
npm --prefix frontend run build:demo
```

Cấu hình `vercel.json` ở thư mục gốc dùng script `build:demo`, xuất gói tĩnh từ `frontend/dist`, rewrite các đường dẫn SPA về `/index.html`, và `.vercelignore` loại trừ `backend/`.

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
