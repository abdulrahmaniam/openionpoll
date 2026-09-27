'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ChevronDown, CircleHelp, ClipboardList, LogOut, Settings, Sparkles, UserRound } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { WorkspaceProvider, useWorkspace } from '@/contexts/WorkspaceContext';
import ProtectedRoute from '@/components/ProtectedRoute';
import { cn } from '@/lib/cn';
import { BrandLockup, BrandMark } from '@/components/BrandLockup';
import ThemeToggle from '@/components/ThemeToggle';

const navigation = [
  { label: 'Polls', href: '/dashboard', icon: ClipboardList },
  { label: 'Workspace settings', href: '/dashboard/settings', icon: Settings },
];

function WorkspacePicker() {
  const { workspaces, workspace, isLoading, setWorkspaceId } = useWorkspace();

  if (isLoading) return <div className="h-11 animate-pulse rounded-lg bg-[var(--surface-subtle)]" aria-label="Loading workspaces" />;
  if (workspaces.length < 2) {
    return (
      <div className="rounded-lg border border-[var(--line)] bg-[var(--surface)] px-3 py-2.5">
        <p className="truncate text-sm font-semibold">{workspace?.name ?? 'Workspace unavailable'}</p>
        <p className="mt-0.5 text-xs capitalize text-muted">{workspace?.role ?? 'Setup needed'}</p>
      </div>
    );
  }

  return (
    <label className="block">
      <span className="sr-only">Current workspace</span>
      <span className="relative block">
        <select
          className="field appearance-none pr-9 text-sm font-semibold"
          value={workspace?.id ?? ''}
          onChange={(event) => setWorkspaceId(event.target.value)}
        >
          {workspaces.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}
        </select>
        <ChevronDown aria-hidden className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
      </span>
    </label>
  );
}

function DashboardShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { user, signOut } = useAuth();
  const { error, isLoading } = useWorkspace();

  return (
    <div className="min-h-screen bg-[var(--page)] text-[var(--ink)]">
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-[264px] flex-col border-r border-[var(--line)] bg-[var(--surface)] px-4 py-5 md:flex">
        <BrandLockup href="/dashboard" label="OpinionPoll workspace" markSize={42} className="mb-7 px-1" />

        <div className="mb-7">
          <p className="mb-2 px-1 text-xs font-semibold uppercase tracking-[.08em] text-muted">Workspace</p>
          <WorkspacePicker />
        </div>

        <nav aria-label="Workspace navigation" className="space-y-1">
          {navigation.map((item) => {
            const active = item.href === '/dashboard' ? pathname === item.href || pathname.startsWith('/dashboard/editor') || pathname.startsWith('/dashboard/responses') : pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? 'page' : undefined}
                className={cn(
                  'flex min-h-11 items-center gap-3 rounded-lg px-3 text-sm font-medium transition-colors',
                  active ? 'bg-[var(--brand-soft)] text-[var(--brand-strong)]' : 'text-muted hover:bg-[var(--surface-subtle)] hover:text-[var(--ink)]'
                )}
              >
                <item.icon aria-hidden className="h-[18px] w-[18px]" strokeWidth={1.8} />
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="mt-auto space-y-4">
          <div className="rounded-xl bg-[var(--surface-subtle)] p-3">
            <div className="mb-2 flex items-center gap-2 text-sm font-semibold">
              <Sparkles aria-hidden className="h-4 w-4 text-[var(--brand)]" /> AI controls
            </div>
            <p className="text-xs leading-5 text-muted">Poll owners choose whether response text can be analyzed.</p>
          </div>
          <Link href="/" className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm text-muted hover:bg-[var(--surface-subtle)] hover:text-[var(--ink)]">
            <CircleHelp aria-hidden className="h-4 w-4" /> Product site
          </Link>
          <ThemeToggle className="ml-1" />
          <div className="border-t border-[var(--line)] pt-3">
            <div className="mb-2 flex min-w-0 items-center gap-3 px-2 py-2">
              <span aria-hidden className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-[var(--brand-soft)] text-sm font-bold text-[var(--brand-strong)]">
                {user?.email?.charAt(0).toUpperCase() ?? 'U'}
              </span>
              <span className="min-w-0 flex-1 truncate text-xs text-muted">{user?.email}</span>
            </div>
            <button onClick={() => void signOut()} className="flex min-h-11 w-full items-center gap-3 rounded-lg px-3 text-sm font-medium text-muted hover:bg-[var(--surface-subtle)] hover:text-[var(--danger)]">
              <LogOut aria-hidden className="h-4 w-4" /> Sign out
            </button>
          </div>
        </div>
      </aside>

      <div className="min-h-screen md:ml-[264px]">
        <header className="sticky top-0 z-20 flex min-h-14 items-center justify-between border-b border-[var(--line)] bg-[var(--page)]/95 px-4 backdrop-blur-sm md:hidden">
          <Link href="/dashboard" aria-label="OpinionPoll workspace" className="grid h-11 w-11 shrink-0 place-items-center"><BrandMark size={38} /></Link>
          <div className="flex min-w-0 items-center gap-2"><div className="max-w-[12rem]"><WorkspacePicker /></div><ThemeToggle /><details className="group relative"><summary aria-label="Account menu" className="grid h-11 w-11 cursor-pointer list-none place-items-center rounded-lg text-muted hover:bg-[var(--surface-subtle)] hover:text-[var(--ink)] [&::-webkit-details-marker]:hidden"><UserRound aria-hidden className="h-5 w-5" /></summary><div className="absolute right-0 top-12 z-40 w-56 rounded-xl border border-[var(--line)] bg-[var(--surface)] p-2 shadow-xl"><p className="truncate px-3 py-2 text-xs text-muted">{user?.email}</p><Link href="/profile" className="flex min-h-11 items-center rounded-lg px-3 text-sm font-medium hover:bg-[var(--surface-subtle)]">Account settings</Link><button type="button" onClick={() => void signOut()} className="flex min-h-11 w-full items-center gap-2 rounded-lg px-3 text-left text-sm font-medium text-muted hover:bg-[var(--surface-subtle)] hover:text-[var(--danger)]"><LogOut aria-hidden className="h-4 w-4" />Sign out</button></div></details></div>
        </header>
        <main id="main-content" className="mx-auto min-h-[calc(100vh-56px)] max-w-[1400px] px-4 py-7 pb-24 sm:px-6 lg:px-10 lg:py-9">
          {!isLoading && error && (
            <div role="alert" className="mb-6 rounded-lg border border-amber-500/40 bg-amber-500/10 px-4 py-3 text-sm text-[var(--ink)]">{error}</div>
          )}
          {children}
        </main>
      </div>

      <nav aria-label="Mobile navigation" className="fixed inset-x-0 bottom-0 z-30 grid grid-cols-2 border-t border-[var(--line)] bg-[var(--surface)] pb-[env(safe-area-inset-bottom)] md:hidden">
        {navigation.map((item) => {
          const active = item.href === '/dashboard' ? pathname === item.href || pathname.startsWith('/dashboard/editor') || pathname.startsWith('/dashboard/responses') : pathname.startsWith(item.href);
          return <Link key={item.href} href={item.href} aria-current={active ? 'page' : undefined} className={cn('flex min-h-14 flex-col items-center justify-center gap-1 text-xs font-medium', active ? 'text-[var(--brand-strong)]' : 'text-muted')}><item.icon aria-hidden className="h-[18px] w-[18px]" />{item.label === 'Workspace settings' ? 'Settings' : item.label}</Link>;
        })}
      </nav>
    </div>
  );
}

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <ProtectedRoute>
      <WorkspaceProvider><DashboardShell>{children}</DashboardShell></WorkspaceProvider>
    </ProtectedRoute>
  );
}
