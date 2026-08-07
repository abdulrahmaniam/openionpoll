'use client';

import Modal from '@/components/Modal';
import { Sparkles } from 'lucide-react';

interface AiModalProps {
  open: boolean;
  onClose: () => void;
}

export default function AiModal({ open, onClose }: AiModalProps) {
  return (
    <Modal open={open} onClose={onClose} title="AI Form Generation" maxWidth="sm">
      <div className="text-center">
        <div className="h-16 w-16 rounded-full bg-brand-primary/10 flex items-center justify-center mx-auto mb-4">
          <Sparkles className="h-8 w-8 text-brand-primary" />
        </div>
        <p className="text-sm text-gray-500 dark:text-gray-400 mb-6">
          Our AI assistant is currently being trained to help you build forms automatically. Coming Soon! ✨
        </p>
        <button
          onClick={onClose}
          className="w-full rounded-full bg-brand-primary px-6 py-2 text-sm font-semibold text-surface-dark-text hover:opacity-90 transition-opacity animate-press"
        >
          Got it
        </button>
      </div>
    </Modal>
  );
}
