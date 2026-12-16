// src/CartContext.jsx
import React, { useState, useEffect } from 'react';
import { getProductPricing } from './lib/catalog.js';
import { useDemo } from './hooks/useDemo.js';

import { CartContext } from './hooks/useCart.js';

export function CartProvider({ children }) {
  const { isDemoMode } = useDemo();
  const getStorage = () => (isDemoMode ? sessionStorage : localStorage);
  const key = isDemoMode ? 'gromind_demo_cart' : 'cart';
  const [cartItems, setCartItems] = useState(() => {
    try {
      const raw = getStorage().getItem(key);
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try {
      (isDemoMode ? sessionStorage : localStorage).setItem(key, JSON.stringify(cartItems));
    } catch {
      // Ignore write errors (e.g., storage full)
    }
  }, [cartItems, isDemoMode, key]);

  const addToCart = (product, quantityToAdd = 1) => {
    const qty = Math.max(1, Number(quantityToAdd) || 1);
    setCartItems((prevItems) => {
      const existingItem = prevItems.find((item) => item._id === product._id);

      if (existingItem) {
        return prevItems.map((item) =>
          item._id === product._id
            ? { ...item, ...product, quantity: item.quantity + qty }
            : item,
        );
      }
      return [...prevItems, { ...product, quantity: qty }];
    });
  };

  const decreaseQuantity = (productId) => {
    setCartItems((prevItems) => {
      const existingItem = prevItems.find((item) => item._id === productId);

      if (existingItem && existingItem.quantity <= 1) {
        return prevItems.filter((item) => item._id !== productId);
      }

      return prevItems.map((item) =>
        item._id === productId
          ? { ...item, quantity: item.quantity - 1 }
          : item,
      );
    });
  };

  const removeFromCart = (productId) => {
    setCartItems((prevItems) =>
      prevItems.filter((item) => item._id !== productId),
    );
  };

  const clearCart = () => {
    setCartItems([]);
  };

  const itemCount = cartItems.reduce((total, item) => total + item.quantity, 0);

  const totalAmount = cartItems.reduce((total, item) => {
    const { finalPrice } = getProductPricing(item);
    return total + finalPrice * item.quantity;
  }, 0);

  const value = {
    cartItems,
    addToCart,
    decreaseQuantity,
    removeFromCart,
    clearCart,
    itemCount,
    totalAmount,
  };

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}
