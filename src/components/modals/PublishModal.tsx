'use client';

import { useState } from 'react';
import { Check, Clipboard, ExternalLink } from 'lucide-react';
import Link from 'next/link';
import Modal from '@/components/Modal';

interface PublishModalProps {
  open: boolean;
  onClose: () => void;
  formId: string;
}

export default function PublishModal({ open, onClose, formId }: PublishModalProps) {
  const shareUrl = `${process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, '') || 'https://opinionpoll.pk'}/view/${formId}`;
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const copy = async () => {
    setError(null);
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setError('Copy was blocked. Select the link and copy it manually.');
    }
  };

  return (
    <Modal open={open} onClose={onClose} title="Your poll is open">
      <p className="mb-5 text-sm leading-6 text-muted">Anyone with this link can respond while the poll remains open.</p>
      <label htmlFor="poll-share-link" className="field-label">Participant link</label>
      <div className="flex gap-2">
        <input id="poll-share-link" readOnly value={shareUrl} className="field min-w-0" />
        <button type="button" onClick={() => void copy()} disabled={!shareUrl} className="button-primary shrink-0 px-3" aria-label={copied ? 'Invitation link copied' : 'Copy participant link'}>{copied ? <Check aria-hidden className="h-4 w-4" /> : <Clipboard aria-hidden className="h-4 w-4" />}<span className="hidden sm:inline">{copied ? 'Copied' : 'Copy'}</span></button>
      </div>
      {error && <p role="alert" className="mt-2 text-xs text-[var(--danger)]">{error}</p>}
      <div className="mt-6 flex flex-col-reverse gap-2 border-t border-[var(--line)] pt-4 sm:flex-row sm:justify-between">
        <Link href={`/view/${formId}`} target="_blank" className="button-secondary"><ExternalLink aria-hidden className="h-4 w-4" /> Preview poll</Link>
        <button type="button" onClick={onClose} className="button-primary">Done</button>
      </div>
    </Modal>
  );
}
