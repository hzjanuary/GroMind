// src/DemoContext.jsx
import React, { useState, useCallback, useMemo } from 'react';
import {
  DEMO_MODE_STORAGE_KEY,
  SYNTHETIC_CATEGORIES,
  SYNTHETIC_PRODUCTS,
} from './lib/demoData.js';

import { DemoContext } from './hooks/useDemo.js';

function readInitialDemoFlag() {
  try {
    return sessionStorage.getItem(DEMO_MODE_STORAGE_KEY) === 'true';
  } catch {
    return false;
  }
}

export function DemoProvider({ children }) {
  const [isDemoMode, setIsDemoMode] = useState(readInitialDemoFlag);

  const enableDemoMode = useCallback(() => {
    setIsDemoMode(true);
    try {
      sessionStorage.setItem(DEMO_MODE_STORAGE_KEY, 'true');
    } catch {
      // Ignore storage failures
    }
  }, []);

  const disableDemoMode = useCallback(() => {
    setIsDemoMode(false);
    try {
      sessionStorage.removeItem(DEMO_MODE_STORAGE_KEY);
    } catch {
      // Ignore storage failures
    }
  }, []);

  const value = useMemo(
    () => ({
      isDemoMode,
      enableDemoMode,
      disableDemoMode,
      demoProducts: SYNTHETIC_PRODUCTS,
      demoCategories: SYNTHETIC_CATEGORIES,
    }),
    [isDemoMode, enableDemoMode, disableDemoMode],
  );

  return <DemoContext.Provider value={value}>{children}</DemoContext.Provider>;
}
