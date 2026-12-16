import React from 'react';
import App from './App.jsx';
import ErrorBoundary from './ErrorBoundary.jsx';
import { CartProvider } from './CartContext.jsx';
import { AuthProvider } from './AuthContext.jsx';
import { useDemo } from './hooks/useDemo.js';

export default function ModeProviders() {
  const { isDemoMode } = useDemo();
  return (
    <AuthProvider key={isDemoMode ? 'demo' : 'live'}>
      <CartProvider>
        <ErrorBoundary>
          <App />
        </ErrorBoundary>
      </CartProvider>
    </AuthProvider>
  );
}
