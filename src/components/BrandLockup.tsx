import Image from 'next/image';
import Link from 'next/link';
import { cn } from '@/lib/cn';

const markPath = '/brand/opinionpoll-mark.png';

export function BrandMark({ size = 36, className }: { size?: number; className?: string }) {
  return <Image src={markPath} alt="" width={size} height={size} unoptimized className={cn('shrink-0 object-contain', className)} />;
}

export function BrandLockup({
  href = '/',
  label = 'OpinionPoll home',
  markSize = 36,
  className,
}: {
  href?: string;
  label?: string;
  markSize?: number;
  className?: string;
}) {
  return (
    <Link href={href} aria-label={label} className={cn('inline-flex min-h-11 items-center gap-2.5', className)}>
      <BrandMark size={markSize} />
      <span translate="no" className="whitespace-nowrap text-[1.05rem] font-bold tracking-[-.045em] text-[var(--ink)]">OpinionPoll</span>
    </Link>
  );
}
