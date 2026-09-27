import Link from 'next/link';
import { ArrowRight, Check } from 'lucide-react';
import { MarketingShell } from '@/components/MarketingShell';
import { marketingMetadata } from '@/lib/marketing-metadata';

export const metadata = marketingMetadata('/pricing', 'Free to use', 'OpinionPoll is currently free to use for companies and organizations.');

const included = ['Create and share polls', 'Collaborate in workspaces', 'Review and export responses', 'Use optional AI after administrator setup'];

export default function PricingPage() {
  return <MarketingShell><main id="main-content" className="mx-auto max-w-6xl px-4 py-14 sm:px-8 sm:py-20">
    <div className="grid gap-10 lg:grid-cols-[1fr_.8fr] lg:items-start lg:gap-16">
      <header className="max-w-2xl"><h1 className="text-4xl font-semibold leading-[1.06] tracking-[-.045em] text-[var(--ink)] text-pretty sm:text-6xl">Everything is free to use right now.</h1><p className="mt-5 max-w-[60ch] text-lg leading-8 text-muted">OpinionPoll has no paid plans today. Companies and organizations can create polls and work with their teams without choosing a subscription.</p><p className="mt-4 text-sm leading-6 text-muted">AI providers may set their own usage limits and terms. OpinionPoll does not control third-party availability.</p></header>
      <section aria-label="What is included" className="rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-6 sm:p-8"><p className="text-sm font-semibold text-[var(--brand-strong)]">OpinionPoll</p><p className="mt-3 text-5xl font-semibold tracking-[-.05em]">Free</p><p className="mt-2 text-muted">For companies, teams, and organizations</p><ul className="mt-7 divide-y divide-[var(--line)] border-y border-[var(--line)]">{included.map((item) => <li key={item} className="flex items-start gap-3 py-3 text-sm"><Check aria-hidden className="mt-0.5 h-4 w-4 shrink-0 text-[var(--brand-strong)]" />{item}</li>)}</ul><Link href="/login" className="button-primary mt-7 w-full">Create a poll <ArrowRight aria-hidden className="h-4 w-4" /></Link><p className="mt-3 text-center text-xs text-muted">No payment details required.</p></section>
    </div>
  </main></MarketingShell>;
}
