'use client';

import { useState, useRef, useEffect } from 'react';
import Link from 'next/link';
import { useAuth } from '@/contexts/AuthContext';
import { useTheme } from '@/contexts/ThemeContext';
import { supabase } from '@/lib/supabase';
import { Settings, Sun, Moon, LogIn, LogOut, Home, LayoutDashboard } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { EASE_OUT, DURATION_POPOVER } from '@/lib/motion';

export default function Navbar() {
  const { user, signOut } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [showAuthToast, setShowAuthToast] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsSettingsOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleGoogleLogin = async () => {
    await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: `${window.location.origin}/dashboard`,
      },
    });
  };

  const handleDashboardClick = (e: React.MouseEvent) => {
    if (!user) {
      e.preventDefault();
      setShowAuthToast(true);
      window.setTimeout(() => setShowAuthToast(false), 3000);
    }
  };

  const dropdownTransition = {
    duration: DURATION_POPOVER,
    ease: EASE_OUT,
  };

  return (
    <>
      <motion.nav
        initial={{ y: -40, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.5, ease: EASE_OUT, delay: 0.15 }}
        className="fixed top-6 left-0 right-0 z-40 flex justify-center px-4"
      >
        <div className="flex items-center gap-1 rounded-full bg-[#15251B]/60 dark:bg-[#15251B]/60 backdrop-blur-xl border border-white/10 px-2 py-1.5 shadow-2xl">
          <div className="flex items-center px-3 py-1.5">
            <div className="h-6 w-6 rounded-full bg-gradient-to-br from-[#3FAF78] to-[#2F9364] flex items-center justify-center text-white font-bold text-xs shadow-lg">
              O
            </div>
          </div>

          <div className="h-6 w-px bg-white/10" />

          <div className="flex items-center">
            <Link
              href="/"
              className="flex items-center gap-2 px-4 py-1.5 text-sm font-medium text-white/90 hover:text-white hover:bg-white/5 rounded-full transition-colors select-none"
            >
              <Home className="h-4 w-4" />
              <span className="hidden sm:inline">Home</span>
            </Link>

            <Link
              href="/dashboard"
              onClick={handleDashboardClick}
              className="flex items-center gap-2 px-4 py-1.5 text-sm font-medium text-white/70 hover:text-white hover:bg-white/5 rounded-full transition-colors select-none"
            >
              <LayoutDashboard className="h-4 w-4" />
              <span className="hidden sm:inline">Dashboard</span>
            </Link>
          </div>

          <div className="relative">
            <button
              onClick={() => setIsSettingsOpen(!isSettingsOpen)}
              aria-haspopup="menu"
              aria-expanded={isSettingsOpen}
              aria-label="Settings"
              className="p-2 text-white/70 hover:text-white hover:bg-white/10 rounded-full transition-colors"
            >
              <Settings className="h-5 w-5" />
            </button>

            <AnimatePresence>
              {isSettingsOpen && (
                <motion.div
                  ref={dropdownRef}
                  role="menu"
                  initial={{ opacity: 0, scale: 0.95, y: -8 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95, y: -8 }}
                  transition={dropdownTransition}
                  style={{ transformOrigin: 'top right' }}
                  className="absolute right-0 mt-2 w-56 overflow-hidden rounded-2xl border border-white/10 bg-[#15251B]/95 backdrop-blur-xl shadow-2xl"
                >
                  <div className="p-2">
                    <button
                      onClick={toggleTheme}
                      suppressHydrationWarning
                      className="flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-sm text-white/90 hover:bg-white/5 transition-colors"
                    >
                      <span className="flex items-center gap-2.5">
                        {theme === 'light' ? <Moon className="h-4 w-4" /> : <Sun className="h-4 w-4" />}
                        {theme === 'light' ? 'Dark Mode' : 'Light Mode'}
                      </span>
                    </button>

                    {user ? (
                      <button
                        onClick={signOut}
                        className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm text-red-400 hover:bg-red-500/10 transition-colors"
                      >
                        <LogOut className="h-4 w-4" /> Sign Out
                      </button>
                    ) : (
                      <button
                        onClick={handleGoogleLogin}
                        className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm text-[#52C18D] hover:bg-[#52C18D]/10 transition-colors"
                      >
                        <LogIn className="h-4 w-4" /> Sign In with Google
                      </button>
                    )}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </motion.nav>

      <AnimatePresence>
        {showAuthToast && (
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 40 }}
            transition={{ duration: 0.25, ease: EASE_OUT }}
            role="status"
            className="fixed bottom-8 left-1/2 z-50 -translate-x-1/2"
          >
            <div className="flex items-center gap-3 rounded-full bg-[#15251B]/90 backdrop-blur-xl border border-white/10 px-6 py-3 shadow-2xl">
              <div className="h-2 w-2 rounded-full bg-[#3FAF78] animate-pulse motion-reduce:animate-none" />
              <p className="text-sm font-medium text-white">
                Please sign in to access your dashboard
              </p>
              <button
                onClick={handleGoogleLogin}
                className="ml-2 text-sm font-semibold text-[#52C18D] hover:text-[#3FAF78]"
              >
                Sign In
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
