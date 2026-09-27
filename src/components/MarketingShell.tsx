import Link from 'next/link';
import MarketingNavigation from '@/components/MarketingNavigation';
import { BrandLockup } from '@/components/BrandLockup';

export function MarketingShell({ children }: { children: React.ReactNode }) {
  return <div className="min-h-screen bg-[var(--page)] text-[var(--ink)]">
    <MarketingNavigation />
    {children}
    <footer className="border-t border-[var(--line)] bg-[var(--surface)]"><div className="mx-auto flex max-w-7xl flex-col gap-5 px-4 py-8 sm:flex-row sm:items-center sm:justify-between sm:px-8"><div><BrandLockup markSize={30} className="gap-2" /><p className="mt-2 text-sm text-muted">Free opinion polls for teams and organizations.</p></div><nav aria-label="Footer navigation" className="flex flex-wrap gap-x-5 gap-y-3 text-sm font-medium text-muted"><Link className="hover:text-[var(--ink)]" href="/features">Features</Link><Link className="hover:text-[var(--ink)]" href="/pricing">Pricing</Link><Link className="hover:text-[var(--ink)]" href="/contact">Contact</Link><Link className="hover:text-[var(--ink)]" href="/privacy">Privacy</Link><Link className="hover:text-[var(--ink)]" href="/terms">Terms</Link></nav></div></footer>
  </div>;
}
