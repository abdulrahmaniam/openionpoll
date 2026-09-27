import { MarketingShell } from '@/components/MarketingShell';
import { ContactForm } from '@/components/ContactForm';
import { marketingMetadata } from '@/lib/marketing-metadata';

export const metadata = marketingMetadata('/contact', 'Contact OpinionPoll', 'Contact the OpinionPoll team with a question or product suggestion.');

export default function ContactPage() { return <MarketingShell><main id="main-content" className="mx-auto max-w-5xl px-4 py-14 sm:px-8 sm:py-20"><div className="grid gap-10 md:grid-cols-[.8fr_1.2fr] md:gap-16"><header className="max-w-md"><h1 className="text-4xl font-semibold tracking-[-.045em] text-[var(--ink)] sm:text-5xl">We’re listening.</h1><p className="mt-4 leading-7 text-muted">Send a question or suggestion to the OpinionPoll team. Please don’t include passwords or sensitive respondent information.</p></header><section aria-label="Send a message" className="surface rounded-2xl p-5 sm:p-8"><ContactForm/></section></div></main></MarketingShell>; }
