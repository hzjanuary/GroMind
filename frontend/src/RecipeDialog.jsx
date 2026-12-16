// src/RecipeDialog.jsx
import React, { useState } from 'react';
import { useCart } from './hooks/useCart.js';
import { useDemo } from './hooks/useDemo.js';
import { apiClient } from './lib/api.js';
import { normalizeVietnamese } from './lib/vietnamese.js';
import { toast } from './lib/toast.js';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  AlertCircle,
  ChefHat,
  FlaskConical,
  Loader2,
  ShoppingCart,
  Sparkles,
  Wand2,
} from 'lucide-react';

function RecipeDialog({ isOpen, onClose, allProducts = [] }) {
  const { addToCart } = useCart();
  const { isDemoMode, isPublicDemo, canExitDemo, disableDemoMode } = useDemo();
  const [activeTab, setActiveTab] = useState('suggest');

  // Suggestion tab state
  const [suggestionInput, setSuggestionInput] = useState('');
  const [suggestion, setSuggestion] = useState('');
  const [suggestionLoading, setSuggestionLoading] = useState(false);
  const [suggestionError, setSuggestionError] = useState(null);

  // Search tab state
  const [searchTerm, setSearchTerm] = useState('');
  const [recipe, setRecipe] = useState(null);
  const [searchLoading, setSearchLoading] = useState(false);
  const [searchError, setSearchError] = useState(null);

  const handleTabChange = (tab) => {
    setActiveTab(tab);

    if (tab === 'search') {
      setSuggestionInput('');
      setSuggestion('');
      setSuggestionError(null);
    }

    if (tab === 'suggest') {
      setSearchTerm('');
      setRecipe(null);
      setSearchError(null);
    }
  };

  const handleGetSuggestion = async () => {
    if (isDemoMode) {
      setSuggestionError(
        isPublicDemo
          ? 'Bản xem trước công khai chỉ đọc không gọi API Gemini AI.'
          : 'Chế độ dữ liệu mẫu không gọi API Gemini. Vui lòng quay lại dữ liệu thật để dùng Trợ lý Minder.',
      );
      return;
    }

    if (!suggestionInput.trim()) {
      setSuggestionError('Vui lòng nhập một nguyên liệu.');
      return;
    }

    if (allProducts.length === 0) {
      setSuggestionError('Danh sách sản phẩm trống.');
      return;
    }

    setSuggestionLoading(true);
    setSuggestionError(null);
    setSuggestion('');

    try {
      const response = await apiClient.post('/suggest-recipe', {
        mainIngredient: suggestionInput.trim(),
        availableProducts: allProducts,
      });
      if (response.data && response.data.suggestion) {
        setSuggestion(response.data.suggestion);
      }
    } catch (err) {
      const errorMessage = err.response?.data?.error || err.message;
      setSuggestionError(`Không thể lấy gợi ý: ${errorMessage}`);
    } finally {
      setSuggestionLoading(false);
    }
  };

  const handleSearch = async () => {
    if (isDemoMode) {
      setSearchError(
        isPublicDemo
          ? 'Bản xem trước công khai chỉ đọc không gọi API Gemini AI.'
          : 'Chế độ dữ liệu mẫu không gọi API Gemini. Vui lòng quay lại dữ liệu thật để tìm công thức.',
      );
      return;
    }

    if (!searchTerm.trim()) return;
    if (allProducts.length === 0) {
      setSearchError('Chưa tải xong danh sách sản phẩm.');
      return;
    }

    setSearchLoading(true);
    setSearchError(null);
    setRecipe(null);

    try {
      const response = await apiClient.post('/get-recipe-details', {
        dishName: searchTerm.trim(),
        availableProducts: allProducts.map((p) => p.name),
      });
      setRecipe(response.data);
    } catch (err) {
      const errorMessage = err.response?.data?.error || err.message;
      setSearchError(`Không thể tìm thấy: ${errorMessage}`);
    } finally {
      setSearchLoading(false);
    }
  };

  const handleAddAllToCart = () => {
    if (!recipe || !recipe.ingredients) return;

    let added = 0;
    recipe.ingredients.forEach((ingredientItem) => {
      if (ingredientItem.product) {
        addToCart(ingredientItem.product, 1);
        added += 1;
      }
    });

    if (added > 0) {
      toast.success(`Đã thêm ${added} nguyên liệu vào giỏ hàng`);
    }

    setSearchTerm('');
    setRecipe(null);
    onClose();
  };

  const formatSuggestion = (text) => {
    const lines = text.split('\n').filter((line) => line.trim());

    return lines.map((line, idx) => {
      const trimmed = line.trim();

      if (trimmed.startsWith('**') && trimmed.endsWith('**')) {
        const title = trimmed.replace(/\*\*/g, '');
        return (
          <h3 key={idx} className="font-bold text-base text-primary mt-3 mb-1.5">
            {title}
          </h3>
        );
      }

      if (trimmed.startsWith('- ')) {
        return (
          <li key={idx} className="ml-4 text-sm list-disc">
            {trimmed.substring(2)}
          </li>
        );
      }

      if (/^\d+\. /.test(trimmed)) {
        return (
          <li key={idx} className="ml-4 text-sm list-decimal">
            {trimmed.replace(/^\d+\. /, '')}
          </li>
        );
      }

      return (
        <p key={idx} className="text-sm mb-2 leading-relaxed">
          {trimmed}
        </p>
      );
    });
  };

  const handleClose = () => {
    setSuggestionInput('');
    setSuggestion('');
    setSuggestionError(null);
    setSearchTerm('');
    setRecipe(null);
    setSearchError(null);
    onClose();
  };

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-[720px] max-h-[88vh] overflow-y-auto bg-card border-border">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 font-editorial text-xl">
            <ChefHat className="h-5 w-5 text-[#D95D22]" />
            Trợ lý Minder
          </DialogTitle>
          <DialogDescription>
            Gợi ý món ngon hoặc tra công thức chi tiết dựa trên nguyên liệu đang bán tại GroMind.
          </DialogDescription>
        </DialogHeader>

        {isDemoMode && (
          <Alert className="border-[#E8B894] bg-[#FEF1E6] dark:bg-[#2F1F15] text-[#7D3110] dark:text-[#F6C4A4]">
            <FlaskConical className="h-4 w-4 text-[#D95D22]" />
            <AlertDescription className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <span>
                {isPublicDemo
                  ? 'Bản xem trước công khai chỉ đọc không gửi yêu cầu tới dịch vụ Gemini AI.'
                  : 'Chế độ dữ liệu mẫu cục bộ không gửi yêu cầu tới dịch vụ Gemini AI.'}
              </span>
              {canExitDemo && (
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={disableDemoMode}
                  className="h-7 text-xs shrink-0"
                >
                  Quay lại dữ liệu thật
                </Button>
              )}
            </AlertDescription>
          </Alert>
        )}

        <Tabs
          value={activeTab}
          onValueChange={handleTabChange}
          className="w-full"
        >
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="suggest" className="gap-2">
              <Sparkles className="h-4 w-4" />
              Gợi ý món ngon
            </TabsTrigger>
            <TabsTrigger value="search" className="gap-2">
              <Wand2 className="h-4 w-4" />
              Tìm công thức
            </TabsTrigger>
          </TabsList>

          {/* Suggestion Tab */}
          <TabsContent value="suggest" className="space-y-4 pt-2">
            <div className="space-y-2">
              <label
                htmlFor="minder-ingredient"
                className="block text-sm font-medium text-foreground"
              >
                Nhập nguyên liệu bạn muốn nấu
              </label>
              <div className="flex gap-2">
                <Input
                  id="minder-ingredient"
                  placeholder="VD: cà chua, thịt ba chỉ, đậu phụ..."
                  value={suggestionInput}
                  onChange={(e) => setSuggestionInput(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleGetSuggestion()}
                  disabled={suggestionLoading || isDemoMode}
                  className="bg-background"
                />
                <Button
                  type="button"
                  onClick={handleGetSuggestion}
                  disabled={suggestionLoading || isDemoMode}
                  className="gap-1.5 shrink-0"
                >
                  {suggestionLoading ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Đang tìm...
                    </>
                  ) : (
                    <>
                      <Sparkles className="h-4 w-4" />
                      Gợi ý
                    </>
                  )}
                </Button>
              </div>
            </div>

            {suggestionError && (
              <Alert variant="destructive">
                <AlertCircle className="h-4 w-4" />
                <AlertTitle>Thông báo</AlertTitle>
                <AlertDescription>{suggestionError}</AlertDescription>
              </Alert>
            )}

            {suggestion && (
              <div className="bg-secondary/50 border border-border p-5 rounded-2xl space-y-2">
                <h3 className="font-bold text-base text-foreground mb-2">
                  Món ăn gợi ý từ Minder:
                </h3>
                <div className="space-y-1">{formatSuggestion(suggestion)}</div>
              </div>
            )}
          </TabsContent>

          {/* Search Tab */}
          <TabsContent value="search" className="space-y-4 pt-2">
            <div className="space-y-2">
              <label
                htmlFor="minder-dish"
                className="block text-sm font-medium text-foreground"
              >
                Nhập tên món ăn bạn muốn tìm công thức
              </label>
              <div className="flex gap-2">
                <Input
                  id="minder-dish"
                  placeholder="VD: canh chua, thịt kho, đậu sốt cà..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
                  disabled={searchLoading || isDemoMode}
                  className="bg-background"
                />
                <Button
                  type="button"
                  onClick={handleSearch}
                  disabled={searchLoading || isDemoMode}
                  className="gap-1.5 shrink-0"
                >
                  {searchLoading ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Đang tìm...
                    </>
                  ) : (
                    <>
                      <Wand2 className="h-4 w-4" />
                      Tìm
                    </>
                  )}
                </Button>
              </div>
            </div>

            {searchError && (
              <Alert variant="destructive">
                <AlertCircle className="h-4 w-4" />
                <AlertTitle>Thông báo</AlertTitle>
                <AlertDescription>{searchError}</AlertDescription>
              </Alert>
            )}

            {recipe && (
              <div className="space-y-4 border border-border bg-background rounded-2xl p-5">
                <h3 className="font-editorial font-bold text-xl text-foreground">
                  {recipe.name}
                </h3>

                <div>
                  <h4 className="font-semibold text-sm mb-2 text-foreground">
                    Nguyên liệu tại cửa hàng:
                  </h4>
                  <ul className="space-y-1.5">
                    {recipe.ingredients &&
                      recipe.ingredients.map((ingredientItem, idx) => {
                        const product = ingredientItem.product;
                        if (!product) return null;
                        const isAvailable = allProducts.some(
                          (p) =>
                            normalizeVietnamese(p.name) ===
                            normalizeVietnamese(product.name),
                        );
                        return (
                          <li
                            key={idx}
                            className={`text-sm ${
                              isAvailable
                                ? 'text-foreground'
                                : 'text-muted-foreground line-through'
                            }`}
                          >
                            • {product.name}
                            {!isAvailable && ' (tạm hết)'}
                          </li>
                        );
                      })}
                  </ul>
                </div>

                <div>
                  <h4 className="font-semibold text-sm mb-2 text-foreground">
                    Hướng dẫn thực hiện:
                  </h4>
                  <p className="text-sm text-muted-foreground whitespace-pre-wrap leading-relaxed">
                    {recipe.instructions}
                  </p>
                </div>

                <Button
                  type="button"
                  onClick={handleAddAllToCart}
                  className="w-full gap-2 rounded-xl"
                >
                  <ShoppingCart className="h-4 w-4" />
                  Thêm tất cả nguyên liệu vào giỏ hàng
                </Button>
              </div>
            )}
          </TabsContent>
        </Tabs>
      </DialogContent>
    </Dialog>
  );
}

export default RecipeDialog;
