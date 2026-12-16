// src/DemoContext.jsx
import React, { useState, useCallback, useMemo } from 'react';
import {
  DEMO_MODE_STORAGE_KEY,
  SYNTHETIC_CATEGORIES,
  SYNTHETIC_PRODUCTS,
} from './lib/demoData.js';
import {
  IS_PUBLIC_DEMO,
  resolveInitialDemoMode,
  resolveNextDemoMode,
} from './lib/demoConfig.js';

import { DemoContext } from './hooks/useDemo.js';

function readInitialDemoFlag() {
  return resolveInitialDemoMode({
    publicDemo: IS_PUBLIC_DEMO,
    readStoredFlag: () => sessionStorage.getItem(DEMO_MODE_STORAGE_KEY),
  });
}

export function DemoProvider({ children }) {
  const [localDemoMode, setLocalDemoMode] = useState(readInitialDemoFlag);
  const isDemoMode = IS_PUBLIC_DEMO || localDemoMode;

  const enableDemoMode = useCallback(() => {
    if (IS_PUBLIC_DEMO) return;
    setLocalDemoMode(resolveNextDemoMode(true, false));
    try {
      sessionStorage.setItem(DEMO_MODE_STORAGE_KEY, 'true');
    } catch {
      // Ignore storage failures
    }
  }, []);

  const disableDemoMode = useCallback(() => {
    if (IS_PUBLIC_DEMO) return;
    setLocalDemoMode(resolveNextDemoMode(false, false));
    try {
      sessionStorage.removeItem(DEMO_MODE_STORAGE_KEY);
    } catch {
      // Ignore storage failures
    }
  }, []);

  const value = useMemo(
    () => ({
      isDemoMode,
      isPublicDemo: IS_PUBLIC_DEMO,
      canExitDemo: !IS_PUBLIC_DEMO,
      enableDemoMode,
      disableDemoMode,
      demoProducts: SYNTHETIC_PRODUCTS,
      demoCategories: SYNTHETIC_CATEGORIES,
    }),
    [isDemoMode, enableDemoMode, disableDemoMode],
  );

  return <DemoContext.Provider value={value}>{children}</DemoContext.Provider>;
}
