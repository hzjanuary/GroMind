// src/CategorySidebar.jsx
import React, { useState, useEffect } from 'react';
import { LayoutGrid, Layers } from 'lucide-react';
import { apiClient } from './lib/api.js';
import { CategoryIcon } from './components/GroceryArtwork.jsx';
import { useDemo } from './hooks/useDemo.js';

function CategorySidebar({
  onSelectCategory,
  selectedCategory,
  categories: providedCategories = null,
}) {
  const { isDemoMode, demoCategories } = useDemo();
  const [fetchedCategories, setFetchedCategories] = useState([]);
  const [loading, setLoading] = useState(!providedCategories);

  useEffect(() => {
    if (Array.isArray(providedCategories)) {
      setLoading(false);
      return;
    }

    if (isDemoMode) {
      setFetchedCategories(demoCategories);
      setLoading(false);
      return;
    }

    let active = true;
    const fetchCategories = async () => {
      try {
        setLoading(true);
        const response = await apiClient.get('/categories');
        if (active) {
          setFetchedCategories(Array.isArray(response.data) ? response.data : []);
        }
      } catch (err) {
        console.error('Lỗi khi tải danh mục:', err);
      } finally {
        if (active) setLoading(false);
      }
    };
    fetchCategories();

    return () => {
      active = false;
    };
  }, [providedCategories, isDemoMode, demoCategories]);

  const categories = Array.isArray(providedCategories)
    ? providedCategories
    : fetchedCategories;

  return (
    <nav
      aria-label="Danh mục sản phẩm"
      className="p-4 rounded-2xl border border-border bg-card shadow-xs"
    >
      <h3 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground mb-3 flex items-center gap-2 px-2">
        <LayoutGrid className="h-4 w-4 text-primary" aria-hidden="true" />
        Danh mục sản phẩm
      </h3>

      <div className="space-y-1">
        <button
          type="button"
          onClick={() => onSelectCategory(null)}
          aria-pressed={selectedCategory === null}
          className={`w-full flex items-center justify-between gap-2 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors cursor-pointer ${
            selectedCategory === null
              ? 'bg-primary text-primary-foreground shadow-xs'
              : 'text-foreground hover:bg-secondary'
          }`}
        >
          <span className="flex items-center gap-2.5 truncate">
            <Layers className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>Tất cả sản phẩm</span>
          </span>
        </button>

        {loading ? (
          <div className="space-y-2 pt-1">
            {[1, 2, 3, 4].map((idx) => (
              <div
                key={idx}
                className="h-10 rounded-xl bg-muted animate-pulse"
              />
            ))}
          </div>
        ) : (
          categories.map((category) => {
            const isSelected = String(selectedCategory) === String(category._id);
            return (
              <button
                key={category._id}
                type="button"
                onClick={() => onSelectCategory(category._id)}
                aria-pressed={isSelected}
                className={`w-full flex items-center justify-between gap-2 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors cursor-pointer ${
                  isSelected
                    ? 'bg-primary text-primary-foreground shadow-xs'
                    : 'text-foreground hover:bg-secondary'
                }`}
              >
                <span className="flex items-center gap-2.5 truncate">
                  <CategoryIcon name={category.name} className="h-4 w-4 shrink-0" />
                  <span className="truncate">{category.name}</span>
                </span>
                {typeof category.productCount === 'number' && (
                  <span
                    className={`text-xs px-2 py-0.5 rounded-full ${
                      isSelected
                        ? 'bg-primary-foreground/20 text-primary-foreground'
                        : 'bg-muted text-muted-foreground'
                    }`}
                  >
                    {category.productCount}
                  </span>
                )}
              </button>
            );
          })
        )}
      </div>
    </nav>
  );
}

export default CategorySidebar;
