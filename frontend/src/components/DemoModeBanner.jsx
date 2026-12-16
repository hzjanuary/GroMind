// src/components/DemoModeBanner.jsx
import React from 'react';
import { FlaskConical, RotateCcw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useDemo } from '../hooks/useDemo.js';
import { PUBLIC_DEMO_BANNER_LABEL } from '../lib/demoConfig.js';

export default function DemoModeBanner() {
  const { isDemoMode, isPublicDemo, canExitDemo, disableDemoMode } = useDemo();

  if (!isDemoMode) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="w-full bg-[#FEF1E6] dark:bg-[#2F1F15] border-b border-[#E8B894] dark:border-[#6A3C1F] text-[#7D3110] dark:text-[#F6C4A4]"
    >
      <div className="container mx-auto px-4 py-2.5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 text-xs sm:text-sm">
        <div className="flex items-center gap-2">
          <FlaskConical className="h-4 w-4 shrink-0 text-[#D95D22]" aria-hidden="true" />
          {isPublicDemo ? (
            <p>
              <strong className="font-semibold">{PUBLIC_DEMO_BANNER_LABEL}:</strong>{' '}
              Đang hiển thị danh mục minh họa tổng hợp. Không kết nối máy chủ, không đăng nhập, không đặt đơn thật và không gọi AI.
            </p>
          ) : (
            <p>
              <strong className="font-semibold">Chế độ dữ liệu mẫu cục bộ:</strong>{' '}
              Đang hiển thị danh mục minh họa ngoại tuyến. Không đặt đơn hàng thật và không gửi thông tin đăng nhập mạng.
            </p>
          )}
        </div>
        {canExitDemo && (
          <Button
            type="button"
            size="sm"
            variant="outline"
            onClick={disableDemoMode}
            className="h-7 shrink-0 border-[#D95D22]/40 bg-white/80 dark:bg-card text-[#9B3E14] dark:text-[#F6B085] hover:bg-[#D95D22] hover:text-white"
          >
            <RotateCcw className="h-3.5 w-3.5 mr-1.5" />
            Quay lại dữ liệu thật
          </Button>
        )}
      </div>
    </div>
  );
}
