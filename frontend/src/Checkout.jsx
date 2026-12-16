// src/Checkout.jsx
import React, { useState, useEffect } from 'react';
import { ProductVisual } from './components/GroceryArtwork.jsx';
import { getDemoProductPhoto } from './lib/demoProductPhotos.js';
import { useNavigate } from 'react-router-dom';
import { useCart } from './hooks/useCart.js';
import SimpleLayout from './layouts/SimpleLayout.jsx';
import { Button } from '@/components/ui/button';
import { useAuth } from './hooks/useAuth.js';
import { useDemo } from './hooks/useDemo.js';
import { apiClient, getAuthConfig } from './lib/api.js';
import { formatVnd, getProductPricing } from './lib/catalog.js';
import { toast } from './lib/toast.js';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardFooter,
} from '@/components/ui/card';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  FlaskConical,
  Loader2,
  ShoppingBag,
} from 'lucide-react';

export default function Checkout() {
  const { cartItems, totalAmount, clearCart } = useCart();
  const { user, token, isAuthenticated, isLoading: authLoading } = useAuth();
  const { isDemoMode, isPublicDemo, canExitDemo, disableDemoMode } = useDemo();
  const navigate = useNavigate();

  // Wait for auth hydration before redirecting to /auth-required
  useEffect(() => {
    if (!authLoading && !isAuthenticated && !isDemoMode) {
      navigate('/auth-required');
    }
  }, [authLoading, isAuthenticated, isDemoMode, navigate]);

  const [name, setName] = useState(user?.name || '');
  const [phone, setPhone] = useState('');
  const [houseNumber, setHouseNumber] = useState('');
  const [street, setStreet] = useState('');
  const [ward, setWard] = useState('');
  const [district, setDistrict] = useState('');
  const [city, setCity] = useState('');
  const [payment, setPayment] = useState('cash');
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [submittedTotal, setSubmittedTotal] = useState(null);
  const [submittedPhone, setSubmittedPhone] = useState(null);
  const [submittedAddress, setSubmittedAddress] = useState(null);
  const [errors, setErrors] = useState({});
  const [savedAddresses, setSavedAddresses] = useState(user?.addresses || []);
  const [useSaved, setUseSaved] = useState((user?.addresses || []).length > 0);
  const [selectedAddrIndex, setSelectedAddrIndex] = useState(0);

  useEffect(() => {
    const addrs = user?.addresses || [];
    setSavedAddresses(addrs);
    setUseSaved(addrs.length > 0);
    if (user?.name) setName(user.name);
  }, [user]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitError('');

    if (isDemoMode) {
      setSubmitError(
        isPublicDemo
          ? 'Bản xem trước công khai chỉ đọc không hỗ trợ đặt đơn hàng thật.'
          : 'Chế độ dữ liệu mẫu cục bộ không hỗ trợ đặt đơn hàng thật.',
      );
      return;
    }

    if (cartItems.length === 0) {
      setSubmitError('Giỏ hàng của bạn đang trống.');
      return;
    }

    const newErrors = {};
    if (!name || !name.trim()) newErrors.name = 'Họ tên là bắt buộc';

    const phoneFromSaved =
      useSaved && savedAddresses[selectedAddrIndex]
        ? savedAddresses[selectedAddrIndex].phone
        : null;
    const phoneToValidate = phoneFromSaved || phone;

    if (!useSaved || !phoneFromSaved) {
      const phoneRegex = /^0\d{9,10}$/;
      if (!phoneToValidate || !phoneRegex.test(phoneToValidate)) {
        newErrors.phone = 'Số điện thoại không hợp lệ (ví dụ: 0912345678)';
      }
    }

    if (!useSaved) {
      if (!houseNumber || !houseNumber.trim())
        newErrors.houseNumber = 'Số nhà/địa chỉ là bắt buộc';
      if (!street || !street.trim()) newErrors.street = 'Đường là bắt buộc';
      if (!ward || !ward.trim()) newErrors.ward = 'Phường/Xã là bắt buộc';
      if (!district || !district.trim())
        newErrors.district = 'Quận/Huyện là bắt buộc';
      if (!city || !city.trim()) newErrors.city = 'Tỉnh/Thành phố là bắt buộc';
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    setErrors({});

    const items = cartItems.map((i) => ({
      productId: i._id,
      quantity: i.quantity,
    }));

    const addressPayload =
      useSaved && savedAddresses[selectedAddrIndex]
        ? savedAddresses[selectedAddrIndex]
        : { houseNumber, street, ward, district, city };

    const phoneToSend = useSaved
      ? savedAddresses[selectedAddrIndex]?.phone || phone
      : phone;

    const payload = {
      items,
      customerName: name.trim(),
      phone: phoneToSend,
      address: addressPayload,
      paymentMethod: payment,
      totalAmount,
    };

    setSubmitting(true);
    try {
      const savedToken = token || localStorage.getItem('token');
      const finalPhone = phoneToSend;
      const finalAddress = addressPayload;

      const { data } = await apiClient.post('/orders', payload, getAuthConfig(savedToken));

      setSubmittedTotal(data.totalAmount ?? totalAmount);
      setSubmittedPhone(finalPhone);
      setSubmittedAddress(finalAddress);
      setSubmitted(true);
      clearCart();
      toast.success('Đặt hàng thành công!');
    } catch (err) {
      console.error('Order submit error', err);
      setSubmitError(
        err.response?.data?.error || 'Không thể gửi đơn hàng. Vui lòng thử lại.',
      );
    } finally {
      setSubmitting(false);
    }
  };

  const fullAddress = [houseNumber, street, ward, district, city]
    .filter(Boolean)
    .join(', ');

  if (authLoading && !isDemoMode) {
    return (
      <SimpleLayout>
        <div className="container mx-auto px-4 py-16 flex items-center justify-center text-muted-foreground">
          <Loader2 className="h-6 w-6 animate-spin text-primary mr-2" />
          <span>Đang kiểm tra tài khoản...</span>
        </div>
      </SimpleLayout>
    );
  }

  if (submitted) {
    return (
      <SimpleLayout>
        <div className="container mx-auto px-4 py-12 max-w-xl">
          <Card className="border-border shadow-sm rounded-3xl">
            <CardHeader className="text-center pb-2">
              <div className="mx-auto mb-3 h-14 w-14 rounded-2xl bg-secondary text-primary flex items-center justify-center">
                <CheckCircle2 className="h-8 w-8" />
              </div>
              <CardTitle className="font-editorial text-2xl">
                Đặt hàng thành công
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2.5 text-sm">
              <p className="text-center text-muted-foreground mb-4">
                Cảm ơn <strong className="text-foreground">{name || 'quý khách'}</strong> — đơn hàng của bạn đã được ghi nhận.
              </p>
              <div className="rounded-2xl bg-background border border-border p-4 space-y-1.5">
                {(submittedPhone ?? phone) && (
                  <p>
                    <span className="text-muted-foreground">Số điện thoại:</span>{' '}
                    <strong>{submittedPhone ?? phone}</strong>
                  </p>
                )}
                {submittedAddress ? (
                  <p>
                    <span className="text-muted-foreground">Địa chỉ:</span>{' '}
                    {[
                      submittedAddress.houseNumber,
                      submittedAddress.street,
                      submittedAddress.ward,
                      submittedAddress.district,
                      submittedAddress.city,
                    ]
                      .filter(Boolean)
                      .join(', ')}
                  </p>
                ) : (
                  fullAddress && (
                    <p>
                      <span className="text-muted-foreground">Địa chỉ:</span>{' '}
                      {fullAddress}
                    </p>
                  )
                )}
                <p className="pt-1 border-t border-border flex justify-between text-base">
                  <span className="text-muted-foreground">Tổng thanh toán:</span>
                  <strong className="text-primary">
                    {formatVnd(submittedTotal ?? totalAmount)}
                  </strong>
                </p>
              </div>
            </CardContent>
            <CardFooter className="flex flex-col sm:flex-row gap-3">
              <Button
                type="button"
                className="flex-1"
                onClick={() => navigate('/orders')}
              >
                Xem đơn hàng của tôi
              </Button>
              <Button
                type="button"
                variant="outline"
                className="flex-1"
                onClick={() => navigate('/')}
              >
                Tiếp tục mua sắm
              </Button>
            </CardFooter>
          </Card>
        </div>
      </SimpleLayout>
    );
  }

  return (
    <SimpleLayout>
      <div className="container mx-auto px-4 py-8">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-[#D95D22]">
              Hoàn tất đơn hàng
            </p>
            <h1 className="font-editorial text-2xl sm:text-3xl font-bold text-foreground">
              Thanh toán
            </h1>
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

        {isDemoMode && (
          <Alert className="mb-6 border-[#E8B894] bg-[#FEF1E6] dark:bg-[#2F1F15] text-[#7D3110] dark:text-[#F6C4A4]">
            <FlaskConical className="h-4 w-4 text-[#D95D22]" />
            <AlertTitle>
              {isPublicDemo
                ? 'Bản xem trước công khai chỉ đọc — không đặt đơn hàng thật'
                : 'Đặt hàng thật bị khóa trong chế độ dữ liệu mẫu'}
            </AlertTitle>
            <AlertDescription className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mt-1">
              <span>
                {isPublicDemo
                  ? 'Bạn đang xem trước với dữ liệu mẫu tổng hợp. Biểu mẫu chỉ để xem giao diện và không gửi đơn hàng lên máy chủ.'
                  : 'Bạn đang xem trước với dữ liệu cục bộ. Không có đơn hàng thật nào được gửi lên máy chủ.'}
              </span>
              {canExitDemo && (
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={disableDemoMode}
                  className="shrink-0"
                >
                  Thoát chế độ mẫu để đặt hàng thật
                </Button>
              )}
            </AlertDescription>
          </Alert>
        )}

        {cartItems.length === 0 ? (
          <Card className="max-w-lg mx-auto border-border rounded-3xl text-center p-10 space-y-4">
            <ShoppingBag className="h-12 w-12 text-muted-foreground/40 mx-auto" />
            <h2 className="text-lg font-bold text-foreground">
              Giỏ hàng của bạn đang trống
            </h2>
            <p className="text-sm text-muted-foreground">
              Vui lòng thêm ít nhất một sản phẩm trước khi tiến hành thanh toán.
            </p>
            <Button type="button" onClick={() => navigate('/')}>
              Chọn sản phẩm ngay
            </Button>
          </Card>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <form
              onSubmit={handleSubmit}
              className="lg:col-span-7 rounded-2xl border border-border bg-card p-6 space-y-5 shadow-xs"
            >
              {submitError && (
                <Alert variant="destructive">
                  <AlertCircle className="h-4 w-4" />
                  <AlertDescription>{submitError}</AlertDescription>
                </Alert>
              )}

              <div>
                <label
                  htmlFor="checkout-name"
                  className="block text-sm font-semibold text-foreground mb-1.5"
                >
                  Họ và tên người nhận
                </label>
                <input
                  id="checkout-name"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  aria-invalid={Boolean(errors.name)}
                  className={`block w-full rounded-xl border px-3.5 py-2.5 bg-background text-foreground text-sm ${
                    errors.name ? 'border-destructive' : 'border-border'
                  }`}
                />
                {errors.name && (
                  <p className="text-xs text-destructive mt-1">{errors.name}</p>
                )}
              </div>

              {!useSaved && (
                <div>
                  <label
                    htmlFor="checkout-phone"
                    className="block text-sm font-semibold text-foreground mb-1.5"
                  >
                    Số điện thoại
                  </label>
                  <input
                    id="checkout-phone"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    aria-invalid={Boolean(errors.phone)}
                    className={`block w-full rounded-xl border px-3.5 py-2.5 bg-background text-foreground text-sm ${
                      errors.phone ? 'border-destructive' : 'border-border'
                    }`}
                    type="tel"
                    placeholder="0912345678"
                  />
                  {errors.phone && (
                    <p className="text-xs text-destructive mt-1">
                      {errors.phone}
                    </p>
                  )}
                </div>
              )}

              <fieldset className="space-y-3">
                <legend className="text-sm font-semibold text-foreground">
                  Địa chỉ giao hàng
                </legend>
                {savedAddresses.length > 0 ? (
                  <div className="space-y-2.5">
                    <label className="inline-flex items-center gap-2 text-sm cursor-pointer">
                      <input
                        type="checkbox"
                        checked={useSaved}
                        onChange={(e) => setUseSaved(e.target.checked)}
                        className="rounded border-border accent-primary"
                      />
                      <span>Sử dụng địa chỉ đã lưu</span>
                    </label>
                    {useSaved && (
                      <select
                        aria-label="Chọn địa chỉ đã lưu"
                        className="w-full rounded-xl border border-border bg-background px-3.5 py-2.5 text-sm text-foreground"
                        value={selectedAddrIndex}
                        onChange={(e) =>
                          setSelectedAddrIndex(Number(e.target.value))
                        }
                      >
                        {savedAddresses.map((a, idx) => (
                          <option key={idx} value={idx}>
                            {a.label || `Địa chỉ ${idx + 1}`} —{' '}
                            {[
                              a.houseNumber,
                              a.street,
                              a.ward,
                              a.district,
                              a.city,
                            ]
                              .filter(Boolean)
                              .join(', ')}
                            {a.phone ? ` (${a.phone})` : ''}
                          </option>
                        ))}
                      </select>
                    )}
                  </div>
                ) : (
                  <p className="text-xs text-muted-foreground">
                    Bạn chưa lưu địa chỉ nào. Vui lòng nhập địa chỉ nhận hàng bên dưới.
                  </p>
                )}

                {!useSaved && (
                  <div className="space-y-2.5">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      <div>
                        <input
                          required
                          aria-label="Số nhà"
                          value={houseNumber}
                          onChange={(e) => setHouseNumber(e.target.value)}
                          placeholder="Số nhà"
                          className={`block w-full rounded-xl border px-3.5 py-2.5 bg-background text-foreground text-sm ${
                            errors.houseNumber
                              ? 'border-destructive'
                              : 'border-border'
                          }`}
                        />
                        {errors.houseNumber && (
                          <p className="text-xs text-destructive mt-1">
                            {errors.houseNumber}
                          </p>
                        )}
                      </div>
                      <div>
                        <input
                          required
                          aria-label="Tên đường"
                          value={street}
                          onChange={(e) => setStreet(e.target.value)}
                          placeholder="Đường"
                          className={`block w-full rounded-xl border px-3.5 py-2.5 bg-background text-foreground text-sm ${
                            errors.street
                              ? 'border-destructive'
                              : 'border-border'
                          }`}
                        />
                        {errors.street && (
                          <p className="text-xs text-destructive mt-1">
                            {errors.street}
                          </p>
                        )}
                      </div>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                      <div>
                        <input
                          required
                          aria-label="Phường / Xã"
                          value={ward}
                          onChange={(e) => setWard(e.target.value)}
                          placeholder="Phường / Xã"
                          className={`block w-full rounded-xl border px-3.5 py-2.5 bg-background text-foreground text-sm ${
                            errors.ward ? 'border-destructive' : 'border-border'
                          }`}
                        />
                        {errors.ward && (
                          <p className="text-xs text-destructive mt-1">
                            {errors.ward}
                          </p>
                        )}
                      </div>
                      <div>
                        <input
                          required
                          aria-label="Quận / Huyện"
                          value={district}
                          onChange={(e) => setDistrict(e.target.value)}
                          placeholder="Quận / Huyện"
                          className={`block w-full rounded-xl border px-3.5 py-2.5 bg-background text-foreground text-sm ${
                            errors.district
                              ? 'border-destructive'
                              : 'border-border'
                          }`}
                        />
                        {errors.district && (
                          <p className="text-xs text-destructive mt-1">
                            {errors.district}
                          </p>
                        )}
                      </div>
                      <div>
                        <input
                          required
                          aria-label="Tỉnh / Thành phố"
                          value={city}
                          onChange={(e) => setCity(e.target.value)}
                          placeholder="Tỉnh / TP"
                          className={`block w-full rounded-xl border px-3.5 py-2.5 bg-background text-foreground text-sm ${
                            errors.city ? 'border-destructive' : 'border-border'
                          }`}
                        />
                        {errors.city && (
                          <p className="text-xs text-destructive mt-1">
                            {errors.city}
                          </p>
                        )}
                      </div>
                    </div>
                  </div>
                )}
              </fieldset>

              <div>
                <label
                  htmlFor="checkout-payment"
                  className="block text-sm font-semibold text-foreground mb-1.5"
                >
                  Phương thức thanh toán
                </label>
                <select
                  id="checkout-payment"
                  value={payment}
                  onChange={(e) => setPayment(e.target.value)}
                  className="block w-full rounded-xl border border-border px-3.5 py-2.5 bg-background text-foreground text-sm"
                >
                  <option value="cash">Tiền mặt khi nhận hàng (COD)</option>
                </select>
              </div>

              <Button
                type="submit"
                size="lg"
                disabled={submitting || isDemoMode}
                className="w-full h-12 rounded-xl font-semibold"
              >
                {submitting ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Đang xử lý đơn hàng...
                  </>
                ) : (
                  `Xác nhận đặt hàng · ${formatVnd(totalAmount)}`
                )}
              </Button>
            </form>

            <aside className="lg:col-span-5">
              <Card className="border-border rounded-2xl shadow-xs">
                <CardHeader>
                  <CardTitle className="font-editorial text-xl">
                    Tóm tắt đơn hàng ({cartItems.length} món)
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <ul className="divide-y divide-border/70">
                    {cartItems.map((item) => {
                      const unitPrice = getProductPricing(item).finalPrice;
                      return (
                        <li
                          key={item._id}
                          className="py-2.5 flex justify-between gap-3 text-sm"
                        >
                          <div className="flex min-w-0 items-center gap-2.5">
                            {getDemoProductPhoto(item) && (
                              <div className="size-10 shrink-0 overflow-hidden rounded-md border border-border/60">
                                <ProductVisual product={item} compact />
                              </div>
                            )}
                            <span className="min-w-0 text-foreground">
                              {item.name}{' '}
                              <span className="text-muted-foreground">
                                × {item.quantity}
                              </span>
                            </span>
                          </div>
                          <span className="font-medium shrink-0">
                            {formatVnd(unitPrice * item.quantity)}
                          </span>
                        </li>
                      );
                    })}
                  </ul>
                  <div className="pt-3 border-t border-border flex justify-between items-baseline">
                    <span className="font-semibold text-foreground">
                      Tổng cộng:
                    </span>
                    <span className="text-xl font-bold text-primary">
                      {formatVnd(totalAmount)}
                    </span>
                  </div>
                </CardContent>
                <CardFooter>
                  <p className="text-xs text-muted-foreground">
                    Đơn hàng được xác nhận ngay sau khi gửi và hiển thị trong mục Đơn hàng của tôi.
                  </p>
                </CardFooter>
              </Card>
            </aside>
          </div>
        )}
      </div>
    </SimpleLayout>
  );
}
