'use client';

import { Moon, Sun } from 'lucide-react';
import { useTheme } from '@/contexts/ThemeContext';

export default function ThemeToggle({ className = '' }: { className?: string }) {
  const { theme, toggleTheme } = useTheme();
  const label = theme === 'light' ? 'Switch to dark theme' : 'Switch to light theme';

  return (
    <button type="button" onClick={toggleTheme} aria-label={label} title={label} className={`theme-toggle ${className}`}>
      {theme === 'light' ? <Moon aria-hidden className="h-[18px] w-[18px]" /> : <Sun aria-hidden className="h-[18px] w-[18px]" />}
    </button>
  );
}
