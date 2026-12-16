// src/components/Header.jsx
import React, { useState, useRef, useEffect, useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useCart } from '../hooks/useCart.js';
import { useAuth } from '../hooks/useAuth.js';
import { useDemo } from '../hooks/useDemo.js';
import LoginDialog from '../LoginDialog.jsx';
import ThemeToggle from '../ThemeToggle.jsx';
import DemoModeBanner from './DemoModeBanner.jsx';
import { GroMindLogoMark, ProductVisual } from './GroceryArtwork.jsx';
import { matchesVietnameseSearch, slugifyVietnamese } from '../lib/vietnamese.js';
import { formatVnd, getProductPricing } from '../lib/catalog.js';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Sheet,
  SheetTrigger,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetClose,
} from '@/components/ui/sheet';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  ShoppingBag,
  LogIn,
  LogOut,
  Search,
  X,
  User,
  Menu,
  Heart,
  ChevronDown,
  ChefHat,
  Trash2,
  Plus,
  Minus,
  Settings,
  ClipboardList,
} from 'lucide-react';

function Header({
  onSearch,
  initialQuery = '',
  allProducts = [],
  onOpenCategories,
}) {
  const {
    cartItems,
    itemCount,
    totalAmount,
    decreaseQuantity,
    addToCart,
    removeFromCart,
    clearCart,
  } = useCart();
  const { user, isAuthenticated, logout } = useAuth();
  const { isPublicDemo } = useDemo();
  const navigate = useNavigate();

  const [searchTerm, setSearchTerm] = useState(initialQuery);
  const [isSearchExpanded, setIsSearchExpanded] = useState(false);
  const [showDropdown, setShowDropdown] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);
  const [showLoginDialog, setShowLoginDialog] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isCartOpen, setIsCartOpen] = useState(false);

  const searchRef = useRef(null);

  useEffect(() => {
    setSearchTerm(initialQuery);
  }, [initialQuery]);

  // Vietnamese accent-insensitive & đ-insensitive search suggestions
  const filteredSuggestions = useMemo(() => {
    const trimmed = searchTerm.trim();
    if (!trimmed || allProducts.length === 0) return [];
    return allProducts
      .filter((product) =>
        matchesVietnameseSearch(`${product.name || ''} ${product.unit || ''}`, trimmed),
      )
      .slice(0, 7);
  }, [searchTerm, allProducts]);

  // Close search dropdown on outside click
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (searchRef.current && !searchRef.current.contains(event.target)) {
        setShowDropdown(false);
        setActiveIndex(-1);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const submitSearch = (queryValue) => {
    const cleaned = String(queryValue || '').trim();
    setShowDropdown(false);
    setActiveIndex(-1);
    setIsSearchExpanded(false);

    if (onSearch) {
      onSearch(cleaned);
    } else if (cleaned) {
      navigate(`/?q=${encodeURIComponent(cleaned)}`);
    } else {
      navigate('/');
    }
  };

  const handleFormSubmit = (e) => {
    e.preventDefault();
    if (activeIndex >= 0 && filteredSuggestions[activeIndex]) {
      const selected = filteredSuggestions[activeIndex];
      setShowDropdown(false);
      setActiveIndex(-1);
      navigate(`/${slugifyVietnamese(selected.name)}`);
      return;
    }
    submitSearch(searchTerm);
  };

  const handleSearchKeyDown = (e) => {
    if (!showDropdown || filteredSuggestions.length === 0) {
      if (e.key === 'Escape') {
        setShowDropdown(false);
      }
      return;
    }

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveIndex((prev) =>
        prev < filteredSuggestions.length - 1 ? prev + 1 : 0,
      );
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIndex((prev) =>
        prev > 0 ? prev - 1 : filteredSuggestions.length - 1,
      );
    } else if (e.key === 'Escape') {
      setShowDropdown(false);
      setActiveIndex(-1);
    }
  };

  const handleOpenRecipe = () => {
    setIsMobileMenuOpen(false);
    if (window.location.pathname === '/') {
      window.dispatchEvent(new CustomEvent('openRecipeDialog'));
    } else {
      navigate('/?recipe=1');
    }
  };

  const handleCategoriesNav = () => {
    setIsMobileMenuOpen(false);
    if (onOpenCategories) {
      onOpenCategories();
      return;
    }
    if (window.location.pathname === '/') {
      const el = document.getElementById('danh-muc');
      if (el) {
        el.scrollIntoView({ behavior: 'smooth' });
        return;
      }
    }
    navigate('/#danh-muc');
  };


  return (
    <header className="w-full sticky top-0 z-50">
      <DemoModeBanner />

      {/* Top Forest Utility Strip */}
      <div className="bg-[#143725] dark:bg-[#0D1E15] text-[#FAF6EE] border-b border-[#244E37]">
        <div className="container mx-auto px-4 py-1.5 flex justify-between items-center text-xs sm:text-sm">
          <div className="flex items-center gap-4">
            <span className="inline-flex items-center gap-1.5 text-[#E8EFE9]">
              <span>Cửa hàng GroMind</span>
            </span>
          </div>
          <div className="flex items-center gap-2 sm:gap-3">
            <button
              type="button"
              onClick={handleOpenRecipe}
              className="hidden sm:inline-flex items-center gap-1.5 rounded-full bg-[#1F5137] hover:bg-[#286545] px-2.5 py-0.5 text-xs font-medium text-[#FAF6EE] transition-colors cursor-pointer"
            >
              <ChefHat className="h-3.5 w-3.5 text-[#F2A66E]" aria-hidden="true" />
              <span>Trợ lý Minder</span>
            </button>
            <ThemeToggle className="h-7 w-7 text-[#FAF6EE] hover:bg-white/10 hover:text-white" />
          </div>
        </div>
      </div>

      {/* Main Warm Cream Navigation Bar */}
      <div className="bg-card/95 backdrop-blur-md border-b border-border shadow-xs">
        <div className="container mx-auto px-4">
          <div className="flex items-center justify-between gap-3 py-3">
            {/* Mobile Menu Toggle + Brand */}
            <div className="flex items-center gap-2">
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className="md:hidden text-foreground"
                aria-label={isMobileMenuOpen ? 'Đóng menu' : 'Mở menu'}
                aria-expanded={isMobileMenuOpen}
                onClick={() => setIsMobileMenuOpen((prev) => !prev)}
              >
                {isMobileMenuOpen ? (
                  <X className="h-5 w-5" />
                ) : (
                  <Menu className="h-5 w-5" />
                )}
              </Button>

              <Link
                to="/"
                onClick={() => {
                  if (onSearch) onSearch('');
                }}
                className="inline-flex items-center gap-2.5 group rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring pr-1"
              >
                <GroMindLogoMark className="h-9 w-9 shrink-0 transition-transform duration-200 group-hover:scale-105" />
                <div className="leading-tight">
                  <span className="text-xl font-bold tracking-tight text-foreground block">
                    GroMind
                  </span>
                  <span className="hidden sm:block text-[11px] font-medium text-muted-foreground">
                    Đi chợ thông minh
                  </span>
                </div>
              </Link>
            </div>

            {/* Desktop Search Bar */}
            <form
              role="search"
              onSubmit={handleFormSubmit}
              className="hidden md:flex items-center flex-1 max-w-xl mx-4"
              ref={searchRef}
            >
              <div className="relative w-full">
                <Search
                  className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground"
                  aria-hidden="true"
                />
                <Input
                  type="search"
                  role="combobox"
                  aria-label="Tìm kiếm sản phẩm"
                  aria-expanded={showDropdown && filteredSuggestions.length > 0}
                  aria-controls="header-search-suggestions"
                  aria-autocomplete="list"
                  aria-activedescendant={
                    activeIndex >= 0
                      ? `header-suggestion-${activeIndex}`
                      : undefined
                  }
                  value={searchTerm}
                  onChange={(e) => {
                    const value = e.target.value;
                    setSearchTerm(value);
                    setActiveIndex(-1);
                    setShowDropdown(Boolean(value.trim()));
                    if (!value.trim() && onSearch) {
                      onSearch('');
                    }
                  }}
                  onFocus={() => {
                    if (searchTerm.trim()) setShowDropdown(true);
                  }}
                  onKeyDown={handleSearchKeyDown}
                  placeholder="Tìm rau củ, đậu phụ, trái cây, gạo... (hỗ trợ không dấu)"
                  className="w-full h-10 pl-10 pr-24 rounded-full border-border bg-background/80 text-foreground placeholder:text-muted-foreground focus-visible:ring-primary"
                  autoComplete="off"
                />
                <div className="absolute right-1.5 top-1/2 -translate-y-1/2 flex items-center gap-1">
                  {searchTerm && (
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      aria-label="Xóa từ khóa tìm kiếm"
                      className="h-7 w-7 rounded-full text-muted-foreground hover:text-foreground"
                      onClick={() => {
                        setSearchTerm('');
                        setShowDropdown(false);
                        setActiveIndex(-1);
                        if (onSearch) onSearch('');
                      }}
                    >
                      <X className="h-3.5 w-3.5" />
                    </Button>
                  )}
                  <Button
                    type="submit"
                    size="sm"
                    className="h-7 rounded-full px-3.5 bg-primary hover:bg-primary/90 text-primary-foreground text-xs font-semibold"
                  >
                    Tìm
                  </Button>
                </div>

                {/* Keyboard-accessible Search Suggestions Dropdown */}
                {showDropdown && searchTerm.trim() && (
                  <div
                    id="header-search-suggestions"
                    role="listbox"
                    className="absolute top-full left-0 right-0 mt-2 bg-popover border border-border rounded-2xl shadow-xl overflow-hidden z-50"
                  >
                    {filteredSuggestions.length > 0 ? (
                      <div className="max-h-96 overflow-y-auto">
                        <div className="px-4 py-2 bg-muted/60 border-b border-border flex items-center justify-between">
                          <span className="text-xs font-semibold text-muted-foreground">
                            Gợi ý nhanh
                          </span>
                          <span className="text-[11px] text-muted-foreground">
                            ↑↓ chọn · Enter mở
                          </span>
                        </div>
                        {filteredSuggestions.map((product, idx) => {
                          const pricing = getProductPricing(product);
                          const isHighlighted = idx === activeIndex;
                          return (
                            <button
                              id={`header-suggestion-${idx}`}
                              key={product._id}
                              type="button"
                              role="option"
                              aria-selected={isHighlighted}
                              onClick={() => {
                                setShowDropdown(false);
                                setActiveIndex(-1);
                                navigate(`/${slugifyVietnamese(product.name)}`);
                              }}
                              className={`w-full text-left px-4 py-2.5 transition-colors border-b border-border/60 last:border-b-0 flex items-center gap-3 cursor-pointer ${
                                isHighlighted
                                  ? 'bg-secondary'
                                  : 'hover:bg-muted/70'
                              }`}
                            >
                              <div className="w-10 h-10 rounded-lg overflow-hidden shrink-0 border border-border/60">
                                <ProductVisual product={product} compact />
                              </div>
                              <div className="flex-1 min-w-0">
                                <p className="text-sm font-medium text-foreground truncate">
                                  {product.name}
                                </p>
                                <p className="text-xs text-muted-foreground">
                                  Đơn vị: {product.unit}
                                </p>
                              </div>
                              <div className="text-right shrink-0">
                                <p className="text-sm font-bold text-primary">
                                  {formatVnd(pricing.finalPrice)}
                                </p>
                                {pricing.hasDiscount && (
                                  <p className="text-[11px] text-muted-foreground line-through">
                                    {formatVnd(pricing.originalPrice)}
                                  </p>
                                )}
                              </div>
                            </button>
                          );
                        })}
                        <button
                          type="button"
                          onClick={() => submitSearch(searchTerm)}
                          className="w-full px-4 py-2.5 text-xs font-semibold text-primary bg-secondary/50 hover:bg-secondary text-center transition-colors cursor-pointer"
                        >
                          Xem tất cả kết quả cho &ldquo;{searchTerm.trim()}&rdquo;
                        </button>
                      </div>
                    ) : (
                      <div className="px-4 py-4 text-sm text-muted-foreground text-center">
                        Không có gợi ý khớp với &ldquo;{searchTerm.trim()}&rdquo;. Nhấn Enter để tìm toàn cửa hàng.
                      </div>
                    )}
                  </div>
                )}
              </div>
            </form>

            {/* Right Action Cluster */}
            <div className="flex items-center gap-1 sm:gap-2">
              {/* Mobile Search Trigger */}
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className="md:hidden text-foreground"
                aria-label="Mở ô tìm kiếm"
                onClick={() => setIsSearchExpanded((prev) => !prev)}
              >
                <Search className="h-5 w-5" />
              </Button>

              {/* Favorites */}
              <Button
                type="button"
                variant="ghost"
                size="icon"
                aria-label="Sản phẩm yêu thích"
                className="hidden sm:inline-flex text-foreground hover:bg-secondary"
                onClick={() => navigate('/favorites')}
              >
                <Heart className="h-5 w-5" />
              </Button>

              {/* Cart Drawer */}
              <Sheet open={isCartOpen} onOpenChange={setIsCartOpen}>
                <SheetTrigger asChild>
                  <Button
                    type="button"
                    variant="outline"
                    aria-label={`Giỏ hàng, ${itemCount} sản phẩm`}
                    className="relative rounded-full border-border bg-background/70 hover:bg-secondary flex items-center gap-2 px-3 sm:px-4"
                  >
                    <ShoppingBag className="h-4 w-4 text-primary" />
                    <span className="hidden sm:inline text-sm font-semibold">
                      Giỏ hàng
                    </span>
                    {itemCount > 0 && (
                      <span className="bg-[#D95D22] text-white text-[11px] rounded-full min-w-5 h-5 px-1.5 flex items-center justify-center font-bold">
                        {itemCount}
                      </span>
                    )}
                  </Button>
                </SheetTrigger>

                <SheetContent className="w-full sm:w-[400px] bg-card border-l border-border flex flex-col p-6">
                  <SheetHeader className="flex flex-row items-center justify-between pr-8 space-y-0">
                    <SheetTitle className="text-foreground text-lg">
                      Giỏ hàng ({itemCount})
                    </SheetTitle>
                    {itemCount > 0 && (
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        className="text-destructive hover:text-destructive hover:bg-destructive/10 h-auto px-2 py-1 text-xs"
                        onClick={clearCart}
                      >
                        Xóa tất cả
                      </Button>
                    )}
                  </SheetHeader>

                  <div className="flex-1 overflow-y-auto mt-4 pr-1">
                    {cartItems.length === 0 ? (
                      <div className="flex flex-col items-center justify-center py-14 text-center">
                        <div className="h-16 w-16 rounded-2xl bg-secondary text-primary flex items-center justify-center mb-4">
                          <ShoppingBag className="h-8 w-8" />
                        </div>
                        <p className="font-semibold text-foreground mb-1">
                          Giỏ hàng đang trống
                        </p>
                        <p className="text-sm text-muted-foreground mb-5 max-w-[230px]">
                          Thêm rau củ, trái cây hoặc thực phẩm tươi vào giỏ để bắt đầu đi chợ.
                        </p>
                        <SheetClose asChild>
                          <Button
                            type="button"
                            variant="outline"
                            onClick={() => navigate('/')}
                          >
                            Khám phá sản phẩm
                          </Button>
                        </SheetClose>
                      </div>
                    ) : (
                      <div className="space-y-3">
                        {cartItems.map((item) => {
                          const pricing = getProductPricing(item);
                          return (
                            <div
                              key={item._id}
                              className="flex items-center gap-3 p-3 bg-background rounded-xl border border-border/80"
                            >
                              <div className="w-12 h-12 rounded-lg overflow-hidden shrink-0 border border-border/60">
                                <ProductVisual product={item} compact />
                              </div>
                              <div className="flex-1 min-w-0">
                                <p className="font-medium text-sm text-foreground truncate">
                                  {item.name}
                                </p>
                                <p className="text-xs text-muted-foreground">
                                  {formatVnd(pricing.finalPrice)}
                                  {item.unit ? ` / ${item.unit}` : ''}
                                </p>
                              </div>
                              <div className="flex items-center gap-1">
                                <Button
                                  type="button"
                                  variant="outline"
                                  size="icon"
                                  aria-label={`Giảm số lượng ${item.name}`}
                                  className="h-7 w-7 rounded-md"
                                  onClick={() => decreaseQuantity(item._id)}
                                >
                                  <Minus className="h-3.5 w-3.5" />
                                </Button>
                                <span className="w-7 text-center text-sm font-semibold text-foreground">
                                  {item.quantity}
                                </span>
                                <Button
                                  type="button"
                                  variant="outline"
                                  size="icon"
                                  aria-label={`Tăng số lượng ${item.name}`}
                                  className="h-7 w-7 rounded-md"
                                  onClick={() => addToCart(item)}
                                >
                                  <Plus className="h-3.5 w-3.5" />
                                </Button>
                                <Button
                                  type="button"
                                  variant="ghost"
                                  size="icon"
                                  aria-label={`Xóa ${item.name} khỏi giỏ`}
                                  className="h-7 w-7 text-muted-foreground hover:text-destructive"
                                  onClick={() => removeFromCart(item._id)}
                                >
                                  <Trash2 className="h-3.5 w-3.5" />
                                </Button>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>

                  {cartItems.length > 0 && (
                    <div className="border-t border-border pt-4 mt-4 space-y-3">
                      <div className="flex justify-between items-baseline">
                        <span className="text-sm text-muted-foreground">
                          Tạm tính:
                        </span>
                        <span className="text-xl font-bold text-primary">
                          {formatVnd(totalAmount)}
                        </span>
                      </div>
                      <Button
                        type="button"
                        className="w-full h-11 rounded-xl bg-primary hover:bg-primary/90 text-primary-foreground font-semibold"
                        onClick={() => {
                          setIsCartOpen(false);
                          navigate('/checkout');
                        }}
                      >
                        Tiến hành thanh toán
                      </Button>
                    </div>
                  )}
                </SheetContent>
              </Sheet>

              {/* User Menu / Login */}
              {isAuthenticated ? (
                <DropdownMenu modal={false}>
                  <DropdownMenuTrigger asChild>
                    <Button
                      type="button"
                      variant="ghost"
                      className="rounded-full gap-1.5 text-foreground hover:bg-secondary px-2.5 sm:px-3"
                    >
                      <span className="h-7 w-7 rounded-full bg-primary/15 text-primary flex items-center justify-center font-semibold text-xs">
                        {(user?.name || 'U').charAt(0).toUpperCase()}
                      </span>
                      <span className="hidden lg:inline text-sm font-medium max-w-[110px] truncate">
                        {user?.name}
                      </span>
                      <ChevronDown className="h-4 w-4 text-muted-foreground" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent
                    align="end"
                    className="w-56 bg-popover border-border shadow-lg z-50"
                  >
                    <DropdownMenuLabel className="text-foreground">
                      <span className="block truncate">{user?.name}</span>
                      {user?.username && (
                        <span className="text-xs font-normal text-muted-foreground">
                          @{user.username}
                        </span>
                      )}
                    </DropdownMenuLabel>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem
                      onClick={() => navigate('/account')}
                      className="cursor-pointer"
                    >
                      <User className="mr-2 h-4 w-4" />
                      Thông tin cá nhân
                    </DropdownMenuItem>
                    <DropdownMenuItem
                      onClick={() => navigate('/orders')}
                      className="cursor-pointer"
                    >
                      <ClipboardList className="mr-2 h-4 w-4" />
                      Đơn hàng của tôi
                    </DropdownMenuItem>
                    <DropdownMenuItem
                      onClick={() => navigate('/favorites')}
                      className="cursor-pointer"
                    >
                      <Heart className="mr-2 h-4 w-4" />
                      Sản phẩm yêu thích
                    </DropdownMenuItem>
                    {user?.username === 'admin' && (
                      <>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem
                          onClick={() => navigate('/admin')}
                          className="cursor-pointer"
                        >
                          <Settings className="mr-2 h-4 w-4" />
                          Quản trị cửa hàng
                        </DropdownMenuItem>
                      </>
                    )}
                    <DropdownMenuSeparator />
                    <DropdownMenuItem
                      onClick={logout}
                      className="text-destructive focus:text-destructive cursor-pointer"
                    >
                      <LogOut className="mr-2 h-4 w-4" />
                      Đăng xuất
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              ) : !isPublicDemo ? (
                <Button
                  type="button"
                  variant="ghost"
                  className="hidden sm:inline-flex rounded-full text-foreground hover:bg-secondary"
                  onClick={() => setShowLoginDialog(true)}
                >
                  <LogIn className="mr-1.5 h-4 w-4" />
                  Đăng nhập
                </Button>
              ) : null}
            </div>
          </div>

          {/* Mobile Search Bar */}
          {isSearchExpanded && (
            <form
              role="search"
              onSubmit={handleFormSubmit}
              className="md:hidden pb-3"
            >
              <div className="relative">
                <Input
                  type="search"
                  aria-label="Tìm kiếm sản phẩm"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Tìm rau củ, đậu phụ, trái cây..."
                  className="w-full rounded-full pr-20 bg-background"
                  autoFocus
                />
                <div className="absolute right-1.5 top-1/2 -translate-y-1/2 flex items-center gap-1">
                  {searchTerm && (
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      aria-label="Xóa từ khóa"
                      className="h-7 w-7 rounded-full"
                      onClick={() => {
                        setSearchTerm('');
                        if (onSearch) onSearch('');
                      }}
                    >
                      <X className="h-4 w-4" />
                    </Button>
                  )}
                  <Button
                    type="submit"
                    size="icon"
                    aria-label="Tìm kiếm"
                    className="h-7 w-7 rounded-full"
                  >
                    <Search className="h-3.5 w-3.5" />
                  </Button>
                </div>
              </div>
            </form>
          )}
        </div>

        {/* Mobile Menu Drawer */}
        {isMobileMenuOpen && (
          <div className="md:hidden border-t border-border bg-card">
            <nav
              aria-label="Điều hướng di động"
              className="container mx-auto px-4 py-3 space-y-1"
            >
              <Button
                type="button"
                variant="ghost"
                className="w-full justify-start"
                onClick={handleCategoriesNav}
              >
                <Menu className="mr-2 h-4 w-4 text-primary" />
                Danh mục sản phẩm
              </Button>
              <Button
                type="button"
                variant="ghost"
                className="w-full justify-start"
                onClick={handleOpenRecipe}
              >
                <ChefHat className="mr-2 h-4 w-4 text-[#D95D22]" />
                Trợ lý gợi ý món Minder
              </Button>
              <Button
                type="button"
                variant="ghost"
                className="w-full justify-start"
                onClick={() => {
                  setIsMobileMenuOpen(false);
                  navigate('/favorites');
                }}
              >
                <Heart className="mr-2 h-4 w-4 text-primary" />
                Sản phẩm yêu thích
              </Button>
              {isAuthenticated && (
                <Button
                  type="button"
                  variant="ghost"
                  className="w-full justify-start"
                  onClick={() => {
                    setIsMobileMenuOpen(false);
                    navigate('/orders');
                  }}
                >
                  <ClipboardList className="mr-2 h-4 w-4 text-primary" />
                  Đơn hàng của tôi
                </Button>
              )}
              {!isAuthenticated && !isPublicDemo && (
                <Button
                  type="button"
                  variant="ghost"
                  className="w-full justify-start text-primary font-semibold"
                  onClick={() => {
                    setIsMobileMenuOpen(false);
                    setShowLoginDialog(true);
                  }}
                >
                  <LogIn className="mr-2 h-4 w-4" />
                  Đăng nhập / Đăng ký
                </Button>
              )}
            </nav>
          </div>
        )}
      </div>

      {!isPublicDemo && (
        <LoginDialog
          isOpen={showLoginDialog}
          onClose={() => setShowLoginDialog(false)}
        />
      )}
    </header>
  );
}

export default Header;
