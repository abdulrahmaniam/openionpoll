'use client';

import { useState } from 'react';
import type { ResponseMode } from '@/types/form';
import Modal from '@/components/Modal';
import { Mail } from 'lucide-react';

export interface FormSettings {
  response_mode: ResponseMode;
  limit_one_response: boolean;
}

interface SettingsModalProps {
  open: boolean;
  onClose: () => void;
  settings: FormSettings;
  onSave?: (settings: FormSettings) => void;
  readOnly?: boolean;
}

interface SettingsFormProps {
  settings: FormSettings;
  onCancel: () => void;
  onSave: (settings: FormSettings) => void;
}

function SettingsForm({ settings, onCancel, onSave }: SettingsFormProps) {
  const [draft, setDraft] = useState<FormSettings>(settings);

  return (
    <>
      <div className="mb-6">
        <label className="text-sm font-medium text-surface-light-text dark:text-surface-dark-text mb-3 block">
          Response Collection
        </label>
        <div className="space-y-2">
          <label className="flex items-center gap-3 p-3 rounded-lg bg-gray-50 dark:bg-black/20 cursor-pointer hover:bg-gray-100 dark:hover:bg-white/5 transition-colors">
            <input
              type="radio"
              name="responseMode"
              value="anonymous"
              checked={draft.response_mode === 'anonymous'}
              onChange={(e) => setDraft({ ...draft, response_mode: e.target.value as ResponseMode })}
              className="h-4 w-4 text-brand-primary border-gray-300 focus:ring-brand-primary"
            />
            <div className="flex-1">
              <p className="text-sm font-medium text-surface-light-text dark:text-surface-dark-text">Don&apos;t collect emails</p>
              <p className="text-xs text-gray-500">Respondents can submit anonymously</p>
            </div>
          </label>

          <label className="flex items-center gap-3 p-3 rounded-lg bg-gray-50 dark:bg-black/20 cursor-pointer hover:bg-gray-100 dark:hover:bg-white/5 transition-colors">
            <input
              type="radio"
              name="responseMode"
              value="collect_email"
              checked={draft.response_mode === 'collect_email'}
              onChange={(e) => setDraft({ ...draft, response_mode: e.target.value as ResponseMode })}
              className="h-4 w-4 text-brand-primary border-gray-300 focus:ring-brand-primary"
            />
            <div className="flex-1">
              <p className="text-sm font-medium text-surface-light-text dark:text-surface-dark-text">Collect email addresses</p>
              <p className="text-xs text-gray-500">Require sign-in to submit</p>
            </div>
          </label>

          <label className="flex items-center gap-3 p-3 rounded-lg bg-gray-50 dark:bg-black/20 cursor-pointer hover:bg-gray-100 dark:hover:bg-white/5 transition-colors opacity-50">
            <input
              type="radio"
              name="responseMode"
              value="verified_email"
              disabled
              className="h-4 w-4 text-brand-primary border-gray-300"
            />
            <div className="flex-1">
              <p className="text-sm font-medium text-surface-light-text dark:text-surface-dark-text">Collect verified emails</p>
              <p className="text-xs text-gray-500">Coming Soon ✨</p>
            </div>
          </label>
        </div>
      </div>

      <div className="mb-6">
        <div className="flex items-center justify-between p-3 rounded-lg bg-gray-50 dark:bg-black/20">
          <div>
            <p className="text-sm font-medium text-surface-light-text dark:text-surface-dark-text">Limit to one response</p>
            <p className="text-xs text-gray-500">Prevent duplicate submissions</p>
          </div>
          <label className="relative inline-flex items-center cursor-pointer">
            <input
              type="checkbox"
              checked={draft.limit_one_response || false}
              onChange={(e) => setDraft({ ...draft, limit_one_response: e.target.checked })}
              className="sr-only peer"
            />
            <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer dark:bg-gray-700 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-brand-primary"></div>
          </label>
        </div>
      </div>

      <div className="flex justify-end gap-3">
        <button
          onClick={onCancel}
          className="px-4 py-2 text-sm text-gray-600 dark:text-gray-400 hover:text-surface-light-text dark:hover:text-white"
        >
          Cancel
        </button>
        <button
          onClick={() => onSave(draft)}
          className="rounded-full bg-brand-primary px-6 py-2 text-sm font-semibold text-surface-dark-text hover:opacity-90 transition-opacity animate-press"
        >
          Save Settings
        </button>
      </div>
    </>
  );
}

export default function SettingsModal({
  open,
  onClose,
  settings,
  onSave,
  readOnly = false,
}: SettingsModalProps) {
  if (readOnly) {
    return (
      <Modal open={open} onClose={onClose} title="Form Settings">
        <div className="space-y-4">
          <div className="flex items-center justify-between p-3 rounded-lg bg-gray-50 dark:bg-black/20">
            <div className="flex items-center gap-3">
              <Mail className="h-5 w-5 text-gray-500" />
              <div>
                <p className="text-sm font-medium text-surface-light-text dark:text-surface-dark-text">Response Mode</p>
                <p className="text-xs text-gray-500">
                  {settings.response_mode === 'anonymous' ? 'Anonymous' : 'Collect Emails'}
                </p>
              </div>
            </div>
          </div>
          <div className="flex justify-end mt-6">
            <button
              onClick={onClose}
              className="rounded-full bg-brand-primary px-6 py-2 text-sm font-semibold text-surface-dark-text hover:opacity-90 transition-opacity animate-press"
            >
              Close
            </button>
          </div>
        </div>
      </Modal>
    );
  }

  return (
    <Modal open={open} onClose={onClose} title="Form Settings">
      <SettingsForm
        key={`${open}-${settings.response_mode}-${settings.limit_one_response}`}
        settings={settings}
        onCancel={onClose}
        onSave={(next) => {
          onSave?.(next);
          onClose();
        }}
      />
    </Modal>
  );
}
