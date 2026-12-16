// src/components/ProductCard.jsx
import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useCart } from '../hooks/useCart.js';
import { useAuth } from '../hooks/useAuth.js';
import { useDemo } from '../hooks/useDemo.js';
import { toast } from '../lib/toast.js';
import { slugifyVietnamese } from '../lib/vietnamese.js';
import { formatVnd, getProductPricing } from '../lib/catalog.js';
import { ProductVisual } from './GroceryArtwork.jsx';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Heart, ShoppingCart, Clock } from 'lucide-react';

function ProductCard({ product, categoryName = '' }) {
  const { addToCart } = useCart();
  const { isAuthenticated, isFavorited, toggleFavorite } = useAuth();
  const { isDemoMode, isPublicDemo } = useDemo();
  const [isTogglingFavorite, setIsTogglingFavorite] = useState(false);

  const productIsFavorited = isFavorited(product._id);
  const pricing = getProductPricing(product);
  const productSlug = slugifyVietnamese(product.name);
  const detailPath = `/${productSlug}`;

  const handleAddToCart = (e) => {
    e.preventDefault();
    e.stopPropagation();
    addToCart(product, 1);
    toast.success(`Đã thêm ${product.name} vào giỏ hàng`);
  };

  const handleFavorite = async (e) => {
    e.preventDefault();
    e.stopPropagation();

    if (isDemoMode) {
      toast.error(
        isPublicDemo
          ? 'Bản xem trước công khai chỉ đọc không lưu sản phẩm yêu thích.'
          : 'Chế độ dữ liệu mẫu không lưu yêu thích lên máy chủ.',
      );
      return;
    }

    if (!isAuthenticated) {
      toast.error('Vui lòng đăng nhập để lưu sản phẩm yêu thích');
      return;
    }

    if (isTogglingFavorite) return;

    setIsTogglingFavorite(true);
    try {
      const result = await toggleFavorite(product._id);
      if (result.success) {
        toast.success(result.message);
      } else {
        toast.error(result.error);
      }
    } catch {
      toast.error('Không thể cập nhật danh sách yêu thích');
    } finally {
      setIsTogglingFavorite(false);
    }
  };

  return (
    <Card className="group flex flex-col overflow-hidden rounded-2xl border border-border bg-card shadow-xs transition-all duration-300 hover:shadow-md hover:-translate-y-0.5">
      {/* Visual Area */}
      <div className="relative aspect-[4/3] overflow-hidden bg-muted/40">
        <Link
          to={detailPath}
          aria-label={`Xem chi tiết ${product.name}`}
          className="block w-full h-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-primary"
        >
          <ProductVisual
            product={product}
            categoryName={categoryName}
            className="transition-transform duration-500 group-hover:scale-105"
          />
        </Link>

        {/* Real Discount Badge — only shown when featured & active discount */}
        {pricing.hasDiscount && (
          <div className="absolute top-3 left-3 z-10 pointer-events-none">
            <span className="inline-flex items-center rounded-full bg-[#D95D22] text-white text-xs font-bold px-2.5 py-1 shadow-sm">
              -{pricing.discountPercent}%
            </span>
          </div>
        )}

        {/* Accessible Favorite Toggle */}
        <button
          type="button"
          onClick={handleFavorite}
          disabled={isTogglingFavorite}
          aria-label={
            productIsFavorited
              ? `Bỏ ${product.name} khỏi yêu thích`
              : `Thêm ${product.name} vào yêu thích`
          }
          aria-pressed={productIsFavorited}
          className={`absolute top-3 right-3 z-10 p-2 rounded-full bg-card/90 backdrop-blur-sm border border-border/70 shadow-xs transition-all duration-200 hover:scale-105 cursor-pointer ${
            isTogglingFavorite ? 'opacity-50 cursor-not-allowed' : ''
          }`}
        >
          <Heart
            className={`h-4 w-4 transition-colors ${
              productIsFavorited
                ? 'fill-[#D95D22] text-[#D95D22]'
                : 'text-muted-foreground hover:text-[#D95D22]'
            }`}
          />
        </button>
      </div>

      {/* Card Body */}
      <CardContent className="flex flex-1 flex-col p-4">
        <div className="flex items-center justify-between gap-2 mb-1.5">
          {categoryName ? (
            <span className="text-[11px] font-medium uppercase tracking-wider text-primary/80 truncate">
              {categoryName}
            </span>
          ) : (
            <span className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
              GroMind
            </span>
          )}
          {product.unit && (
            <span className="text-xs text-muted-foreground shrink-0">
              {product.unit}
            </span>
          )}
        </div>

        <h3 className="font-semibold text-base text-foreground leading-snug line-clamp-2 min-h-[2.75rem] mb-2">
          <Link
            to={detailPath}
            className="hover:text-primary transition-colors focus-visible:outline-none focus-visible:underline"
          >
            {product.name}
          </Link>
        </h3>

        {/* Optional real discount expiry */}
        {pricing.hasDiscount && pricing.discountEndTime && (
          <p className="inline-flex items-center gap-1 text-[11px] text-[#9B3E14] dark:text-[#F6B085] mb-2">
            <Clock className="h-3 w-3 shrink-0" aria-hidden="true" />
            <span>
              Ưu đãi đến{' '}
              {pricing.discountEndTime.toLocaleDateString('vi-VN')}
            </span>
          </p>
        )}

        {/* Pricing */}
        <div className="mt-auto pt-2 flex items-baseline gap-2 mb-3">
          <span
            className={`text-lg font-bold ${
              pricing.hasDiscount ? 'text-[#D95D22]' : 'text-foreground'
            }`}
          >
            {formatVnd(pricing.finalPrice)}
          </span>
          {pricing.hasDiscount && (
            <span className="text-xs text-muted-foreground line-through">
              {formatVnd(pricing.originalPrice)}
            </span>
          )}
        </div>

        {/* Primary Add to Cart CTA */}
        <Button
          type="button"
          onClick={handleAddToCart}
          className="w-full rounded-xl bg-primary hover:bg-primary/90 text-primary-foreground font-medium"
        >
          <ShoppingCart className="h-4 w-4 mr-1.5" />
          Thêm vào giỏ
        </Button>
      </CardContent>
    </Card>
  );
}

export default ProductCard;
