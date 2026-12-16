// src/FloatingRecipeButton.jsx
import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { ChefHat } from 'lucide-react';

function FloatingRecipeButton() {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const toggleVisibility = () => {
      setIsVisible(window.scrollY > 260);
    };

    toggleVisibility();
    window.addEventListener('scroll', toggleVisibility, { passive: true });
    return () => window.removeEventListener('scroll', toggleVisibility);
  }, []);

  const handleOpenDialog = () => {
    window.dispatchEvent(new CustomEvent('openRecipeDialog'));
  };

  return (
    <div
      className={`fixed bottom-6 right-6 z-40 transition-all duration-300 ${
        isVisible
          ? 'translate-y-0 opacity-100'
          : 'translate-y-16 opacity-0 pointer-events-none'
      }`}
    >
      <Button
        type="button"
        onClick={handleOpenDialog}
        size="lg"
        aria-label="Mở Trợ lý gợi ý món ăn Minder"
        className="rounded-full h-12 px-5 bg-[#1F5137] hover:bg-[#143725] text-[#FAF6EE] border border-[#D95D22]/40 shadow-lg hover:shadow-xl transition-all gap-2.5"
      >
        <span className="h-7 w-7 rounded-full bg-[#D95D22] text-white flex items-center justify-center">
          <ChefHat className="h-4 w-4" aria-hidden="true" />
        </span>
        <span className="font-semibold text-sm whitespace-nowrap">
          Trợ lý Minder
        </span>
      </Button>
    </div>
  );
}

export default FloatingRecipeButton;
