// src/NotFound.jsx
import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import SimpleLayout from './layouts/SimpleLayout';
import { AlertCircle, ArrowLeft, RefreshCw } from 'lucide-react';

export default function NotFound() {
  const navigate = useNavigate();

  return (
    <SimpleLayout>
      <div className="container mx-auto px-4 py-12">
        <div className="flex items-center justify-center min-h-[60vh]">
          <div className="max-w-md w-full text-center space-y-6 bg-card border border-border rounded-2xl p-8 shadow-sm">
            <div className="mx-auto h-14 w-14 rounded-2xl bg-[#FBECE2] dark:bg-[#312117] text-[#D95D22] flex items-center justify-center">
              <AlertCircle className="h-7 w-7" />
            </div>

            <div className="space-y-2">
              <p className="text-xs font-semibold uppercase tracking-widest text-[#D95D22]">
                Lỗi 404
              </p>
              <h1 className="text-2xl font-bold text-foreground">
                Không tìm thấy trang yêu cầu
              </h1>
              <p className="text-sm text-muted-foreground leading-relaxed">
                Liên kết có thể đã thay đổi hoặc tạm thời không khả dụng. Bạn có
                thể quay lại cửa hàng hoặc tải lại trang.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row gap-3 pt-2">
              <Button className="flex-1" onClick={() => navigate('/')}>
                <ArrowLeft className="h-4 w-4 mr-1.5" />
                Quay về trang chủ
              </Button>
              <Button
                variant="outline"
                className="flex-1"
                onClick={() => window.location.reload()}
              >
                <RefreshCw className="h-4 w-4 mr-1.5" />
                Tải lại trang
              </Button>
            </div>
          </div>
        </div>
      </div>
    </SimpleLayout>
  );
}
