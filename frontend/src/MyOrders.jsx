// src/MyOrders.jsx
import React, { useEffect, useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from './hooks/useAuth.js';
import { useDemo } from './hooks/useDemo.js';
import { apiClient, getAuthConfig } from './lib/api.js';
import { formatVnd } from './lib/catalog.js';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import SimpleLayout from './layouts/SimpleLayout.jsx';
import {
  ArrowLeft,
  ChevronDown,
  ChevronUp,
  ClipboardList,
  FlaskConical,
  Loader2,
  RefreshCw,
  WifiOff,
} from 'lucide-react';

export default function MyOrders() {
  const { token, isLoading: authLoading } = useAuth();
  const { isDemoMode, isPublicDemo, canExitDemo, disableDemoMode } = useDemo();
  const navigate = useNavigate();

  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [fetchError, setFetchError] = useState('');
  const [expandedOrderId, setExpandedOrderId] = useState(null);

  const getStatusColor = (status) => {
    switch (status) {
      case 'ordered':
        return 'bg-secondary text-primary border border-primary/20';
      case 'pending':
        return 'bg-[#FBECE2] dark:bg-[#312117] text-[#9B3E14] dark:text-[#F6B085] border border-[#D95D22]/30';
      case 'completed':
        return 'bg-[#E6F0E9] dark:bg-[#1B3124] text-[#1F5137] dark:text-[#86D1A5] border border-[#1F5137]/25';
      default:
        return 'bg-muted text-muted-foreground border border-border';
    }
  };

  const getStatusLabel = (status) => {
    switch (status) {
      case 'ordered':
        return 'Đã đặt';
      case 'pending':
        return 'Đang giao';
      case 'completed':
        return 'Hoàn thành';
      default:
        return 'Không rõ';
    }
  };

  const fetchOrders = useCallback(async () => {
    if (authLoading) return;
    if (!token || isDemoMode) {
      setLoading(false);
      return;
    }

    setLoading(true);
    setFetchError('');
    try {
      const res = await apiClient.get('/orders/my', getAuthConfig(token));
      if (res.data.success) {
        setOrders(res.data.orders || []);
      }
    } catch (err) {
      console.error('Error fetching orders', err);
      setFetchError('Không thể tải lịch sử đơn hàng. Vui lòng thử lại.');
    } finally {
      setLoading(false);
    }
  }, [authLoading, token, isDemoMode]);

  useEffect(() => {
    fetchOrders();
  }, [fetchOrders]);

  if (isDemoMode) {
    return (
      <SimpleLayout>
        <div className="container mx-auto px-4 py-10 max-w-xl">
          <div className="rounded-3xl border border-border bg-card p-8 text-center space-y-4">
            <FlaskConical className="h-10 w-10 text-[#D95D22] mx-auto" />
            <h1 className="font-editorial text-2xl font-bold text-foreground">
              Đơn hàng của tôi
            </h1>
            <p className="text-sm text-muted-foreground">
              {isPublicDemo
                ? 'Lịch sử đơn hàng thật không khả dụng trong bản xem trước công khai chỉ đọc.'
                : 'Lịch sử đơn hàng thật không hiển thị trong chế độ dữ liệu mẫu cục bộ.'}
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
      <div className="container mx-auto px-4 py-8 max-w-4xl">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-xl bg-secondary text-primary flex items-center justify-center">
              <ClipboardList className="h-5 w-5" />
            </div>
            <div>
              <h1 className="font-editorial text-2xl sm:text-3xl font-bold text-foreground">
                Đơn hàng của tôi
              </h1>
              {!loading && token && (
                <p className="text-xs text-muted-foreground">
                  {orders.length} đơn hàng
                </p>
              )}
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

        {authLoading || loading ? (
          <div className="flex items-center justify-center py-16 text-muted-foreground">
            <Loader2 className="h-6 w-6 animate-spin text-primary mr-2" />
            <span>Đang tải đơn hàng...</span>
          </div>
        ) : !token ? (
          <Card className="rounded-3xl border-border p-10 text-center space-y-4">
            <p className="text-base font-semibold text-foreground">
              Vui lòng đăng nhập để xem đơn hàng của bạn
            </p>
            <Button type="button" onClick={() => navigate('/')}>
              Về trang chủ
            </Button>
          </Card>
        ) : fetchError ? (
          <Card className="rounded-3xl border-border p-10 text-center space-y-4">
            <WifiOff className="h-10 w-10 text-[#D95D22] mx-auto" />
            <p className="text-sm text-muted-foreground">{fetchError}</p>
            <Button type="button" onClick={fetchOrders}>
              <RefreshCw className="h-4 w-4 mr-1.5" />
              Thử lại
            </Button>
          </Card>
        ) : orders.length === 0 ? (
          <Card className="rounded-3xl border-border p-12 text-center space-y-3">
            <ClipboardList className="h-12 w-12 text-muted-foreground/40 mx-auto" />
            <p className="text-base font-semibold text-foreground">
              Bạn chưa có đơn hàng nào
            </p>
            <p className="text-sm text-muted-foreground">
              Các đơn hàng bạn đặt tại GroMind sẽ được lưu và theo dõi tại đây.
            </p>
            <Button type="button" onClick={() => navigate('/')}>
              Bắt đầu đi chợ
            </Button>
          </Card>
        ) : (
          <div className="space-y-4">
            {orders.map((order) => {
              const isExpanded = expandedOrderId === order._id;
              const items = order.items || [];
              const displayedItems = isExpanded ? items : items.slice(0, 3);
              const hasMore = items.length > 3;

              return (
                <Card
                  key={order._id}
                  className="rounded-2xl border-border shadow-xs overflow-hidden"
                >
                  <CardHeader className="bg-muted/35 border-b border-border/70 py-4">
                    <CardTitle className="flex items-center justify-between gap-2 flex-wrap text-base">
                      <div className="space-y-0.5">
                        <span className="font-bold text-foreground">
                          Đơn #{String(order._id).slice(-8).toUpperCase()}
                        </span>
                        <span className="block text-xs font-normal text-muted-foreground">
                          {order.createdAt
                            ? new Date(order.createdAt).toLocaleString('vi-VN')
                            : '—'}
                        </span>
                      </div>
                      <span
                        className={`text-xs font-semibold px-3 py-1 rounded-full ${getStatusColor(
                          order.status || 'ordered',
                        )}`}
                      >
                        {getStatusLabel(order.status || 'ordered')}
                      </span>
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="pt-4 space-y-3">
                    <ul className="divide-y divide-border/60 text-sm">
                      {displayedItems.map((it, i) => (
                        <li
                          key={i}
                          className="py-2 flex justify-between gap-3"
                        >
                          <span>
                            {it.name}{' '}
                            <span className="text-muted-foreground">
                              × {it.quantity}
                            </span>
                          </span>
                          <span className="font-medium shrink-0">
                            {formatVnd(it.price * it.quantity)}
                          </span>
                        </li>
                      ))}
                    </ul>

                    {hasMore && (
                      <button
                        type="button"
                        aria-expanded={isExpanded}
                        onClick={() =>
                          setExpandedOrderId(isExpanded ? null : order._id)
                        }
                        className="inline-flex items-center gap-1 text-primary hover:underline text-xs font-semibold cursor-pointer"
                      >
                        {isExpanded ? (
                          <>
                            <ChevronUp className="h-3.5 w-3.5" />
                            Thu gọn danh sách
                          </>
                        ) : (
                          <>
                            <ChevronDown className="h-3.5 w-3.5" />
                            Xem thêm {items.length - 3} sản phẩm
                          </>
                        )}
                      </button>
                    )}

                    <div className="pt-3 border-t border-border flex justify-between items-baseline">
                      <span className="text-sm font-medium text-muted-foreground">
                        Tổng tiền:
                      </span>
                      <span className="text-lg font-bold text-primary">
                        {formatVnd(order.totalAmount)}
                      </span>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}
      </div>
    </SimpleLayout>
  );
}
