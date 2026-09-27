'use client';

import { useState } from 'react';
import Link from 'next/link';
import { ArrowUpRight, Menu, X } from 'lucide-react';
import { BrandLockup } from '@/components/BrandLockup';
import ThemeToggle from '@/components/ThemeToggle';

const links = [
  { label: 'Features', href: '/features' },
  { label: 'About', href: '/about' },
  { label: 'Contact', href: '/contact' },
];

export default function MarketingNavigation() {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-[var(--line)] bg-[var(--page)]">
      <nav aria-label="Main navigation" className="mx-auto flex min-h-[68px] max-w-7xl items-center justify-between gap-4 px-4 sm:px-8">
        <BrandLockup markSize={38} />

        <div className="hidden items-center gap-7 text-sm font-medium text-[var(--muted)] md:flex">
          {links.map(({ label, href }) => <Link key={href} className="transition-colors hover:text-[var(--ink)]" href={href}>{label}</Link>)}
        </div>

        <div className="flex shrink-0 items-center gap-2">
          <ThemeToggle className="hidden sm:inline-grid" />
          <Link href="/login" className="hidden min-h-11 items-center px-3 text-sm font-semibold text-[var(--ink)] transition-colors hover:text-[var(--brand-strong)] sm:inline-flex">Sign in</Link>
          <Link href="/login" className="button-primary px-3.5 text-sm sm:px-4">Create a poll <ArrowUpRight aria-hidden className="h-4 w-4" /></Link>
          <button type="button" aria-expanded={menuOpen} aria-controls="mobile-navigation" aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'} onClick={() => setMenuOpen((open) => !open)} className="theme-toggle md:hidden">
            {menuOpen ? <X aria-hidden className="h-5 w-5" /> : <Menu aria-hidden className="h-5 w-5" />}
          </button>
        </div>
      </nav>

      {menuOpen && <div id="mobile-navigation" className="border-t border-[var(--line)] bg-[var(--surface)] px-4 py-3 md:hidden">
        <nav aria-label="Mobile navigation" className="mx-auto flex max-w-7xl flex-col">
          {links.map(({ label, href }) => <Link key={href} href={href} onClick={() => setMenuOpen(false)} className="flex min-h-11 items-center border-b border-[var(--line)] px-2 text-sm font-medium text-[var(--ink)] last:border-0">{label}</Link>)}
          <Link href="/login" onClick={() => setMenuOpen(false)} className="flex min-h-11 items-center px-2 text-sm font-medium text-[var(--ink)]">Sign in</Link>
          <ThemeToggle className="mt-2 w-11" />
        </nav>
      </div>}
    </header>
  );
}
