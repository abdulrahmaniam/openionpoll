import Link from 'next/link';
import { ArrowRight, Building2, MessagesSquare } from 'lucide-react';
import { MarketingShell } from '@/components/MarketingShell';
import { marketingMetadata } from '@/lib/marketing-metadata';

export const metadata = marketingMetadata('/about', 'About OpinionPoll', 'OpinionPoll helps organizations ask better questions and understand the perspectives behind the answers.');

export default function AboutPage() {
  return <MarketingShell><main id="main-content" className="mx-auto max-w-6xl px-4 py-14 sm:px-8 sm:py-20">
    <header className="max-w-4xl"><h1 className="text-4xl font-semibold leading-[1.06] tracking-[-.045em] text-[var(--ink)] text-pretty sm:text-6xl">Good decisions begin when more people can be heard.</h1><p className="mt-6 max-w-[64ch] text-lg leading-8 text-muted">OpinionPoll is built for companies and organizations that want a clearer way to gather perspectives. The focus is on useful questions, shared ownership, and responses a team can work with.</p></header>
    <section className="mt-14 grid gap-10 border-y border-[var(--line)] py-8 md:grid-cols-2 md:gap-16 md:py-10" aria-label="OpinionPoll principles">
      <article className="flex gap-4"><Building2 aria-hidden className="mt-1 h-5 w-5 shrink-0 text-[var(--brand-strong)]" /><div><h2 className="text-lg font-semibold">Made for organizations</h2><p className="mt-2 max-w-[48ch] leading-7 text-muted">Shared workspaces keep polls and collaborators together, with roles that help teams divide the work.</p></div></article>
      <article className="flex gap-4"><MessagesSquare aria-hidden className="mt-1 h-5 w-5 shrink-0 text-[var(--brand-strong)]" /><div><h2 className="text-lg font-semibold">Made for listening</h2><p className="mt-2 max-w-[48ch] leading-7 text-muted">Give people a direct way to share a choice, a rating, or a written perspective. Decide when a poll should close.</p></div></article>
    </section>
    <section className="mt-12 flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between"><p className="max-w-[60ch] leading-7 text-muted">OpinionPoll is free to use right now. Optional AI tools require an administrator to configure a provider and remain under owner control.</p><Link className="button-primary w-fit shrink-0" href="/login">Create a poll <ArrowRight aria-hidden className="h-4 w-4" /></Link></section>
  </main></MarketingShell>;
}
