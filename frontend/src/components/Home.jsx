// src/components/Home.jsx
import React, { useState, useEffect, useMemo, useCallback, useRef } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  ArrowRight,
  ChefHat,
  Clock,
  FlaskConical,
  Leaf,
  RefreshCw,
  Search,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  Tag,
  Truck,
  WifiOff,
  X,
} from 'lucide-react';

import EnhancedHeader from './Header.jsx';
import CategorySidebar from '../CategorySidebar.jsx';
import ProductCard from './ProductCard.jsx';
import Footer from '../Footer.jsx';
import RecipeDialog from '../RecipeDialog.jsx';
import FloatingRecipeButton from '../FloatingRecipeButton.jsx';
import { CategoryIcon, EditorialHeroArtwork } from './GroceryArtwork.jsx';
import { apiClient } from '../lib/api.js';
import { slugifyVietnamese } from '../lib/vietnamese.js';
import {
  attachCategoryCounts,
  filterProducts,
  getCategoryId,
  getProductPricing,
} from '../lib/catalog.js';
import { useDemo } from '../hooks/useDemo.js';

function EditorialHero({ onExploreCatalog, onOpenRecipe, productCount, categoryCount }) {
  return (
    <section className="relative overflow-hidden editorial-surface border-b border-border/80">
      <div className="container mx-auto px-4 py-10 md:py-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
          {/* Editorial Copy */}
          <div className="lg:col-span-7 space-y-5">
            <div className="inline-flex items-center gap-2 rounded-full border border-primary/25 bg-secondary/90 px-3.5 py-1.5 text-xs font-semibold text-primary">
              <Leaf className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Đi chợ trực tuyến · Trợ lý bếp Minder</span>
            </div>

            <h1 className="font-editorial text-4xl sm:text-5xl lg:text-[3.35rem] font-bold tracking-tight text-foreground leading-[1.12]">
              Rau củ tươi ngon cho{' '}
              <span className="text-primary">gian bếp Việt</span> mỗi ngày
            </h1>

            <p className="text-base sm:text-lg text-muted-foreground max-w-xl leading-relaxed">
              Chọn nhanh thực phẩm theo danh mục rõ ràng, tìm kiếm tiếng Việt không dấu
              chính xác và gợi ý thực đơn phù hợp ngay với nguyên liệu có sẵn tại GroMind.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Button
                type="button"
                size="lg"
                onClick={onExploreCatalog}
                className="h-12 rounded-full px-7 bg-primary hover:bg-primary/90 text-primary-foreground font-semibold shadow-sm"
              >
                Khám phá cửa hàng
                <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
              <Button
                type="button"
                size="lg"
                variant="outline"
                onClick={onOpenRecipe}
                className="h-12 rounded-full px-6 border-[#D95D22]/40 bg-card hover:bg-[#FBECE2] dark:hover:bg-[#312117] text-[#9B3E14] dark:text-[#F6B085] font-semibold"
              >
                <ChefHat className="mr-2 h-4 w-4 text-[#D95D22]" />
                Gợi ý món cùng Minder
              </Button>
            </div>

            {/* Honest live catalog summary */}
            <div className="flex flex-wrap items-center gap-6 pt-3 text-sm text-muted-foreground border-t border-border/70">
              <div>
                <span className="font-bold text-foreground text-base">
                  {categoryCount > 0 ? `${categoryCount}` : '—'}
                </span>{' '}
                danh mục thực phẩm
              </div>
              <div className="h-4 w-px bg-border" aria-hidden="true" />
              <div>
                <span className="font-bold text-foreground text-base">
                  {productCount > 0 ? `${productCount}` : '—'}
                </span>{' '}
                sản phẩm hiện có
              </div>
            </div>
          </div>

          {/* Local Editorial SVG Artwork */}
          <div className="lg:col-span-5">
            <EditorialHeroArtwork />
          </div>
        </div>
      </div>
    </section>
  );
}

