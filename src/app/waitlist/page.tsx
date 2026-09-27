import Link from 'next/link';
import { MarketingShell } from '@/components/MarketingShell';
import { marketingMetadata } from '@/lib/marketing-metadata';

export const metadata = { ...marketingMetadata('/waitlist', 'Get started', 'Start using OpinionPoll for free.'), robots: { index: false, follow: true } };

export default function WaitlistPage() { return <MarketingShell><main id="main-content" className="mx-auto max-w-4xl px-4 py-16 sm:px-8 sm:py-24"><div className="max-w-2xl"><h1 className="text-4xl font-semibold tracking-[-.045em] sm:text-6xl">You can start now.</h1><p className="mt-5 max-w-[58ch] text-lg leading-8 text-muted">There’s no waitlist. Create an account, set up a workspace, and build an opinion poll for your organization.</p><Link href="/login" className="button-primary mt-8">Create your account</Link></div></main></MarketingShell>; }
