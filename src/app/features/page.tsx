import Link from 'next/link';
import { ArrowRight, Check, FileDown, LockKeyhole, UsersRound } from 'lucide-react';
import { MarketingShell } from '@/components/MarketingShell';
import { marketingMetadata } from '@/lib/marketing-metadata';

const capabilities = [
  { icon: Check, title: 'Ask a clear question', description: 'Build a poll with choice, rating, or written-response questions. Review every AI-generated suggestion before it becomes a draft.' },
  { icon: UsersRound, title: 'Work in one shared space', description: 'Keep polls with the right organization and invite colleagues as owners, editors, or analysts.' },
  { icon: LockKeyhole, title: 'Choose how people respond', description: 'Let people respond anonymously or require sign-in. End a poll whenever it is no longer open.' },
  { icon: FileDown, title: 'Review and export responses', description: 'See response patterns and written answers, then download a CSV for the rest of your team.' },
];

export const metadata = marketingMetadata('/features', 'Features', 'OpinionPoll capabilities for organizations: poll creation, shared workspaces, response privacy, results, and owner-controlled AI.');

export default function FeaturesPage() {
  return <MarketingShell><main id="main-content" className="mx-auto max-w-7xl px-4 py-14 sm:px-8 sm:py-20">
    <header className="max-w-3xl"><h1 className="text-4xl font-semibold leading-[1.06] tracking-[-.045em] text-[var(--ink)] text-pretty sm:text-6xl">A better way to ask, share, and understand.</h1><p className="mt-5 max-w-[62ch] text-lg leading-8 text-muted">A focused opinion-poll workspace for companies and organizations that want to hear from teams, customers, and communities.</p></header>
    <section aria-label="OpinionPoll capabilities" className="mt-12 border-y border-[var(--line)]">
      <ul className="divide-y divide-[var(--line)]">
        {capabilities.map(({ icon: Icon, title, description }, index) => <li key={title} className="grid gap-3 py-6 sm:grid-cols-[3.5rem_13rem_1fr] sm:items-start sm:gap-6 sm:py-7"><span aria-hidden className="flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--brand-soft)] text-[var(--brand-strong)]"><Icon className="h-5 w-5" /></span><h2 className="text-lg font-semibold">{title}</h2><div className="flex gap-4"><span aria-hidden className="hidden pt-1 text-xs font-semibold tabular-nums text-muted sm:inline">0{index + 1}</span><p className="max-w-[64ch] leading-7 text-muted">{description}</p></div></li>)}
      </ul>
    </section>
    <section aria-labelledby="ai-availability-title" className="mt-12 grid gap-5 rounded-2xl border border-[var(--line)] bg-[var(--surface-subtle)] p-6 sm:grid-cols-[1fr_auto] sm:items-center sm:p-8">
      <div><h2 id="ai-availability-title" className="text-xl font-semibold">AI stays under your control.</h2><p className="mt-2 max-w-[68ch] leading-7 text-muted">Poll drafting is review-first. Response-text analysis starts disabled and runs only after an authorized owner enables it and requests a review. An administrator must configure a provider before AI is available.</p></div>
      <Link href="/privacy" className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-[var(--brand-strong)] underline underline-offset-4">Read about privacy <ArrowRight aria-hidden className="h-4 w-4" /></Link>
    </section>
    <div className="mt-12 flex flex-col gap-4 border-t border-[var(--line)] pt-8 sm:flex-row sm:items-center sm:justify-between"><p className="text-muted">Free to use for companies and organizations.</p><Link className="button-primary w-fit" href="/login">Create a poll <ArrowRight aria-hidden className="h-4 w-4" /></Link></div>
  </main></MarketingShell>;
}
