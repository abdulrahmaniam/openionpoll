'use client';

import { useState } from 'react';
import { Brain, LockKeyhole, Save } from 'lucide-react';
import Modal from '@/components/Modal';
import type { ResponseMode } from '@/types/form';

export interface FormSettings {
  response_mode: ResponseMode;
  limit_one_response: boolean;
  ai_analysis_enabled: boolean;
}

interface SettingsModalProps {
  open: boolean;
  onClose: () => void;
  settings: FormSettings;
  onSave?: (settings: FormSettings) => void;
  readOnly?: boolean;
  canManageAi?: boolean;
}

export default function SettingsModal({ open, onClose, settings, onSave, readOnly = false, canManageAi = true }: SettingsModalProps) {
  const [draft, setDraft] = useState<FormSettings>(settings);
  const set = <K extends keyof FormSettings>(key: K, value: FormSettings[K]) => setDraft((current) => ({ ...current, [key]: value }));

  const close = () => {
    setDraft(settings);
    onClose();
  };

  return (
    <Modal open={open} onClose={close} title="Poll settings">
      <div className="space-y-6">
        <fieldset>
          <legend className="mb-3 text-sm font-semibold">Response collection</legend>
          <div className="space-y-2">
            <label className="flex cursor-pointer gap-3 rounded-lg border border-[var(--line)] p-3.5 hover:bg-[var(--surface-subtle)]">
              <input type="radio" name="poll-response-mode" value="anonymous" checked={draft.response_mode === 'anonymous'} disabled={readOnly} onChange={() => set('response_mode', 'anonymous')} className="mt-1 h-4 w-4 accent-[var(--brand)]" />
              <span><span className="block text-sm font-medium">Anonymous responses</span><span className="mt-1 block text-xs leading-5 text-muted">Do not attach an email address to a response.</span></span>
            </label>
            <label className="flex cursor-pointer gap-3 rounded-lg border border-[var(--line)] p-3.5 hover:bg-[var(--surface-subtle)]">
              <input type="radio" name="poll-response-mode" value="collect_email" checked={draft.response_mode === 'collect_email'} disabled={readOnly} onChange={() => set('response_mode', 'collect_email')} className="mt-1 h-4 w-4 accent-[var(--brand)]" />
              <span><span className="block text-sm font-medium">Collect email addresses</span><span className="mt-1 block text-xs leading-5 text-muted">Participants sign in with Google; their account email is attached to their response.</span></span>
            </label>
          </div>
        </fieldset>

        <label className="flex cursor-pointer items-start gap-3 rounded-lg border border-[var(--line)] p-3.5">
          <input type="checkbox" checked={draft.limit_one_response} disabled={readOnly} onChange={(event) => set('limit_one_response', event.target.checked)} className="mt-1 h-4 w-4 accent-[var(--brand)]" />
          <span><span className="block text-sm font-medium">One response per signed-in account</span><span className="mt-1 block text-xs leading-5 text-muted">Participants must sign in. When anonymous mode is selected, their email is not saved; the account is used only to enforce the limit.</span></span>
        </label>

        <section className="rounded-lg border border-[var(--line)] p-3.5">
          <div className="mb-3 flex items-start gap-3"><Brain aria-hidden className="mt-0.5 h-5 w-5 text-[var(--brand)]" /><div><h3 className="text-sm font-semibold">AI response analysis</h3><p className="mt-1 text-xs leading-5 text-muted">Off by default. Analysis only runs when the poll creator or a workspace owner/admin requests it.</p></div></div>
          <label className="flex cursor-pointer items-start gap-3 rounded-md bg-[var(--surface-subtle)] p-3">
            <input type="checkbox" checked={draft.ai_analysis_enabled} disabled={readOnly || !canManageAi} onChange={(event) => set('ai_analysis_enabled', event.target.checked)} className="mt-1 h-4 w-4 accent-[var(--brand)]" />
            <span><span className="block text-sm font-medium">Allow AI analysis for this poll</span><span className="mt-1 block text-xs leading-5 text-muted">Only the typed answer text is sent when an authorized owner requests a review. Respondent identities and choice answers are excluded. Results are not saved. Participants will see a notice when this is enabled.{!canManageAi && <span className="mt-1 block">Only the poll creator or a workspace owner/admin can change this setting.</span>}</span></span>
          </label>
        </section>

        <p className="flex items-start gap-2 text-xs leading-5 text-muted"><LockKeyhole aria-hidden className="mt-0.5 h-4 w-4 shrink-0" />AI use depends on the provider configured for OpinionPoll and its current usage limits. Don&apos;t include information you are not allowed to share with that provider.</p>

        {!readOnly && <div className="flex flex-col-reverse gap-2 border-t border-[var(--line)] pt-4 sm:flex-row sm:justify-end">
          <button type="button" onClick={close} className="button-secondary">Cancel</button>
          <button type="button" onClick={() => { onSave?.(draft); onClose(); }} className="button-primary"><Save aria-hidden className="h-4 w-4" /> Save settings</button>
        </div>}
      </div>
    </Modal>
  );
}
