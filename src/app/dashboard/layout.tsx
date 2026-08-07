'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import ProtectedRoute from '@/components/ProtectedRoute';
import { LayoutDashboard, Settings, LogOut } from 'lucide-react';
import { cn } from '@/lib/cn';

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { user, signOut } = useAuth();

  const navItems = [
    { name: 'Dashboard', href: '/dashboard', icon: LayoutDashboard },
    { name: 'Settings', href: '/dashboard/settings', icon: Settings },
  ];

  return (
    <ProtectedRoute>
      <div className="flex min-h-screen bg-surface-light-bg dark:bg-surface-dark-bg">

        <aside className="hidden md:flex w-64 flex-col fixed inset-y-0 left-0 z-30 bg-white/70 dark:bg-surface-dark-card/70 backdrop-blur-xl border-r border-gray-200 dark:border-white/10">
          <Link
            href="/"
            className="flex h-16 items-center px-6 border-b border-gray-200 dark:border-white/10 hover:bg-gray-50 dark:hover:bg-white/5 transition-colors"
          >
            <div className="flex items-center gap-2">
              <div className="h-8 w-8 rounded-lg bg-brand-primary flex items-center justify-center text-surface-dark-text font-bold">
                O
              </div>
              <span className="text-lg font-bold text-surface-light-text dark:text-surface-dark-text">OpenionPoll</span>
            </div>
          </Link>

          <nav className="flex-1 space-y-1 px-3 py-4">
            {navItems.map((item) => {
              const isActive = pathname === item.href;
              return (
                <Link
                  key={item.name}
                  href={item.href}
                  className={cn(
                    'flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors',
                    isActive
                      ? 'bg-brand-primary/10 text-brand-primary'
                      : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-white/5 hover:text-surface-light-text dark:hover:text-white'
                  )}
                >
                  <item.icon className="h-5 w-5" />
                  {item.name}
                </Link>
              );
            })}
          </nav>

          <div className="p-3 border-t border-gray-200 dark:border-white/10">
            <div className="flex items-center gap-3 px-3 py-2 mb-2">
              <div className="h-8 w-8 rounded-full bg-gray-200 dark:bg-gray-700 flex items-center justify-center text-xs font-bold text-gray-600 dark:text-gray-300">
                {user?.email?.charAt(0).toUpperCase()}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-surface-light-text dark:text-surface-dark-text truncate">{user?.email}</p>
              </div>
            </div>
            <button
              onClick={signOut}
              className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors"
            >
              <LogOut className="h-5 w-5" /> Sign Out
            </button>
          </div>
        </aside>

        <nav className="md:hidden fixed bottom-0 left-0 right-0 z-30 bg-white/80 dark:bg-surface-dark-card/80 backdrop-blur-xl border-t border-gray-200 dark:border-white/10 pb-safe">
          <div className="flex justify-around items-center h-16 px-2">
            {navItems.map((item) => {
              const isActive = pathname === item.href;
              return (
                <Link
                  key={item.name}
                  href={item.href}
                  className={cn(
                    'flex flex-col items-center justify-center w-full h-full gap-1',
                    isActive ? 'text-brand-primary' : 'text-gray-500 dark:text-gray-400'
                  )}
                >
                  <item.icon className="h-5 w-5" />
                  <span className="text-[10px] font-medium">{item.name}</span>
                </Link>
              );
            })}
          </div>
        </nav>

        <main className="flex-1 md:ml-64 pb-20 md:pb-0">
          {children}
        </main>

      </div>
    </ProtectedRoute>
  );
}
