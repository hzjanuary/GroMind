// src/components/CategoryDetail.jsx
import React, { useState, useEffect, useMemo, useCallback, useRef } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import {
  ArrowLeft,
  RefreshCw,
  Search,
  SlidersHorizontal,
  Tag,
  WifiOff,
  X,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import ProductCard from './ProductCard.jsx';
import EnhancedHeader from './Header.jsx';
import Footer from '../Footer.jsx';
import RecipeDialog from '../RecipeDialog.jsx';
import FloatingRecipeButton from '../FloatingRecipeButton.jsx';
import { CategoryIcon } from './GroceryArtwork.jsx';
import { apiClient } from '../lib/api.js';
import { matchesSlug, slugifyVietnamese } from '../lib/vietnamese.js';
import {
  filterProducts,
  getCategoryId,
  getProductPricing,
} from '../lib/catalog.js';
import { useDemo } from '../hooks/useDemo.js';

const CategoryDetail = () => {
  const { slug } = useParams();
  const navigate = useNavigate();
  const { isDemoMode, demoProducts, demoCategories } = useDemo();

  const [allProducts, setAllProducts] = useState([]);
  const [allCategories, setAllCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [fetchError, setFetchError] = useState(null);

  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState('default');
  const [onlyDiscounted, setOnlyDiscounted] = useState(false);
  const [showRecipeDialog, setShowRecipeDialog] = useState(false);
  const requestIdRef = useRef(0);

  const loadData = useCallback(async () => {
    const currentRequestId = ++requestIdRef.current;

    if (isDemoMode) {
      setFetchError(null);
      setAllProducts(demoProducts);
      setAllCategories(demoCategories);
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
      setAllCategories(
        Array.isArray(categoriesRes.data) ? categoriesRes.data : [],
      );
    } catch (error) {
      if (currentRequestId !== requestIdRef.current) return;
      console.error('Error fetching category data:', error);
      setFetchError('Không thể tải dữ liệu danh mục từ máy chủ.');
    } finally {
      if (currentRequestId === requestIdRef.current) {
        setLoading(false);
      }
    }
  }, [isDemoMode, demoProducts, demoCategories]);

  useEffect(() => {
    loadData();
    setSearchQuery('');
    setOnlyDiscounted(false);
    setSortBy('default');
  }, [loadData, slug]);

  useEffect(() => {
    const handleOpenRecipe = () => setShowRecipeDialog(true);
    window.addEventListener('openRecipeDialog', handleOpenRecipe);
    return () => window.removeEventListener('openRecipeDialog', handleOpenRecipe);
  }, []);

  const currentCategory = useMemo(
    () => allCategories.find((c) => matchesSlug(c.name, slug)) || null,
    [allCategories, slug],
  );

  const categoryProducts = useMemo(() => {
    if (!currentCategory) return [];
    return allProducts.filter(
      (p) => getCategoryId(p.category) === String(currentCategory._id),
    );
  }, [allProducts, currentCategory]);

  const hasDiscountedInCategory = useMemo(
    () => categoryProducts.some((p) => getProductPricing(p).hasDiscount),
    [categoryProducts],
  );

  const displayedProducts = useMemo(
    () =>
      filterProducts(categoryProducts, {
        query: searchQuery,
        onlyDiscounted,
        sortBy,
      }),
    [categoryProducts, searchQuery, onlyDiscounted, sortBy],
  );

  const hasActiveFilter = Boolean(
    searchQuery.trim() || onlyDiscounted || sortBy !== 'default',
  );

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col">
      <EnhancedHeader allProducts={allProducts} />

      <main className="container mx-auto px-4 py-8 flex-1">
        {/* Category Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
          <div className="flex items-center gap-3.5">
            <Button
              type="button"
              variant="outline"
              size="icon"
              aria-label="Quay về trang chủ"
              onClick={() => navigate('/')}
              className="rounded-full shrink-0"
            >
              <ArrowLeft className="h-4 w-4" />
            </Button>
            <div className="flex items-center gap-3">
              {currentCategory && (
                <div className="h-11 w-11 rounded-2xl bg-secondary text-primary flex items-center justify-center shrink-0">
                  <CategoryIcon name={currentCategory.name} className="h-5 w-5" />
                </div>
              )}
              <div>
                <h1 className="font-editorial text-2xl sm:text-3xl font-bold text-foreground">
                  {loading
                    ? 'Đang tải danh mục...'
                    : currentCategory
                      ? currentCategory.name
                      : 'Danh mục không tồn tại'}
                </h1>
                {!loading && currentCategory && (
                  <p className="text-sm text-muted-foreground">
                    {displayedProducts.length} / {categoryProducts.length} sản phẩm
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Category Switcher Pills */}
        {!loading && allCategories.length > 0 && (
          <div
            role="navigation"
            aria-label="Chuyển nhanh danh mục"
            className="flex flex-wrap gap-2 mb-6"
          >
            {allCategories.map((cat) => {
              const isCurrent =
                currentCategory && String(cat._id) === String(currentCategory._id);
              return (
                <Link
                  key={cat._id}
                  to={`/danh-muc/${slugifyVietnamese(cat.name)}`}
                  aria-current={isCurrent ? 'page' : undefined}
                  className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                    isCurrent
                      ? 'bg-primary text-primary-foreground'
                      : 'bg-secondary text-secondary-foreground hover:bg-primary/15'
                  }`}
                >
                  {cat.name}
                </Link>
              );
            })}
          </div>
        )}

        {/* Filter Bar within Category */}
        {!loading && currentCategory && categoryProducts.length > 0 && (
          <div className="rounded-2xl border border-border bg-card p-4 mb-6 flex flex-col md:flex-row gap-3 items-stretch md:items-center justify-between">
            <div className="relative flex-1 max-w-md">
              <Search
                className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground"
                aria-hidden="true"
              />
              <Input
                type="search"
                aria-label={`Tìm trong danh mục ${currentCategory.name}`}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={`Tìm trong ${currentCategory.name}...`}
                className="pl-9 pr-9 rounded-xl bg-background"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  aria-label="Xóa từ khóa tìm kiếm"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {hasDiscountedInCategory && (
                <button
                  type="button"
                  aria-pressed={onlyDiscounted}
                  onClick={() => setOnlyDiscounted((prev) => !prev)}
                  className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-semibold transition-colors cursor-pointer ${
                    onlyDiscounted
                      ? 'border-[#D95D22] bg-[#D95D22] text-white'
                      : 'border-border bg-background text-foreground hover:bg-secondary'
                  }`}
                >
                  <Tag className="h-3.5 w-3.5" aria-hidden="true" />
                  Đang khuyến mãi
                </button>
              )}

              <div className="inline-flex items-center gap-1.5">
                <SlidersHorizontal
                  className="h-4 w-4 text-muted-foreground hidden sm:block"
                  aria-hidden="true"
                />
                <label htmlFor="category-sort-select" className="sr-only">
                  Sắp xếp sản phẩm
                </label>
                <select
                  id="category-sort-select"
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  className="h-9 rounded-xl border border-border bg-background px-3 text-xs font-medium text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <option value="default">Sắp xếp: Mặc định</option>
                  <option value="name-asc">Tên A → Z</option>
                  <option value="price-asc">Giá thấp → cao</option>
                  <option value="price-desc">Giá cao → thấp</option>
                </select>
              </div>

              {hasActiveFilter && (
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => {
                    setSearchQuery('');
                    setOnlyDiscounted(false);
                    setSortBy('default');
                  }}
                >
                  Đặt lại
                </Button>
              )}
            </div>
          </div>
        )}

        {/* Content States */}
        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
            {[1, 2, 3, 4, 5, 6, 7, 8].map((idx) => (
              <div
                key={idx}
                className="h-80 bg-muted rounded-2xl animate-pulse border border-border/50"
              />
            ))}
          </div>
        ) : fetchError ? (
          <div className="rounded-3xl border border-border bg-card p-10 text-center max-w-lg mx-auto space-y-4">
            <WifiOff className="h-10 w-10 text-[#D95D22] mx-auto" />
            <h2 className="text-lg font-bold text-foreground">
              Chưa thể tải danh mục
            </h2>
            <p className="text-sm text-muted-foreground">{fetchError}</p>
            <Button type="button" onClick={loadData}>
              <RefreshCw className="mr-2 h-4 w-4" />
              Thử lại
            </Button>
          </div>
        ) : !currentCategory ? (
          <div className="rounded-3xl border border-border bg-card p-12 text-center max-w-lg mx-auto space-y-3">
            <p className="text-base font-semibold text-foreground">
              Không tìm thấy danh mục yêu cầu
            </p>
            <Button type="button" onClick={() => navigate('/')}>
              Quay về trang chủ
            </Button>
          </div>
        ) : displayedProducts.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
            {displayedProducts.map((product) => (
              <ProductCard
                key={product._id}
                product={product}
                categoryName={currentCategory.name}
              />
            ))}
          </div>
        ) : (
          <div className="rounded-3xl border border-border bg-card p-12 text-center max-w-lg mx-auto space-y-3">
            <p className="text-base font-semibold text-foreground">
              {hasActiveFilter
                ? 'Không có sản phẩm nào khớp bộ lọc'
                : 'Chưa có sản phẩm nào trong danh mục này'}
            </p>
            {hasActiveFilter ? (
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  setSearchQuery('');
                  setOnlyDiscounted(false);
                  setSortBy('default');
                }}
              >
                Xóa bộ lọc
              </Button>
            ) : (
              <Button type="button" onClick={() => navigate('/')}>
                Quay lại cửa hàng
              </Button>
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

export default CategoryDetail;
