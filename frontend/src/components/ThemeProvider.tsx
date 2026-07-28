'use client';

import React, { useEffect, useState } from 'react';
import { useAuthStore } from '../store/useAuthStore';

export const ThemeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { theme, setTheme } = useAuthStore();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    // Sync theme on mount
    const root = window.document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    setMounted(true);
  }, [theme]);

  // Prevent flash during hydration
  if (!mounted) {
    return <div className="opacity-0">{children}</div>;
  }

  return <>{children}</>;
};
