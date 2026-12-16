// src/AuthRequired.jsx
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import LoginDialog from './LoginDialog';
import SimpleLayout from './layouts/SimpleLayout';
import { useAuth } from './hooks/useAuth.js';
import { useDemo } from './hooks/useDemo.js';
import { ArrowLeft, FlaskConical, Lock, ShieldCheck } from 'lucide-react';

export default function AuthRequired() {
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  const { isDemoMode, isPublicDemo, canExitDemo, disableDemoMode } = useDemo();
  const [showLoginDialog, setShowLoginDialog] = useState(!isDemoMode);

  useEffect(() => {
    if (isAuthenticated && !isDemoMode) {
      navigate('/checkout', { replace: true });
    }
  }, [isAuthenticated, isDemoMode, navigate]);

  if (isDemoMode) {
    return (
      <SimpleLayout>
        <div className="container mx-auto px-4 py-10 max-w-xl">
          <div className="rounded-3xl border border-border bg-card p-8 text-center space-y-4">
            <FlaskConical className="h-10 w-10 text-[#D95D22] mx-auto" />
            <h1 className="font-editorial text-2xl font-bold text-foreground">
              Yêu cầu đăng nhập
            </h1>
            <p className="text-sm text-muted-foreground">
              {isPublicDemo
                ? 'Chức năng đăng nhập không khả dụng trong bản xem trước công khai chỉ đọc.'
                : 'Chức năng đăng nhập bị tắt trong chế độ dữ liệu mẫu cục bộ.'}
            </p>
            <div className="flex flex-wrap justify-center gap-3 pt-2">
              {canExitDemo && (
                <Button type="button" onClick={disableDemoMode}>
                  Quay lại dữ liệu thật
                </Button>
              )}
              <Button type="button" variant="outline" onClick={() => navigate('/')}>
                Về cửa hàng
              </Button>
            </div>
          </div>
        </div>
      </SimpleLayout>
    );
  }

  return (
    <SimpleLayout>
      <div className="container mx-auto px-4 py-8">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-2xl font-bold text-foreground">
            Yêu cầu đăng nhập
          </h1>
          <Button variant="outline" onClick={() => navigate('/')}>
            <ArrowLeft className="h-4 w-4 mr-1.5" />
            Quay về trang chủ
          </Button>
        </div>

        <div className="max-w-md mx-auto">
          <Card className="border-border shadow-sm">
            <CardHeader className="text-center pb-3">
              <div className="mx-auto mb-3 h-12 w-12 rounded-2xl bg-secondary text-primary flex items-center justify-center">
                <Lock className="h-6 w-6" />
              </div>
              <CardTitle className="text-xl">
                Đăng nhập để hoàn tất đơn hàng
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-center text-sm text-muted-foreground leading-relaxed">
                Để xác nhận giao hàng và theo dõi tiến độ đơn, vui lòng đăng nhập hoặc tạo tài khoản GroMind.
              </p>

              <div className="space-y-2.5">
                <Button
                  className="w-full"
                  onClick={() => setShowLoginDialog(true)}
                >
                  Đăng nhập / Đăng ký
                </Button>

                <Button
                  variant="outline"
                  className="w-full"
                  onClick={() => navigate('/')}
                >
                  Tiếp tục mua sắm
                </Button>
              </div>

              <div className="mt-4 p-4 bg-secondary/70 border border-border rounded-xl space-y-2">
                <p className="text-sm font-semibold text-foreground flex items-center gap-1.5">
                  <ShieldCheck className="h-4 w-4 text-primary" />
                  Lợi ích khi đăng nhập
                </p>
                <ul className="text-xs text-muted-foreground space-y-1.5 list-disc list-inside">
                  <li>Bảo vệ thông tin giao hàng của bạn</li>
                  <li>Theo dõi lịch sử và trạng thái đơn hàng</li>
                  <li>Lưu sẵn địa chỉ nhận hàng quen thuộc</li>
                  <li>Đồng bộ danh sách sản phẩm yêu thích</li>
                </ul>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      <LoginDialog
        isOpen={showLoginDialog}
        onClose={() => setShowLoginDialog(false)}
      />
    </SimpleLayout>
  );
}
