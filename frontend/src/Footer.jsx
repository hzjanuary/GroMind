// src/Footer.jsx
import React from 'react';
import { Link } from 'react-router-dom';
import { FlaskConical } from 'lucide-react';
import { GroMindLogoMark } from './components/GroceryArtwork.jsx';
import { useDemo } from './hooks/useDemo.js';

function Footer() {
  const { isDemoMode, isPublicDemo, enableDemoMode, disableDemoMode } = useDemo();

  return (
    <footer className="w-full bg-[#143725] dark:bg-[#0C1711] text-[#FAF6EE] mt-16 border-t border-[#254F38]">
      <div className="container mx-auto px-4 py-12">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          {/* Brand summary */}
          <div className="space-y-3">
            <Link to="/" className="inline-flex items-center gap-2.5">
              <GroMindLogoMark className="h-9 w-9" />
              <div>
                <span className="text-xl font-bold tracking-tight block leading-none">
                  GroMind
                </span>
                <span className="text-xs text-[#C7D9CD]">
                  Đi chợ thông minh mỗi ngày
                </span>
              </div>
            </Link>
            <p className="text-sm text-[#D6E3DA]/85 leading-relaxed">
              Cửa hàng nông sản &amp; thực phẩm thiết yếu kết hợp trợ lý công thức
              Minder giúp bạn chuẩn bị bữa cơm tươi ngon, tiết kiệm thời gian.
            </p>
          </div>

          {/* Quick storefront navigation */}
          <div>
            <h3 className="font-semibold text-sm uppercase tracking-wider text-[#F2B37E] mb-3">
              Khám phá
            </h3>
            <ul className="space-y-2 text-sm text-[#DCE7DF]">
              <li>
                <Link to="/" className="hover:text-white hover:underline">
                  Trang chủ cửa hàng
                </Link>
              </li>
              <li>
                <Link to="/favorites" className="hover:text-white hover:underline">
                  Sản phẩm yêu thích
                </Link>
              </li>
              <li>
                <Link to="/orders" className="hover:text-white hover:underline">
                  Đơn hàng của tôi
                </Link>
              </li>
              <li>
                <Link to="/account" className="hover:text-white hover:underline">
                  Tài khoản &amp; Địa chỉ
                </Link>
              </li>
            </ul>
          </div>

          {/* Store contact */}
          <div>
            <h3 className="font-semibold text-sm uppercase tracking-wider text-[#F2B37E] mb-3">
              Tính năng cửa hàng
            </h3>
            <ul className="space-y-2.5 text-sm text-[#DCE7DF]">
              <li>Duyệt và lọc danh mục thực phẩm</li>
              <li>Lưu địa chỉ và theo dõi đơn hàng</li>
              <li>Khám phá gợi ý nấu ăn với Minder</li>
            </ul>
          </div>

          {/* Explicit opt-in local preview control or locked read-only public demo notice */}
          <div>
            {isPublicDemo ? (
              <>
                <h3 className="font-semibold text-sm uppercase tracking-wider text-[#F2B37E] mb-3">
                  Bản xem trước công khai (chỉ đọc)
                </h3>
                <p className="text-xs text-[#C7D9CD] leading-relaxed mb-3">
                  Phiên bản này chạy hoàn toàn bằng dữ liệu mẫu tổng hợp. Không kết
                  nối máy chủ, không đăng nhập, không gửi đơn thật và không gọi AI.
                </p>
                <span className="inline-flex items-center gap-2 rounded-lg border border-[#3E6F54] bg-[#1D4832] px-3 py-2 text-xs font-medium text-[#FAF6EE]">
                  <FlaskConical className="h-3.5 w-3.5 text-[#F2B37E]" aria-hidden="true" />
                  Chế độ chỉ đọc · Dữ liệu mẫu
                </span>
              </>
            ) : (
              <>
                <h3 className="font-semibold text-sm uppercase tracking-wider text-[#F2B37E] mb-3">
                  Chế độ xem thử cục bộ
                </h3>
                <p className="text-xs text-[#C7D9CD] leading-relaxed mb-3">
                  Mặc định cửa hàng kết nối dữ liệu thực từ máy chủ. Bạn chỉ bật chế độ
                  dữ liệu mẫu khi muốn xem giao diện ngoại tuyến (không gửi đơn thật).
                </p>
                <button
                  type="button"
                  onClick={isDemoMode ? disableDemoMode : enableDemoMode}
                  className="inline-flex items-center gap-2 rounded-lg border border-[#3E6F54] bg-[#1D4832] hover:bg-[#255A3F] px-3 py-2 text-xs font-medium text-[#FAF6EE] transition-colors cursor-pointer"
                >
                  <FlaskConical className="h-3.5 w-3.5 text-[#F2B37E]" aria-hidden="true" />
                  {isDemoMode
                    ? 'Thoát chế độ dữ liệu mẫu'
                    : 'Xem thử dữ liệu mẫu cục bộ'}
                </button>
              </>
            )}
          </div>
        </div>

        <div className="border-t border-[#27523A] mt-10 pt-6 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-[#C7D9CD]">
          <span>© {new Date().getFullYear()} GroMind. Tất cả quyền được bảo lưu.</span>
          <span>Nông sản tươi mỗi ngày · Đi chợ gọn nhẹ</span>
        </div>
      </div>
    </footer>
  );
}

export default Footer;
