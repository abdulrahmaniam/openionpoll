'use client';

import { useState } from 'react';
import { Check, Copy } from 'lucide-react';
import Modal from '@/components/Modal';

interface PublishModalProps {
  open: boolean;
  onClose: () => void;
  formId: string;
}

export default function PublishModal({ open, onClose, formId }: PublishModalProps) {
  const [copied, setCopied] = useState(false);
  const shareUrl = `${window.location.origin}/view/${formId}`;

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
    } catch {
      const input = document.createElement('textarea');
      input.value = shareUrl;
      document.body.appendChild(input);
      input.select();
      document.execCommand('copy');
      input.remove();
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2000);
  };

  return (
    <Modal open={open} onClose={onClose} title="Publish Form">
      <p className="text-sm text-gray-500 dark:text-gray-400 mb-6">
        Your form is ready to collect responses. Share the link below.
      </p>
      <div className="flex items-center gap-2 bg-gray-100 dark:bg-black/30 rounded-lg p-3 mb-6">
        <code className="flex-1 text-sm text-gray-600 dark:text-gray-300 truncate">{shareUrl}</code>
        <button
          onClick={copyLink}
          aria-live="polite"
          className="flex items-center gap-1 text-brand-primary text-sm font-medium hover:underline"
        >
          {copied ? (
            <>
              <Check className="h-4 w-4" /> Copied!
            </>
          ) : (
            <>
              <Copy className="h-4 w-4" /> Copy
            </>
          )}
        </button>
      </div>
      <div className="flex justify-end">
        <button
          onClick={onClose}
          className="rounded-full bg-brand-primary px-6 py-2 text-sm font-semibold text-surface-dark-text hover:opacity-90 transition-opacity animate-press"
        >
          Done
        </button>
      </div>
    </Modal>
  );
}
