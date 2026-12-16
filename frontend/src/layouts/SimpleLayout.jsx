// src/layouts/SimpleLayout.jsx
import React from 'react';
import { Link } from 'react-router-dom';
import DemoModeBanner from '../components/DemoModeBanner.jsx';
import { GroMindLogoMark } from '../components/GroceryArtwork.jsx';
import ThemeToggle from '../ThemeToggle.jsx';

/**
 * SimpleLayout: wraps account, checkout, orders, favorites, and admin pages
 * with shared forest/warm-cream chrome and demo mode banner.
 */
export default function SimpleLayout({ children, hideTopNav = false }) {
  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col">
      <DemoModeBanner />
      {!hideTopNav && (
        <div className="border-b border-border/80 bg-card/90 backdrop-blur-md sticky top-0 z-40">
          <div className="container mx-auto px-4 h-16 flex items-center justify-between">
            <Link
              to="/"
              className="inline-flex items-center gap-2.5 group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-lg pr-2"
            >
              <GroMindLogoMark className="h-8 w-8 transition-transform group-hover:scale-105" />
              <div>
                <span className="text-lg font-bold tracking-tight text-foreground block leading-none">
                  GroMind
                </span>
                <span className="text-[11px] text-muted-foreground">
                  Đi chợ thông minh
                </span>
              </div>
            </Link>
            <div className="flex items-center gap-2">
              <Link
                to="/"
                className="text-sm font-medium text-muted-foreground hover:text-primary px-3 py-1.5 rounded-md transition-colors"
              >
                Cửa hàng
              </Link>
              <ThemeToggle />
            </div>
          </div>
        </div>
      )}
      <div className="flex-1">{children}</div>
    </div>
  );
}
