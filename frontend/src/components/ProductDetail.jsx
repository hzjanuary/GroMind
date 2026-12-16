// src/components/ProductDetail.jsx
import React, { useState, useEffect, useMemo, useCallback, useRef } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import {
  ArrowLeft,
  Truck,
  ShieldCheck,
  RotateCcw,
  Plus,
  Minus,
  ShoppingCart,
  Heart,
  Clock,
  RefreshCw,
  WifiOff,
  Loader2,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useCart } from '../hooks/useCart.js';
import { useAuth } from '../hooks/useAuth.js';
import { useDemo } from '../hooks/useDemo.js';
import { toast } from '../lib/toast.js';
import { apiClient } from '../lib/api.js';
import { matchesSlug, slugifyVietnamese } from '../lib/vietnamese.js';
import {
  formatVnd,
  getCategoryId,
  getProductPricing,
} from '../lib/catalog.js';
import EnhancedHeader from './Header.jsx';
import ProductCard from './ProductCard.jsx';
import { ProductVisual } from './GroceryArtwork.jsx';
import Footer from '../Footer.jsx';
import RecipeDialog from '../RecipeDialog.jsx';
import FloatingRecipeButton from '../FloatingRecipeButton.jsx';

const ProductDetail = () => {
  const { productName } = useParams();
  const navigate = useNavigate();
  const { addToCart } = useCart();
  const { isAuthenticated, isFavorited, toggleFavorite } = useAuth();
  const { isDemoMode, isPublicDemo, demoProducts, demoCategories } = useDemo();

  const [allProducts, setAllProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [fetchError, setFetchError] = useState(null);
  const [quantity, setQuantity] = useState(1);
  const [isTogglingFavorite, setIsTogglingFavorite] = useState(false);
  const [showRecipeDialog, setShowRecipeDialog] = useState(false);
  const requestIdRef = useRef(0);

  const loadData = useCallback(async () => {
    const currentRequestId = ++requestIdRef.current;
    setQuantity(1);

    if (isDemoMode) {
      setFetchError(null);
      setAllProducts(demoProducts);
      setCategories(demoCategories);
      setLoading(false);
      return;
    }

    setLoading(true);
    setFetchError(null);
    try {
      const [productsRes, categoriesRes] = await Promise.all([
        apiClient.get('/products'),
        apiClient.get('/categories'),
      ]);
      if (currentRequestId !== requestIdRef.current) return;
      setAllProducts(Array.isArray(productsRes.data) ? productsRes.data : []);
      setCategories(Array.isArray(categoriesRes.data) ? categoriesRes.data : []);
    } catch (error) {
      if (currentRequestId !== requestIdRef.current) return;
      console.error('Error fetching product:', error);
      setFetchError('Không thể tải thông tin sản phẩm từ máy chủ.');
    } finally {
      if (currentRequestId === requestIdRef.current) {
        setLoading(false);
      }
    }
  }, [isDemoMode, demoProducts, demoCategories]);

  useEffect(() => {
    loadData();
  }, [loadData, productName]);

  useEffect(() => {
    const handleOpenRecipe = () => setShowRecipeDialog(true);
    window.addEventListener('openRecipeDialog', handleOpenRecipe);
    return () => window.removeEventListener('openRecipeDialog', handleOpenRecipe);
  }, []);

  const product = useMemo(
    () => allProducts.find((p) => matchesSlug(p.name, productName)) || null,
    [allProducts, productName],
  );

  const category = useMemo(() => {
    if (!product) return null;
    const catId = getCategoryId(product.category);
    return categories.find((c) => String(c._id) === catId) || null;
  }, [product, categories]);

  const relatedProducts = useMemo(() => {
    if (!product) return [];
    const catId = getCategoryId(product.category);
    return allProducts
      .filter(
        (p) =>
          String(p._id) !== String(product._id) &&
          getCategoryId(p.category) === catId,
      )
      .slice(0, 4);
  }, [allProducts, product]);

  const pricing = useMemo(() => getProductPricing(product), [product]);
  const productIsFavorited = product ? isFavorited(product._id) : false;

  const handleAddToCart = () => {
    if (!product) return;
    addToCart(product, quantity);
    toast.success(`Đã thêm ${quantity} ${product.name} vào giỏ hàng`);
  };

  const handleToggleFavorite = async () => {
    if (!product) return;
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
    <div className="min-h-screen bg-background text-foreground flex flex-col">
      <EnhancedHeader allProducts={allProducts} />

      <main className="container mx-auto px-4 py-8 flex-1">
        {/* Breadcrumb */}
        <nav
          aria-label="Đường dẫn"
          className="flex flex-wrap items-center gap-2 text-sm text-muted-foreground mb-6"
        >
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="inline-flex items-center gap-1.5 text-foreground hover:text-primary font-medium cursor-pointer"
          >
            <ArrowLeft className="h-4 w-4" />
            Trở lại
          </button>
          <span>/</span>
          <Link to="/" className="hover:text-primary">
            Trang chủ
          </Link>
          {category && (
            <>
              <span>/</span>
              <Link
                to={`/danh-muc/${slugifyVietnamese(category.name)}`}
                className="hover:text-primary"
              >
                {category.name}
              </Link>
            </>
          )}
          {product && (
            <>
              <span>/</span>
              <span className="text-foreground font-medium truncate max-w-[220px]">
                {product.name}
              </span>
            </>
          )}
        </nav>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 rounded-3xl border border-border bg-card p-6 sm:p-8">
            <div className="aspect-square rounded-2xl bg-muted animate-pulse" />
            <div className="space-y-4">
              <div className="h-6 w-32 rounded-full bg-muted animate-pulse" />
              <div className="h-10 w-3/4 rounded-xl bg-muted animate-pulse" />
              <div className="h-10 w-1/2 rounded-xl bg-muted animate-pulse" />
              <div className="h-24 w-full rounded-xl bg-muted animate-pulse" />
            </div>
          </div>
        ) : fetchError ? (
          <div className="rounded-3xl border border-border bg-card p-10 text-center max-w-lg mx-auto space-y-4">
            <WifiOff className="h-10 w-10 text-[#D95D22] mx-auto" />
            <h1 className="text-xl font-bold text-foreground">
              Không thể tải sản phẩm
            </h1>
            <p className="text-sm text-muted-foreground">{fetchError}</p>
            <div className="flex justify-center gap-3">
              <Button type="button" onClick={loadData}>
                <RefreshCw className="mr-2 h-4 w-4" />
                Thử lại
              </Button>
              <Button type="button" variant="outline" onClick={() => navigate('/')}>
                Về trang chủ
              </Button>
            </div>
          </div>
        ) : !product ? (
          <div className="rounded-3xl border border-border bg-card p-10 text-center max-w-lg mx-auto space-y-4">
            <h1 className="font-editorial text-2xl font-bold text-foreground">
              Không tìm thấy sản phẩm
            </h1>
            <p className="text-sm text-muted-foreground">
              Sản phẩm có thể đã thay đổi tên hoặc không còn trong danh mục hiện tại.
            </p>
            <Button type="button" onClick={() => navigate('/')}>
              <ArrowLeft className="mr-2 h-4 w-4" />
              Quay lại cửa hàng
            </Button>
          </div>
        ) : (
          <div className="space-y-12">
            <div className="rounded-3xl border border-border bg-card p-6 sm:p-8 shadow-xs">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8 lg:gap-12">
                {/* Product Visual */}
                <div className="relative aspect-square rounded-2xl overflow-hidden border border-border bg-muted/30">
                  <ProductVisual
                    product={product}
                    categoryName={category?.name || ''}
                    priority
                  />
                  {pricing.hasDiscount && (
                    <span className="absolute top-4 left-4 rounded-full bg-[#D95D22] text-white text-sm font-bold px-3.5 py-1 shadow-sm">
                      -{pricing.discountPercent}%
                    </span>
                  )}
                </div>

                {/* Product Details */}
                <div className="flex flex-col">
                  <div className="flex flex-wrap items-center gap-2 mb-3">
                    {category && (
                      <Link
                        to={`/danh-muc/${slugifyVietnamese(category.name)}`}
                        className="rounded-full bg-secondary px-3 py-1 text-xs font-semibold text-primary hover:bg-primary hover:text-primary-foreground transition-colors"
                      >
                        {category.name}
                      </Link>
                    )}
                    {product.unit && (
                      <span className="rounded-full bg-muted px-3 py-1 text-xs font-medium text-muted-foreground">
                        Đơn vị: {product.unit}
                      </span>
                    )}
                  </div>

                  <h1 className="font-editorial text-3xl sm:text-4xl font-bold text-foreground leading-tight mb-4">
                    {product.name}
                  </h1>

                  {/* Pricing (real data only — no fabricated discounts) */}
                  <div className="rounded-2xl bg-background border border-border/80 p-4 mb-5">
                    <div className="flex flex-wrap items-baseline gap-3">
                      <span
                        className={`text-3xl font-bold ${
                          pricing.hasDiscount ? 'text-[#D95D22]' : 'text-primary'
                        }`}
                      >
                        {formatVnd(pricing.finalPrice)}
                      </span>
                      {product.unit && (
                        <span className="text-sm text-muted-foreground">
                          / {product.unit}
                        </span>
                      )}
                      {pricing.hasDiscount && (
                        <span className="text-base text-muted-foreground line-through">
                          {formatVnd(pricing.originalPrice)}
                        </span>
                      )}
                    </div>
                    {pricing.hasDiscount && pricing.discountEndTime && (
                      <p className="mt-2 inline-flex items-center gap-1.5 text-xs font-medium text-[#9B3E14] dark:text-[#F6B085]">
                        <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                        Khuyến mãi áp dụng đến{' '}
                        {pricing.discountEndTime.toLocaleString('vi-VN')}
                      </p>
                    )}
                  </div>

                  {/* Description */}
                  <p className="text-sm sm:text-base text-muted-foreground leading-relaxed mb-6">
                    {product.description ||
                      `${product.name} được tuyển chọn kỹ và đóng gói gọn sạch tại GroMind, tiện lợi cho bữa cơm hằng ngày của gia đình bạn.`}
                  </p>

                  {/* Quantity & Subtotal */}
                  <div className="mt-auto space-y-4">
                    <div className="flex flex-wrap items-center gap-5">
                      <div
                        className="inline-flex items-center rounded-xl border border-border bg-background"
                        role="group"
                        aria-label="Chọn số lượng"
                      >
                        <button
                          type="button"
                          aria-label="Giảm số lượng"
                          onClick={() =>
                            setQuantity((q) => (q > 1 ? q - 1 : 1))
                          }
                          className="p-3 hover:bg-secondary rounded-l-xl transition-colors cursor-pointer"
                        >
                          <Minus className="h-4 w-4 text-foreground" />
                        </button>
                        <span
                          aria-live="polite"
                          className="w-12 text-center font-bold text-base text-foreground"
                        >
                          {quantity}
                        </span>
                        <button
                          type="button"
                          aria-label="Tăng số lượng"
                          onClick={() => setQuantity((q) => q + 1)}
                          className="p-3 hover:bg-secondary rounded-r-xl transition-colors cursor-pointer"
                        >
                          <Plus className="h-4 w-4 text-foreground" />
                        </button>
                      </div>

                      <div>
                        <span className="block text-xs text-muted-foreground">
                          Tạm tính
                        </span>
                        <span className="text-xl font-bold text-foreground">
                          {formatVnd(pricing.finalPrice * quantity)}
                        </span>
                      </div>
                    </div>

                    {/* Action Buttons */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <Button
                        type="button"
                        size="lg"
                        className="h-12 rounded-xl text-base font-semibold bg-primary hover:bg-primary/90 text-primary-foreground"
                        onClick={handleAddToCart}
                      >
                        <ShoppingCart className="mr-2 h-5 w-5" />
                        Thêm vào giỏ
                      </Button>

                      <Button
                        type="button"
                        size="lg"
                        variant="outline"
                        disabled={isTogglingFavorite}
                        aria-pressed={productIsFavorited}
                        onClick={handleToggleFavorite}
                        className={`h-12 rounded-xl text-base font-semibold ${
                          productIsFavorited
                            ? 'border-[#D95D22] bg-[#FBECE2] dark:bg-[#312117] text-[#9B3E14] dark:text-[#F6B085]'
                            : ''
                        }`}
                      >
                        {isTogglingFavorite ? (
                          <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                        ) : (
                          <Heart
                            className={`mr-2 h-5 w-5 ${
                              productIsFavorited
                                ? 'fill-[#D95D22] text-[#D95D22]'
                                : ''
                            }`}
                          />
                        )}
                        {productIsFavorited ? 'Đã yêu thích' : 'Yêu thích'}
                      </Button>
                    </div>
                  </div>

                  {/* Store Service Guarantees */}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mt-7 pt-6 border-t border-border">
                    <div className="flex items-center gap-2.5 text-xs text-muted-foreground">
                      <div className="p-2 rounded-lg bg-secondary text-primary shrink-0">
                        <Truck className="h-4 w-4" aria-hidden="true" />
                      </div>
                      <span>Số lượng và giá hiển thị rõ trong giỏ</span>
                    </div>
                    <div className="flex items-center gap-2.5 text-xs text-muted-foreground">
                      <div className="p-2 rounded-lg bg-secondary text-primary shrink-0">
                        <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                      </div>
                      <span>Đóng gói sạch sẽ</span>
                    </div>
                    <div className="flex items-center gap-2.5 text-xs text-muted-foreground">
                      <div className="p-2 rounded-lg bg-secondary text-primary shrink-0">
                        <RotateCcw className="h-4 w-4" aria-hidden="true" />
                      </div>
                      <span>Hỗ trợ đổi trả trong ngày</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Related Products */}
            {relatedProducts.length > 0 && (
              <section aria-label="Sản phẩm cùng danh mục">
                <div className="flex items-end justify-between mb-5">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-widest text-[#D95D22]">
                      Gợi ý thêm
                    </p>
                    <h2 className="font-editorial text-2xl font-bold text-foreground">
                      Sản phẩm cùng danh mục
                    </h2>
                  </div>
                  {category && (
                    <Link
                      to={`/danh-muc/${slugifyVietnamese(category.name)}`}
                      className="text-sm font-semibold text-primary hover:underline"
                    >
                      Xem tất cả
                    </Link>
                  )}
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                  {relatedProducts.map((item) => (
                    <ProductCard
                      key={item._id}
                      product={item}
                      categoryName={category?.name || ''}
                    />
                  ))}
                </div>
              </section>
            )}
          </div>
        )}
      </main>

      <RecipeDialog
        isOpen={showRecipeDialog}
        onClose={() => setShowRecipeDialog(false)}
        allProducts={allProducts}
      />
      <Footer />
      <FloatingRecipeButton />
    </div>
  );
};

export default ProductDetail;