function StorePromises() {
  const items = [
    {
      icon: Truck,
      title: 'Danh sách mua sắm',
      description: 'Chọn số lượng và xem tạm tính ngay trong giỏ hàng.',
    },
    {
      icon: Leaf,
      title: 'Danh mục dễ tìm',
      description: 'Danh mục rau củ, trái cây và đồ khô sắp xếp rõ ràng, dễ chọn mua.',
    },
    {
      icon: ChefHat,
      title: 'Trợ lý công thức Minder',
      description: 'Gợi ý món ngon dựa trên đúng nguyên liệu đang bán tại cửa hàng.',
    },
    {
      icon: ShieldCheck,
      title: 'Đặt hàng minh bạch',
      description: 'Giá hiển thị rõ ràng theo từng đơn vị, theo dõi trạng thái đơn trực tiếp.',
    },
  ];

  return (
    <section aria-label="Tính năng cửa hàng" className="py-10 border-b border-border/70">
      <div className="container mx-auto px-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {items.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.title}
                className="flex items-start gap-3.5 rounded-2xl border border-border/80 bg-card p-4 shadow-2xs"
              >
                <div className="h-10 w-10 rounded-xl bg-secondary text-primary flex items-center justify-center shrink-0">
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </div>
                <div>
                  <h2 className="font-semibold text-sm text-foreground mb-1">
                    {item.title}
                  </h2>
                  <p className="text-xs text-muted-foreground leading-relaxed">
                    {item.description}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

function CategoryShowcase({ categories, onSelectCategory, onViewAll }) {
  if (categories.length === 0) return null;

  return (
    <section id="danh-muc" className="py-12">
      <div className="container mx-auto px-4">
        <div className="flex flex-col sm:flex-row items-start sm:items-end justify-between mb-6 gap-3">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-[#D95D22] mb-1">
              Phân loại rõ ràng
            </p>
            <h2 className="font-editorial text-2xl sm:text-3xl font-bold text-foreground">
              Danh mục sản phẩm
            </h2>
          </div>
          <Button
            type="button"
            variant="outline"
            onClick={onViewAll}
            className="rounded-full"
          >
            Xem tất cả danh mục
            <ArrowRight className="ml-1.5 h-4 w-4" />
          </Button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3.5">
          {categories.slice(0, 10).map((category) => (
            <button
              key={category._id}
              type="button"
              onClick={() => onSelectCategory(category._id)}
              className="group flex flex-col items-start rounded-2xl border border-border bg-card p-4 text-left shadow-2xs transition-all duration-200 hover:border-primary/50 hover:shadow-md hover:-translate-y-0.5 cursor-pointer"
            >
              <div className="h-11 w-11 rounded-xl bg-secondary text-primary flex items-center justify-center mb-3 transition-colors group-hover:bg-primary group-hover:text-primary-foreground">
                <CategoryIcon name={category.name} className="h-5 w-5" />
              </div>
              <h3 className="font-semibold text-sm text-foreground group-hover:text-primary transition-colors line-clamp-1">
                {category.name}
              </h3>
              <p className="text-xs text-muted-foreground mt-0.5">
                {category.productCount || 0} sản phẩm
              </p>
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}

function ProductSection({
  title,
  eyebrow,
  subtitle,
  products,
  categoryMap,
  showViewAll = true,
  onViewAll,
  accentBadge = false,
}) {
  if (!products || products.length === 0) return null;

  return (
    <section className="py-10 border-t border-border/60">
      <div className="container mx-auto px-4">
        <div className="flex flex-col sm:flex-row items-start sm:items-end justify-between mb-6 gap-3">
          <div>
            {eyebrow && (
              <p className="text-xs font-semibold uppercase tracking-widest text-[#D95D22] mb-1">
                {eyebrow}
              </p>
            )}
            <h2 className="font-editorial text-2xl sm:text-3xl font-bold text-foreground flex items-center gap-2">
              {title}
              {accentBadge && (
                <Sparkles className="h-5 w-5 text-[#D95D22]" aria-hidden="true" />
              )}
            </h2>
            {subtitle && (
              <p className="text-sm text-muted-foreground mt-1">{subtitle}</p>
            )}
          </div>
          {showViewAll && onViewAll && (
            <Button
              type="button"
              variant="outline"
              onClick={onViewAll}
              className="rounded-full"
            >
              Xem tất cả
              <ArrowRight className="ml-1.5 h-4 w-4" />
            </Button>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
          {products.map((product) => (
            <ProductCard
              key={product._id}
              product={product}
              categoryName={categoryMap.get(getCategoryId(product.category)) || ''}
            />
          ))}
        </div>
      </div>
    </section>
  );
}

function CategoriesListDialog({ isOpen, onClose, categories }) {
  const navigate = useNavigate();

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl bg-card border-border p-6">
        <DialogHeader>
          <DialogTitle className="font-editorial text-2xl font-bold text-foreground">
            Tất cả danh mục
          </DialogTitle>
        </DialogHeader>

        {categories.length === 0 ? (
          <p className="text-sm text-muted-foreground py-6 text-center">
            Chưa có danh mục nào.
          </p>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 mt-2 max-h-[60vh] overflow-y-auto pr-1">
            {categories.map((cat) => (
              <button
                key={cat._id}
                type="button"
                onClick={() => {
                  navigate(`/danh-muc/${slugifyVietnamese(cat.name)}`);
                  onClose();
                }}
                className="flex flex-col items-center p-4 rounded-xl border border-border bg-background hover:bg-secondary/70 hover:border-primary/40 transition-colors group text-center cursor-pointer"
              >
                <div className="h-10 w-10 rounded-xl bg-secondary text-primary flex items-center justify-center mb-2 group-hover:scale-105 transition-transform">
                  <CategoryIcon name={cat.name} className="h-5 w-5" />
                </div>
                <span className="font-semibold text-sm text-foreground group-hover:text-primary">
                  {cat.name}
                </span>
                <span className="text-xs text-muted-foreground mt-0.5">
                  {cat.productCount || 0} sản phẩm
                </span>
              </button>
            ))}
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}

function CatalogSkeleton() {
  return (
    <section className="py-12" aria-busy="true" aria-label="Đang tải danh mục sản phẩm">
      <div className="container mx-auto px-4 space-y-10">
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3.5">
          {[1, 2, 3, 4, 5].map((idx) => (
            <div
              key={idx}
              className="h-28 rounded-2xl bg-muted animate-pulse border border-border/50"
            />
          ))}
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
          {[1, 2, 3, 4, 5, 6, 7, 8].map((idx) => (
            <div
              key={idx}
              className="h-80 rounded-2xl bg-muted animate-pulse border border-border/50"
            />
          ))}
        </div>
      </div>
    </section>
  );
}

export default function Home() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const { isDemoMode, enableDemoMode, demoProducts, demoCategories } = useDemo();

  const [allProducts, setAllProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [fetchError, setFetchError] = useState(null);

  const [selectedCategory, setSelectedCategory] = useState(null);
  const [searchQuery, setSearchQuery] = useState(() => searchParams.get('q') || '');
  const [onlyDiscounted, setOnlyDiscounted] = useState(false);
  const [sortBy, setSortBy] = useState('default');
  const [showRecipeDialog, setShowRecipeDialog] = useState(false);
  const [showCategoriesDialog, setShowCategoriesDialog] = useState(false);
  const requestIdRef = useRef(0);

  // Sync URL query param (?q=... and ?recipe=1)
  useEffect(() => {
    const urlQuery = searchParams.get('q') || '';
    setSearchQuery(urlQuery);
    if (searchParams.get('recipe') === '1') {
      setShowRecipeDialog(true);
    }
  }, [searchParams]);

  const loadCatalog = useCallback(async () => {
    const currentRequestId = ++requestIdRef.current;

    if (isDemoMode) {
      setFetchError(null);
      setAllProducts(demoProducts);
      setCategories(attachCategoryCounts(demoCategories, demoProducts));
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

      const products = Array.isArray(productsRes.data) ? productsRes.data : [];
      const rawCategories = Array.isArray(categoriesRes.data)
        ? categoriesRes.data
        : [];

      setAllProducts(products);
      setCategories(attachCategoryCounts(rawCategories, products));
    } catch (err) {
      if (currentRequestId !== requestIdRef.current) return;
      console.error('Lỗi khi tải dữ liệu cửa hàng:', err);
      setFetchError(
        'Không thể kết nối tới máy chủ cửa hàng. Vui lòng kiểm tra kết nối backend hoặc thử tải lại.',
      );
      setAllProducts([]);
      setCategories([]);
    } finally {
      if (currentRequestId === requestIdRef.current) {
        setLoading(false);
      }
    }
  }, [isDemoMode, demoProducts, demoCategories]);

  useEffect(() => {
    loadCatalog();
  }, [loadCatalog]);

  useEffect(() => {
    const handleOpenRecipeDialog = () => setShowRecipeDialog(true);
    window.addEventListener('openRecipeDialog', handleOpenRecipeDialog);
    return () =>
      window.removeEventListener('openRecipeDialog', handleOpenRecipeDialog);
  }, []);

  const categoryMap = useMemo(() => {
    const map = new Map();
    categories.forEach((cat) => map.set(String(cat._id), cat.name));
    return map;
  }, [categories]);

  // Featured products with real flags from backend
  const featuredProducts = useMemo(
    () =>
      allProducts
        .filter((p) => p.isFeatured)
        .sort((a, b) => (a.name || '').localeCompare(b.name || '', 'vi'))
        .slice(0, 8),
    [allProducts],
  );

  const hasActiveDiscounted = useMemo(
    () => allProducts.some((p) => getProductPricing(p).hasDiscount),
    [allProducts],
  );

  const isFiltering = Boolean(
    searchQuery.trim() || selectedCategory || onlyDiscounted || sortBy !== 'default',
  );

  const filteredProducts = useMemo(
    () =>
      filterProducts(allProducts, {
        categoryId: selectedCategory,
        query: searchQuery,
        onlyDiscounted,
        sortBy,
        categoryMap,
      }),
    [allProducts, selectedCategory, searchQuery, onlyDiscounted, sortBy, categoryMap],
  );

  const handleSearch = (query) => {
    const next = String(query || '');
    setSearchQuery(next);
    const nextParams = new URLSearchParams(searchParams);
    if (next.trim()) {
      nextParams.set('q', next.trim());
    } else {
      nextParams.delete('q');
    }
    setSearchParams(nextParams, { replace: true });
  };

  const handleResetFilters = () => {
    setSearchQuery('');
    setSelectedCategory(null);
    setOnlyDiscounted(false);
    setSortBy('default');
    const nextParams = new URLSearchParams(searchParams);
    nextParams.delete('q');
    setSearchParams(nextParams, { replace: true });
  };

  const scrollToCatalog = () => {
    const el = document.getElementById('bo-loc-cua-hang') || document.getElementById('danh-muc');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handleSelectCategory = (categoryId) => {
    setSelectedCategory(categoryId);
    const el = document.getElementById('bo-loc-cua-hang');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const selectedCategoryName = selectedCategory
    ? categoryMap.get(String(selectedCategory)) || 'Danh mục'
    : null;

  // Products not mapped to any known category (fallback safety)
  const categorizedProductCount = useMemo(
    () =>
      categories.reduce((acc, cat) => acc + (cat.productCount || 0), 0),
    [categories],
  );

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col">
      <EnhancedHeader
        onSearch={handleSearch}
        initialQuery={searchQuery}
        allProducts={allProducts}
        onOpenCategories={() => setShowCategoriesDialog(true)}
      />

      <main className="flex-1">
        {/* Show editorial hero on landing view */}
        {!isFiltering && (
          <>
            <EditorialHero
              onExploreCatalog={scrollToCatalog}
              onOpenRecipe={() => setShowRecipeDialog(true)}
              productCount={allProducts.length}
              categoryCount={categories.length}
            />
            <StorePromises />
          </>
        )}

        {/* Loading State */}
        {loading && <CatalogSkeleton />}

        {/* Error State (explicit opt-in for synthetic demo, never automatic) */}
        {!loading && fetchError && (
          <section className="py-12">
            <div className="container mx-auto px-4 max-w-2xl">
              <div
                role="alert"
                className="rounded-3xl border border-border bg-card p-8 text-center shadow-sm space-y-4"
              >
                <div className="mx-auto h-14 w-14 rounded-2xl bg-[#FBECE2] dark:bg-[#312117] text-[#D95D22] flex items-center justify-center">
                  <WifiOff className="h-7 w-7" aria-hidden="true" />
                </div>
                <div className="space-y-1.5">
                  <h2 className="text-xl font-bold text-foreground">
                    Chưa thể tải danh sách sản phẩm
                  </h2>
                  <p className="text-sm text-muted-foreground leading-relaxed">
                    {fetchError}
                  </p>
                </div>
                <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
                  <Button type="button" onClick={loadCatalog}>
                    <RefreshCw className="mr-2 h-4 w-4" />
                    Thử tải lại dữ liệu thật
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={enableDemoMode}
                    className="border-[#D95D22]/40 text-[#9B3E14] dark:text-[#F6B085]"
                  >
                    <FlaskConical className="mr-2 h-4 w-4 text-[#D95D22]" />
                    Xem thử dữ liệu mẫu cục bộ
                  </Button>
                </div>
              </div>
            </div>
          </section>
        )}

        {/* Empty Catalog State */}
        {!loading && !fetchError && allProducts.length === 0 && (
          <section className="py-14">
            <div className="container mx-auto px-4 max-w-xl text-center space-y-4">
              <div className="mx-auto h-14 w-14 rounded-2xl bg-secondary text-primary flex items-center justify-center">
                <Clock className="h-7 w-7" aria-hidden="true" />
              </div>
              <h2 className="text-xl font-bold text-foreground">
                Cửa hàng đang cập nhật sản phẩm
              </h2>
              <p className="text-sm text-muted-foreground">
                Hiện chưa có sản phẩm nào được đăng bán. Bạn có thể tải lại sau hoặc
                xem thử giao diện với dữ liệu mẫu cục bộ.
              </p>
              <div className="flex flex-wrap justify-center gap-3 pt-2">
                <Button type="button" variant="outline" onClick={loadCatalog}>
                  <RefreshCw className="mr-2 h-4 w-4" />
                  Tải lại
                </Button>
                {!isDemoMode && (
                  <Button type="button" variant="secondary" onClick={enableDemoMode}>
                    <FlaskConical className="mr-2 h-4 w-4" />
                    Xem thử dữ liệu mẫu
                  </Button>
                )}
              </div>
            </div>
          </section>
        )}

        {/* Active Storefront Content */}
        {!loading && !fetchError && allProducts.length > 0 && (
          <>
            {/* Unified Filter & Quick Search Toolbar */}
            <section
              id="bo-loc-cua-hang"
              aria-label="Bộ lọc và tìm kiếm sản phẩm"
              className="pt-8 pb-4"
            >
              <div className="container mx-auto px-4">
                <div className="rounded-2xl border border-border bg-card p-4 shadow-2xs space-y-3.5">
                  <div className="flex flex-col md:flex-row gap-3 items-stretch md:items-center justify-between">
                    <div className="relative flex-1 max-w-md">
                      <Search
                        className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground"
                        aria-hidden="true"
                      />
                      <Input
                        type="search"
                        aria-label="Lọc nhanh sản phẩm theo tên"
                        value={searchQuery}
                        onChange={(e) => handleSearch(e.target.value)}
                        placeholder="Lọc nhanh (ví dụ: dau phu, duong, ca chua...)"
                        className="pl-9 pr-9 rounded-xl bg-background"
                      />
                      {searchQuery && (
                        <button
                          type="button"
                          onClick={() => handleSearch('')}
                          aria-label="Xóa từ khóa lọc"
                          className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground cursor-pointer"
                        >
                          <X className="h-4 w-4" />
                        </button>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      {hasActiveDiscounted && (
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
                        <label htmlFor="home-sort-select" className="sr-only">
                          Sắp xếp sản phẩm
                        </label>
                        <select
                          id="home-sort-select"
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

                      {isFiltering && (
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={handleResetFilters}
                          className="text-xs text-muted-foreground hover:text-foreground"
                        >
                          <X className="h-3.5 w-3.5 mr-1" />
                          Đặt lại
                        </Button>
                      )}
                    </div>
                  </div>

                  {/* Quick Category Filter Pills */}
                  {categories.length > 0 && (
                    <div
                      role="group"
                      aria-label="Lọc nhanh theo danh mục"
                      className="flex flex-wrap gap-2 pt-1"
                    >
                      <button
                        type="button"
                        aria-pressed={selectedCategory === null}
                        onClick={() => setSelectedCategory(null)}
                        className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                          selectedCategory === null
                            ? 'bg-primary text-primary-foreground'
                            : 'bg-secondary text-secondary-foreground hover:bg-primary/15'
                        }`}
                      >
                        Tất cả ({allProducts.length})
                      </button>
                      {categories.map((cat) => {
                        const active = String(selectedCategory) === String(cat._id);
                        return (
                          <button
                            key={cat._id}
                            type="button"
                            aria-pressed={active}
                            onClick={() =>
                              setSelectedCategory(active ? null : cat._id)
                            }
                            className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                              active
                                ? 'bg-primary text-primary-foreground'
                                : 'bg-secondary text-secondary-foreground hover:bg-primary/15'
                            }`}
                          >
                            {cat.name} ({cat.productCount || 0})
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>
            </section>

            {/* Filtered / Search Results View */}
            {isFiltering ? (
              <section className="py-6">
                <div className="container mx-auto px-4 grid grid-cols-1 lg:grid-cols-4 gap-6">
                  <aside className="lg:col-span-1">
                    <CategorySidebar
                      categories={categories}
                      selectedCategory={selectedCategory}
                      onSelectCategory={setSelectedCategory}
                    />
                  </aside>

                  <div className="lg:col-span-3 space-y-5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <h2 className="font-editorial text-2xl font-bold text-foreground">
                          {searchQuery.trim()
                            ? `Kết quả cho “${searchQuery.trim()}”`
                            : selectedCategoryName || 'Sản phẩm đã lọc'}
                        </h2>
                        <p className="text-sm text-muted-foreground">
                          Tìm thấy {filteredProducts.length} sản phẩm phù hợp
                        </p>
                      </div>
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={handleResetFilters}
                        className="rounded-full"
                      >
                        Xóa tất cả bộ lọc
                      </Button>
                    </div>

                    {filteredProducts.length === 0 ? (
                      <div className="rounded-2xl border border-border bg-card p-10 text-center space-y-3">
                        <p className="text-base font-semibold text-foreground">
                          Không tìm thấy sản phẩm nào phù hợp
                        </p>
                        <p className="text-sm text-muted-foreground">
                          Hãy thử từ khóa ngắn hơn (có dấu hoặc không dấu đều được)
                          hoặc chọn danh mục khác.
                        </p>
                        <Button
                          type="button"
                          variant="outline"
                          onClick={handleResetFilters}
                        >
                          Xem toàn bộ sản phẩm
                        </Button>
                      </div>
                    ) : (
                      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
                        {filteredProducts.map((product) => (
                          <ProductCard
                            key={product._id}
                            product={product}
                            categoryName={
                              categoryMap.get(getCategoryId(product.category)) || ''
                            }
                          />
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </section>
            ) : (
              <>
                {/* Featured Promotions */}
                {featuredProducts.length > 0 && (
                  <ProductSection
                    eyebrow="Ưu đãi tại cửa hàng"
                    title="Sản phẩm khuyến mãi"
                    subtitle="Các mặt hàng đang được cửa hàng lựa chọn nổi bật hôm nay"
                    products={featuredProducts}
                    categoryMap={categoryMap}
                    showViewAll={false}
                    accentBadge
                  />
                )}

                {/* Organized Categories */}
                <CategoryShowcase
                  categories={categories}
                  onSelectCategory={handleSelectCategory}
                  onViewAll={() => setShowCategoriesDialog(true)}
                />

                {/* Per-Category Curated Grids */}
                {categories.map((category) => {
                  const categoryProducts = allProducts
                    .filter((p) => getCategoryId(p.category) === String(category._id))
                    .slice(0, 4);

                  if (categoryProducts.length === 0) return null;

                  return (
                    <ProductSection
                      key={category._id}
                      eyebrow="Tuyển chọn theo nhóm"
                      title={category.name}
                      subtitle={`Khám phá ${category.productCount} sản phẩm thuộc nhóm ${category.name}`}
                      products={categoryProducts}
                      categoryMap={categoryMap}
                      showViewAll={true}
                      onViewAll={() =>
                        navigate(`/danh-muc/${slugifyVietnamese(category.name)}`)
                      }
                    />
                  );
                })}

                {/* Fallback section if products exist without matching categories */}
                {categorizedProductCount === 0 && (
                  <ProductSection
                    eyebrow="Danh sách sản phẩm"
                    title="Tất cả sản phẩm"
                    subtitle="Các sản phẩm hiện có tại GroMind"
                    products={allProducts}
                    categoryMap={categoryMap}
                    showViewAll={false}
                  />
                )}
              </>
            )}
          </>
        )}
      </main>

      <RecipeDialog
        isOpen={showRecipeDialog}
        onClose={() => setShowRecipeDialog(false)}
        allProducts={allProducts}
      />

      <CategoriesListDialog
        isOpen={showCategoriesDialog}
        onClose={() => setShowCategoriesDialog(false)}
        categories={categories}
      />

      <Footer />
      <FloatingRecipeButton />
    </div>
  );
}
