// src/Favorites.jsx
import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import SimpleLayout from './layouts/SimpleLayout.jsx';
import { useAuth } from './hooks/useAuth.js';
import { useCart } from './hooks/useCart.js';
import { useDemo } from './hooks/useDemo.js';
import { toast } from './lib/toast.js';
import { slugifyVietnamese } from './lib/vietnamese.js';
import { formatVnd, getProductPricing } from './lib/catalog.js';
import { ProductVisual } from './components/GroceryArtwork.jsx';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import {
  Heart,
  ShoppingCart,
  Trash2,
  Loader2,
  ArrowLeft,
  FlaskConical,
} from 'lucide-react';

const Favorites = () => {
  const navigate = useNavigate();
  const {
    isAuthenticated,
    isLoading: authLoading,
    favorites,
    toggleFavorite,
    loadFavorites,
    token,
  } = useAuth();
  const { addToCart } = useCart();
  const { isDemoMode, isPublicDemo, canExitDemo, disableDemoMode } = useDemo();
  const [isLoading, setIsLoading] = useState(true);
  const [removingId, setRemovingId] = useState(null);

  useEffect(() => {
    let isMounted = true;

    const fetchFavorites = async () => {
      if (authLoading) return;
      if (isAuthenticated && token && !isDemoMode) {
        setIsLoading(true);
        await loadFavorites(token);
        if (isMounted) setIsLoading(false);
      } else {
        if (isMounted) setIsLoading(false);
      }
    };
    fetchFavorites();

    return () => {
      isMounted = false;
    };
  }, [authLoading, isAuthenticated, token, isDemoMode, loadFavorites]);

  const handleRemoveFavorite = async (productId) => {
    setRemovingId(productId);
    try {
      const result = await toggleFavorite(productId);
      if (result.success) {
        toast.success('Đã xóa khỏi danh sách yêu thích');
      } else {
        toast.error(result.error);
      }
    } catch {
      toast.error('Có lỗi xảy ra khi cập nhật yêu thích');
    } finally {
      setRemovingId(null);
    }
  };

  const handleAddToCart = (product) => {
    if (product) {
      addToCart(product, 1);
      toast.success(`Đã thêm ${product.name} vào giỏ hàng`);
    }
  };

  if (isDemoMode) {
    return (
      <SimpleLayout>
        <div className="container mx-auto px-4 py-10 max-w-xl">
          <div className="rounded-3xl border border-border bg-card p-8 text-center space-y-4">
            <FlaskConical className="h-10 w-10 text-[#D95D22] mx-auto" />
            <h1 className="font-editorial text-2xl font-bold text-foreground">
              Sản phẩm yêu thích
            </h1>
            <p className="text-sm text-muted-foreground">
              {isPublicDemo
                ? 'Danh sách yêu thích gắn với tài khoản máy chủ và không khả dụng trong bản xem trước công khai chỉ đọc.'
                : 'Danh sách yêu thích gắn với tài khoản người dùng trên máy chủ và không sử dụng thông tin đăng nhập trong chế độ dữ liệu mẫu cục bộ.'}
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

  if (!authLoading && !isAuthenticated) {
    return (
      <SimpleLayout>
        <div className="container mx-auto px-4 py-10">
          <div className="max-w-md mx-auto rounded-3xl border border-border bg-card p-8 text-center space-y-4">
            <div className="mx-auto h-14 w-14 rounded-2xl bg-[#FBECE2] dark:bg-[#312117] text-[#D95D22] flex items-center justify-center">
              <Heart className="h-7 w-7" />
            </div>
            <h1 className="font-editorial text-2xl font-bold text-foreground">
              Sản phẩm yêu thích
            </h1>
            <p className="text-sm text-muted-foreground">
              Vui lòng đăng nhập để xem và quản lý danh sách sản phẩm yêu thích của bạn.
            </p>
            <Button type="button" onClick={() => navigate('/')}>
              <ArrowLeft className="h-4 w-4 mr-1.5" />
              Quay về trang chủ
            </Button>
          </div>
        </div>
      </SimpleLayout>
    );
  }

  return (
    <SimpleLayout>
      <div className="container mx-auto px-4 py-8">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-xl bg-[#FBECE2] dark:bg-[#312117] text-[#D95D22] flex items-center justify-center">
              <Heart className="h-5 w-5 fill-[#D95D22]" />
            </div>
            <div>
              <h1 className="font-editorial text-2xl sm:text-3xl font-bold text-foreground">
                Sản phẩm yêu thích
              </h1>
              <p className="text-xs text-muted-foreground">
                {favorites.length} sản phẩm đã lưu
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

        {authLoading || isLoading ? (
          <div className="flex items-center justify-center py-16 text-muted-foreground">
            <Loader2 className="h-6 w-6 animate-spin text-primary mr-2" />
            <span>Đang tải danh sách yêu thích...</span>
          </div>
        ) : favorites.length === 0 ? (
          <div className="rounded-3xl border border-border bg-card p-12 text-center max-w-lg mx-auto space-y-3">
            <Heart className="h-12 w-12 text-muted-foreground/40 mx-auto" />
            <p className="text-base font-semibold text-foreground">
              Chưa có sản phẩm yêu thích nào
            </p>
            <p className="text-sm text-muted-foreground">
              Nhấn biểu tượng trái tim trên bất kỳ sản phẩm nào để lưu lại cho lần đi chợ sau.
            </p>
            <Button type="button" onClick={() => navigate('/')}>
              Khám phá sản phẩm
            </Button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
            {favorites.map((favorite) => {
              const product = favorite.product;
              const pricing = getProductPricing(product);
              const detailPath = product
                ? `/${slugifyVietnamese(product.name)}`
                : null;

              return (
                <Card
                  key={favorite._id || favorite.productId}
                  className="group flex flex-col overflow-hidden rounded-2xl border border-border bg-card shadow-xs hover:shadow-md transition-all"
                >
                  <div className="relative aspect-[4/3] overflow-hidden bg-muted/40">
                    {detailPath ? (
                      <Link
                        to={detailPath}
                        aria-label={`Xem chi tiết ${favorite.name}`}
                        className="block w-full h-full"
                      >
                        <ProductVisual
                          product={product || { name: favorite.name }}
                          className="transition-transform duration-500 group-hover:scale-105"
                        />
                      </Link>
                    ) : (
                      <ProductVisual product={{ name: favorite.name }} />
                    )}

                    {pricing.hasDiscount && (
                      <span className="absolute top-3 left-3 rounded-full bg-[#D95D22] text-white text-xs font-bold px-2.5 py-1">
                        -{pricing.discountPercent}%
                      </span>
                    )}

                    <button
                      type="button"
                      onClick={() => handleRemoveFavorite(favorite.productId)}
                      disabled={removingId === favorite.productId}
                      aria-label={`Bỏ ${favorite.name} khỏi yêu thích`}
                      className="absolute top-3 right-3 z-10 p-2 rounded-full bg-card/90 backdrop-blur-sm border border-border shadow-xs hover:scale-105 transition-all cursor-pointer"
                    >
                      {removingId === favorite.productId ? (
                        <Loader2 className="h-4 w-4 animate-spin text-[#D95D22]" />
                      ) : (
                        <Heart className="h-4 w-4 fill-[#D95D22] text-[#D95D22]" />
                      )}
                    </button>
                  </div>

                  <CardContent className="flex flex-1 flex-col p-4">
                    <h2 className="font-semibold text-base text-foreground mb-2 line-clamp-2">
                      {detailPath ? (
                        <Link to={detailPath} className="hover:text-primary">
                          {favorite.name}
                        </Link>
                      ) : (
                        favorite.name
                      )}
                    </h2>

                    {product ? (
                      <>
                        <div className="flex items-baseline gap-2 mb-4">
                          <span
                            className={`text-lg font-bold ${
                              pricing.hasDiscount
                                ? 'text-[#D95D22]'
                                : 'text-foreground'
                            }`}
                          >
                            {formatVnd(pricing.finalPrice)}
                          </span>
                          {product.unit && (
                            <span className="text-xs text-muted-foreground">
                              / {product.unit}
                            </span>
                          )}
                          {pricing.hasDiscount && (
                            <span className="text-xs text-muted-foreground line-through">
                              {formatVnd(pricing.originalPrice)}
                            </span>
                          )}
                        </div>

                        <Button
                          type="button"
                          className="w-full mt-auto rounded-xl bg-primary hover:bg-primary/90 text-primary-foreground"
                          onClick={() => handleAddToCart(product)}
                        >
                          <ShoppingCart className="h-4 w-4 mr-1.5" />
                          Thêm vào giỏ
                        </Button>
                      </>
                    ) : (
                      <div className="mt-auto space-y-3 pt-2">
                        <p className="text-xs text-muted-foreground">
                          Sản phẩm hiện không còn kinh doanh.
                        </p>
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          className="w-full"
                          onClick={() => handleRemoveFavorite(favorite.productId)}
                        >
                          <Trash2 className="h-4 w-4 mr-1.5" />
                          Xóa khỏi danh sách
                        </Button>
                      </div>
                    )}

                    {favorite.addedAt && (
                      <p className="text-[11px] text-muted-foreground mt-3 text-center">
                        Đã lưu:{' '}
                        {new Date(favorite.addedAt).toLocaleDateString('vi-VN')}
                      </p>
                    )}
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}
      </div>
    </SimpleLayout>
  );
};

export default Favorites;
