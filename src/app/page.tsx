import Link from 'next/link';
import { ArrowDownRight, ArrowRight, Check, CircleHelp, LockKeyhole, MessageSquareText, UsersRound } from 'lucide-react';
import { MarketingShell } from '@/components/MarketingShell';
import { marketingMetadata } from '@/lib/marketing-metadata';

export const metadata = marketingMetadata('/', 'OpinionPoll — Make better decisions together', 'Free opinion polls for teams, companies, and organizations. Ask clearly, collect perspectives, and learn from the results.');

export default function HomePage() {
  return <MarketingShell>
    <main id="main-content">
      <section className="mx-auto grid max-w-7xl gap-12 px-4 pb-16 pt-14 sm:px-8 sm:pb-24 sm:pt-20 lg:grid-cols-[.9fr_1.1fr] lg:items-center lg:gap-16">
        <div className="max-w-2xl">
          <h1 className="max-w-[12ch] text-5xl font-semibold leading-[1.04] tracking-[-.052em] text-[var(--ink)] sm:text-6xl lg:text-[4.5rem]">Hear the people behind your next decision.</h1>
          <p className="mt-6 max-w-[58ch] text-lg leading-8 text-[var(--muted)]">Create a clear opinion poll, share it with your team, and see what people are really saying. No subscription gate. No payment details.</p>
          <div className="mt-8 flex flex-wrap items-center gap-3">
            <Link href="/login" className="button-primary px-5">Create a free poll <ArrowRight aria-hidden className="h-4 w-4" /></Link>
            <Link href="/features" className="button-secondary px-5">Explore the product <ArrowDownRight aria-hidden className="h-4 w-4" /></Link>
          </div>
          <ul className="mt-7 flex flex-wrap gap-x-5 gap-y-2 text-sm font-medium text-[var(--muted)]">
            <li className="inline-flex items-center gap-2"><Check aria-hidden className="h-4 w-4 text-[var(--brand-strong)]" /> Free to use</li>
            <li className="inline-flex items-center gap-2"><UsersRound aria-hidden className="h-4 w-4 text-[var(--brand-strong)]" /> Shared workspaces</li>
            <li className="inline-flex items-center gap-2"><LockKeyhole aria-hidden className="h-4 w-4 text-[var(--brand-strong)]" /> Owner-controlled AI</li>
          </ul>
        </div>

        <div aria-label="Illustrative opinion poll results" className="relative mx-auto w-full max-w-[620px]">
          <article className="overflow-hidden rounded-2xl border border-[var(--line)] bg-[var(--surface)] shadow-[0_22px_60px_-42px_rgba(18,50,31,.45)]">
            <header className="flex items-start justify-between gap-4 border-b border-[var(--line)] px-5 py-5 sm:px-7">
              <div><p className="text-sm font-semibold text-[var(--brand-strong)]">Team pulse</p><h2 className="mt-2 text-xl font-semibold tracking-tight text-[var(--ink)] sm:text-2xl">What should we focus on next?</h2><p className="mt-1 text-sm text-[var(--muted)]">A quick check-in for the product team</p></div>
              <span className="mt-0.5 inline-flex min-h-7 shrink-0 items-center rounded-full bg-[var(--brand-soft)] px-3 text-xs font-semibold text-[var(--brand-strong)]">Open</span>
            </header>
            <div className="px-5 py-2 sm:px-7">
              {[['Improve onboarding', 18, '72%'], ['Add integrations', 12, '48%'], ['Refresh reporting', 7, '28%']].map(([label, count, width], index) => <div key={label} className="border-b border-[var(--line)] py-4 last:border-0"><div className="flex items-center justify-between gap-4 text-sm"><span className="font-medium text-[var(--ink)]">{label}</span><span className="tabular-nums text-[var(--muted)]">{count}</span></div><div className="mt-2 h-2 overflow-hidden rounded-full bg-[var(--surface-subtle)]"><div aria-hidden className="h-full rounded-full bg-[var(--brand)]" style={{ width, opacity: 1 - index * .18 }} /></div></div>)}
            </div>
            <footer className="flex items-center justify-between gap-4 border-t border-[var(--line)] bg-[var(--surface-subtle)] px-5 py-4 text-sm sm:px-7"><span className="font-medium text-[var(--muted)]">37 responses</span><span className="inline-flex items-center gap-2 font-semibold text-[var(--brand-strong)]"><Check aria-hidden className="h-4 w-4" /> Ready to review</span></footer>
          </article>
          <p className="mt-3 flex items-center gap-2 px-1 text-xs text-[var(--muted)]"><CircleHelp aria-hidden className="h-4 w-4" /> Illustrative example. No organization data is shown.</p>
        </div>
      </section>

      <section className="border-y border-[var(--line)] bg-[var(--surface)]">
        <div className="mx-auto grid max-w-7xl gap-7 px-4 py-12 sm:px-8 sm:py-16 md:grid-cols-3 md:gap-9">
          <article className="border-t-2 border-[var(--brand)] pt-4"><MessageSquareText aria-hidden className="h-5 w-5 text-[var(--brand-strong)]" /><h2 className="mt-4 text-lg font-semibold">Ask with intention</h2><p className="mt-2 max-w-sm leading-7 text-[var(--muted)]">Write the question, add useful context, and make it easy for people to share a perspective.</p></article>
          <article className="border-t-2 border-[var(--line)] pt-4"><Check aria-hidden className="h-5 w-5 text-[var(--brand-strong)]" /><h2 className="mt-4 text-lg font-semibold">Keep the work together</h2><p className="mt-2 max-w-sm leading-7 text-[var(--muted)]">Manage polls in a shared workspace with access for owners, editors, and analysts.</p></article>
          <article className="border-t-2 border-[var(--line)] pt-4"><UsersRound aria-hidden className="h-5 w-5 text-[var(--brand-strong)]" /><h2 className="mt-4 text-lg font-semibold">Make room for every voice</h2><p className="mt-2 max-w-sm leading-7 text-[var(--muted)]">Choose response privacy settings, review results, and close a poll when the moment is right.</p></article>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-8 sm:py-20"><div className="inverse-panel grid gap-7 rounded-2xl p-6 sm:p-10 lg:grid-cols-[1fr_auto] lg:items-center"><div className="max-w-2xl"><p className="text-sm font-semibold uppercase tracking-[.12em] text-[#9edbb6]">Thoughtful by default</p><h2 className="mt-3 text-3xl font-semibold tracking-tight sm:text-4xl">Your team’s voice deserves care.</h2><p className="inverse-copy mt-4 max-w-[64ch] leading-7">Choose whether a poll is anonymous, end it when the moment is right, and decide whether an authorized owner may request AI analysis of written responses.</p><p className="mt-3 text-sm text-[#d0ddd3]">AI features require an administrator to configure a provider first.</p></div><Link href="/login" className="button-inverse w-fit px-5">Start a poll <ArrowRight aria-hidden className="h-4 w-4" /></Link></div></section>
    </main>
  </MarketingShell>;
}
