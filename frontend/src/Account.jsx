// src/Account.jsx
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from './hooks/useAuth.js';
import { useDemo } from './hooks/useDemo.js';
import { apiClient, getAuthConfig } from './lib/api.js';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import SimpleLayout from './layouts/SimpleLayout.jsx';
import {
  ArrowLeft,
  FlaskConical,
  MapPin,
  Plus,
  Trash2,
  User,
} from 'lucide-react';

export default function Account() {
  const { user, token, refreshUser, isAuthenticated } = useAuth();
  const { isDemoMode, isPublicDemo, canExitDemo, disableDemoMode } = useDemo();
  const navigate = useNavigate();

  const [name, setName] = useState(user?.name || '');
  const [addresses, setAddresses] = useState(user?.addresses || []);
  const [username, setUsername] = useState(user?.username || '');
  const [newAddr, setNewAddr] = useState({
    houseNumber: '',
    street: '',
    ward: '',
    district: '',
    city: '',
    label: '',
    phone: '',
  });
  const [status, setStatus] = useState(null);

  useEffect(() => {
    if (isAuthenticated && !isDemoMode) {
      refreshUser();
    }
  }, [isAuthenticated, isDemoMode, refreshUser]);

  useEffect(() => {
    setName(user?.name || '');
    setUsername(user?.username || '');
    setAddresses(user?.addresses || []);
  }, [user]);

  if (isDemoMode) {
    return (
      <SimpleLayout>
        <div className="container mx-auto px-4 py-10 max-w-xl">
          <div className="rounded-3xl border border-border bg-card p-8 text-center space-y-4">
            <FlaskConical className="h-10 w-10 text-[#D95D22] mx-auto" />
            <h1 className="font-editorial text-2xl font-bold text-foreground">
              Tài khoản của tôi
            </h1>
            <p className="text-sm text-muted-foreground">
              {isPublicDemo
                ? 'Thông tin tài khoản và sổ địa chỉ không khả dụng trong bản xem trước công khai chỉ đọc.'
                : 'Thông tin tài khoản và sổ địa chỉ không khả dụng trong chế độ dữ liệu mẫu cục bộ.'}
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

  if (!isAuthenticated) {
    return (
      <SimpleLayout>
        <div className="container mx-auto px-4 py-10 max-w-md">
          <Card className="rounded-3xl border-border p-8 text-center space-y-4">
            <User className="h-10 w-10 text-primary mx-auto" />
            <h1 className="font-editorial text-2xl font-bold text-foreground">
              Tài khoản của tôi
            </h1>
            <p className="text-sm text-muted-foreground">
              Vui lòng đăng nhập để quản lý thông tin cá nhân và địa chỉ giao hàng.
            </p>
            <Button type="button" onClick={() => navigate('/')}>
              <ArrowLeft className="h-4 w-4 mr-1.5" />
              Quay về trang chủ
            </Button>
          </Card>
        </div>
      </SimpleLayout>
    );
  }

  const handleUpdateProfile = async (e) => {
    e.preventDefault();
    try {
      const res = await apiClient.put(
        '/auth/update-profile',
        { name, username },
        getAuthConfig(token),
      );
      if (res.data.success) {
        setStatus({ type: 'success', text: 'Đã cập nhật thông tin tài khoản.' });
        refreshUser();
      }
    } catch (err) {
      setStatus({
        type: 'error',
        text: err.response?.data?.error || 'Không thể cập nhật thông tin.',
      });
    }
  };

  const handleAddAddress = async (e) => {
    e.preventDefault();
    const phoneRegex = /^0\d{9,10}$/;
    if (newAddr.phone && !phoneRegex.test(newAddr.phone)) {
      setStatus({
        type: 'error',
        text: 'Số điện thoại không hợp lệ (ví dụ: 0912345678)',
      });
      return;
    }

    try {
      const res = await apiClient.post(
        '/auth/addresses',
        newAddr,
        getAuthConfig(token),
      );
      if (res.data.success) {
        setAddresses(res.data.addresses);
        setNewAddr({
          houseNumber: '',
          street: '',
          ward: '',
          district: '',
          city: '',
          label: '',
          phone: '',
        });
        setStatus({ type: 'success', text: 'Đã thêm địa chỉ giao hàng mới.' });
        refreshUser();
      }
    } catch (err) {
      setStatus({
        type: 'error',
        text: err.response?.data?.error || 'Không thể thêm địa chỉ.',
      });
    }
  };

  const handleDeleteAddress = async (idx) => {
    try {
      const res = await apiClient.delete(
        `/auth/addresses/${idx}`,
        getAuthConfig(token),
      );
      if (res.data.success) {
        setAddresses(res.data.addresses);
        setStatus({ type: 'success', text: 'Đã xóa địa chỉ.' });
        refreshUser();
      }
    } catch (err) {
      setStatus({
        type: 'error',
        text: err.response?.data?.error || 'Không thể xóa địa chỉ.',
      });
    }
  };

  return (
    <SimpleLayout>
      <div className="container mx-auto px-4 py-8 max-w-4xl space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-xl bg-secondary text-primary flex items-center justify-center">
              <User className="h-5 w-5" />
            </div>
            <div>
              <h1 className="font-editorial text-2xl sm:text-3xl font-bold text-foreground">
                Tài khoản của tôi
              </h1>
              <p className="text-xs text-muted-foreground">
                Quản lý hồ sơ cá nhân và sổ địa chỉ nhận hàng
              </p>
            </div>
          </div>
          <Button
            type="button"
            variant="outline"
            onClick={() => navigate('/')}
            className="rounded-full"
          >
            <ArrowLeft className="h-4 w-4 mr-1.5" />
            Quay về trang chủ
          </Button>
        </div>

        {status && (
          <div
            role="status"
            className={`rounded-xl border px-4 py-3 text-sm ${
              status.type === 'error'
                ? 'border-destructive/40 bg-destructive/10 text-destructive'
                : 'border-primary/30 bg-secondary text-primary'
            }`}
          >
            {status.text}
          </div>
        )}

        {/* Profile Form */}
        <Card className="rounded-2xl border-border shadow-xs">
          <CardHeader>
            <CardTitle className="text-lg">Thông tin tài khoản</CardTitle>
          </CardHeader>
          <CardContent>
            <form
              onSubmit={handleUpdateProfile}
              className="grid grid-cols-1 sm:grid-cols-3 gap-4 items-end"
            >
              <div>
                <label
                  htmlFor="account-name"
                  className="block text-xs font-semibold text-muted-foreground mb-1.5"
                >
                  Họ tên
                </label>
                <input
                  id="account-name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full rounded-xl border border-border bg-background px-3.5 py-2 text-sm text-foreground"
                />
              </div>
              <div>
                <label
                  htmlFor="account-username"
                  className="block text-xs font-semibold text-muted-foreground mb-1.5"
                >
                  Tên đăng nhập
                </label>
                <input
                  id="account-username"
                  placeholder="Username"
                  value={username}
                  disabled
                  className="w-full rounded-xl border border-border bg-muted px-3.5 py-2 text-sm text-muted-foreground cursor-not-allowed"
                />
              </div>
              <Button type="submit" className="rounded-xl h-10">
                Lưu thông tin
              </Button>
            </form>
          </CardContent>
        </Card>

        {/* Address Book */}
        <Card className="rounded-2xl border-border shadow-xs">
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              <MapPin className="h-4 w-4 text-primary" />
              Địa chỉ giao hàng
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-5">
            <div className="space-y-3">
              {addresses.length === 0 ? (
                <p className="text-sm text-muted-foreground">
                  Bạn chưa lưu địa chỉ giao hàng nào.
                </p>
              ) : (
                addresses.map((a, i) => (
                  <div
                    key={i}
                    className="p-4 rounded-xl border border-border bg-background flex justify-between items-start gap-3"
                  >
                    <div className="space-y-1">
                      <div className="font-semibold text-sm text-foreground">
                        {a.label || `Địa chỉ ${i + 1}`}
                      </div>
                      <div className="text-sm text-muted-foreground">
                        {[a.houseNumber, a.street, a.ward, a.district, a.city]
                          .filter(Boolean)
                          .join(', ')}
                      </div>
                      {a.phone && (
                        <div className="text-xs text-muted-foreground">
                          SĐT: {a.phone}
                        </div>
                      )}
                    </div>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      className="text-destructive hover:text-destructive hover:bg-destructive/10 shrink-0"
                      onClick={() => handleDeleteAddress(i)}
                    >
                      <Trash2 className="h-4 w-4 mr-1" />
                      Xóa
                    </Button>
                  </div>
                ))
              )}
            </div>

            <form
              onSubmit={handleAddAddress}
              className="p-4 rounded-xl border border-border bg-muted/35 space-y-3"
            >
              <h3 className="text-sm font-semibold text-foreground">
                Thêm địa chỉ mới
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <input
                  aria-label="Nhãn địa chỉ"
                  placeholder="Nhãn (ví dụ: Nhà riêng, Cơ quan)"
                  value={newAddr.label}
                  onChange={(e) =>
                    setNewAddr({ ...newAddr, label: e.target.value })
                  }
                  className="rounded-xl border border-border bg-background px-3.5 py-2 text-sm text-foreground"
                />
                <input
                  aria-label="Số điện thoại liên hệ"
                  placeholder="Số điện thoại liên hệ"
                  value={newAddr.phone}
                  onChange={(e) =>
                    setNewAddr({ ...newAddr, phone: e.target.value })
                  }
                  className="rounded-xl border border-border bg-background px-3.5 py-2 text-sm text-foreground"
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <input
                  aria-label="Số nhà"
                  placeholder="Số nhà"
                  value={newAddr.houseNumber}
                  onChange={(e) =>
                    setNewAddr({ ...newAddr, houseNumber: e.target.value })
                  }
                  className="rounded-xl border border-border bg-background px-3.5 py-2 text-sm text-foreground"
                />
                <input
                  aria-label="Đường"
                  placeholder="Đường"
                  value={newAddr.street}
                  onChange={(e) =>
                    setNewAddr({ ...newAddr, street: e.target.value })
                  }
                  className="rounded-xl border border-border bg-background px-3.5 py-2 text-sm text-foreground"
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                <input
                  aria-label="Phường / Xã"
                  placeholder="Phường / Xã"
                  value={newAddr.ward}
                  onChange={(e) =>
                    setNewAddr({ ...newAddr, ward: e.target.value })
                  }
                  className="rounded-xl border border-border bg-background px-3.5 py-2 text-sm text-foreground"
                />
                <input
                  aria-label="Quận / Huyện"
                  placeholder="Quận / Huyện"
                  value={newAddr.district}
                  onChange={(e) =>
                    setNewAddr({ ...newAddr, district: e.target.value })
                  }
                  className="rounded-xl border border-border bg-background px-3.5 py-2 text-sm text-foreground"
                />
                <input
                  aria-label="Tỉnh / TP"
                  placeholder="Tỉnh / TP"
                  value={newAddr.city}
                  onChange={(e) =>
                    setNewAddr({ ...newAddr, city: e.target.value })
                  }
                  className="rounded-xl border border-border bg-background px-3.5 py-2 text-sm text-foreground"
                />
              </div>
              <Button type="submit" className="rounded-xl">
                <Plus className="h-4 w-4 mr-1.5" />
                Thêm địa chỉ
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </SimpleLayout>
  );
}
