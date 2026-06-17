'use client';

import { useState, useRef, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { useTheme } from '@/contexts/ThemeContext';
import { supabase } from '@/lib/supabase';
import { Settings, Sun, Moon, LogIn, LogOut, Home, LayoutDashboard, ClipboardList } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export default function Navbar() {
  const { user, signOut } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const router = useRouter();
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [showAuthToast, setShowAuthToast] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsSettingsOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleGoogleLogin = async () => {
    await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: `${window.location.origin}/`,
      },
    });
  };

  const handleDashboardClick = (e: React.MouseEvent) => {
    if (!user) {
      e.preventDefault();
      setShowAuthToast(true);
      setTimeout(() => setShowAuthToast(false), 3000);
      return;
    }
  };

  return (
    <>
      {/* Premium Navbar */}
      <motion.nav
        initial={{ y: -50, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1], delay: 0.8 }}
        className="fixed top-6 left-0 right-0 z-40 flex justify-center px-4"
      >
        <div className="flex items-center gap-1 rounded-full bg-slate-900/60 dark:bg-slate-900/60 backdrop-blur-xl border border-white/10 px-2 py-1.5 shadow-2xl">
          
          {/* Left: Brand Logo */}
          <div className="flex items-center px-3 py-1.5">
            <div className="h-6 w-6 rounded-full bg-gradient-to-br from-cyan-400 to-cyan-600 flex items-center justify-center text-white font-bold text-xs shadow-lg">
              O
            </div>
          </div>

          {/* Divider */}
          <div className="h-6 w-px bg-white/10" />

          {/* Center: Navigation Links */}
          <div className="flex items-center">
            <Link 
              href="/"
              className="flex items-center gap-2 px-4 py-1.5 text-sm font-medium text-white/90 hover:text-white hover:bg-white/5 rounded-full transition-all select-none"
            >
              <Home className="h-4 w-4" />
              <span className="hidden sm:inline">Home</span>
            </Link>
            
            <Link 
              href="/dashboard"
              onClick={handleDashboardClick}
              className="flex items-center gap-2 px-4 py-1.5 text-sm font-medium text-white/70 hover:text-white hover:bg-white/5 rounded-full transition-all select-none"
            >
              <LayoutDashboard className="h-4 w-4" />
              <span className="hidden sm:inline">Dashboard</span>
            </Link>
          </div>

          {/* Right: Settings Icon */}
          <div className="relative">
            <button
              onClick={() => setIsSettingsOpen(!isSettingsOpen)}
              className="p-2 text-white/70 hover:text-white hover:bg-white/10 rounded-full transition-all"
            >
              <Settings className="h-5 w-5" />
            </button>

            {/* Settings Dropdown */}
            <AnimatePresence>
              {isSettingsOpen && (
                <motion.div
                  ref={dropdownRef}
                  initial={{ opacity: 0, scale: 0.95, y: -10 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95, y: -10 }}
                  transition={{ duration: 0.2 }}
                  className="absolute right-0 mt-2 w-56 overflow-hidden rounded-2xl border border-white/10 bg-slate-900/95 backdrop-blur-xl shadow-2xl"
                >
                  <div className="p-2">
                    {/* Theme Toggle */}
                    <button
                      onClick={toggleTheme}
                      className="flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-sm text-white/90 hover:bg-white/5 transition-colors"
                    >
                      <span className="flex items-center gap-2.5">
                        {theme === 'light' ? <Moon className="h-4 w-4" /> : <Sun className="h-4 w-4" />}
                        {theme === 'light' ? 'Dark Mode' : 'Light Mode'}
                      </span>
                    </button>

                    {/* Dynamic Auth Control */}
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
                        className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm text-cyan-400 hover:bg-cyan-500/10 transition-colors"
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

      {/* Auth Toast Notification */}
      <AnimatePresence>
        {showAuthToast && (
          <motion.div
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 50 }}
            className="fixed bottom-8 left-1/2 z-50 -translate-x-1/2"
          >
            <div className="flex items-center gap-3 rounded-full bg-slate-900/90 backdrop-blur-xl border border-white/10 px-6 py-3 shadow-2xl">
              <div className="h-2 w-2 rounded-full bg-cyan-400 animate-pulse" />
              <p className="text-sm font-medium text-white">
                Please sign in to access your dashboard
              </p>
              <button
                onClick={handleGoogleLogin}
                className="ml-2 text-sm font-semibold text-cyan-400 hover:text-cyan-300"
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