'use client';

import { useState } from 'react';
import { ArrowLeft, ArrowRight, LoaderCircle, Sparkles } from 'lucide-react';
import Modal from '@/components/Modal';
import { supabase } from '@/lib/supabase';
import type { Question } from '@/types/form';

export interface GeneratedPoll {
  title: string;
  description: string;
  questions: Question[];
}

interface AiCreatorModalProps {
  open: boolean;
  workspaceId: string;
  onClose: () => void;
  onUseDraft: (poll: GeneratedPoll) => Promise<void>;
}

const suggestions = [
  'A staff pulse poll about team communication',
  'Customer feedback after a support interaction',
  'A short event experience survey for attendees',
];

export default function AiCreatorModal({ open, workspaceId, onClose, onUseDraft }: AiCreatorModalProps) {
  const [prompt, setPrompt] = useState('');
  const [draft, setDraft] = useState<GeneratedPoll | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [isCreating, setIsCreating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const reset = () => {
    setPrompt('');
    setDraft(null);
    setError(null);
    setIsGenerating(false);
    setIsCreating(false);
  };

  const close = () => {
    if (isGenerating || isCreating) return;
    reset();
    onClose();
  };

  const generate = async () => {
    if (prompt.trim().length < 12) {
      setError('Add a little more detail so the poll fits your goal.');
      return;
    }
    setIsGenerating(true);
    setError(null);
    try {
      const { data } = await supabase.auth.getSession();
      const response = await fetch('/api/ai/generate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(data.session?.access_token ? { Authorization: `Bearer ${data.session.access_token}` } : {}),
        },
        body: JSON.stringify({ prompt: prompt.trim(), workspace_id: workspaceId }),
      });
      const payload = await response.json().catch(() => null) as { draft?: GeneratedPoll; error?: string } | null;
      if (!response.ok || !payload?.draft) throw new Error(payload?.error || 'The poll draft could not be created. Try again.');
      setDraft(payload.draft);
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'The poll draft could not be created. Try again.');
    } finally {
      setIsGenerating(false);
    }
  };

  const updateQuestion = (index: number, title: string) => {
    setDraft((current) => current ? {
      ...current,
      questions: current.questions.map((question, questionIndex) => questionIndex === index ? { ...question, title } : question),
    } : current);
  };

  const saveDraft = async () => {
    if (!draft) return;
    setIsCreating(true);
    setError(null);
    try {
      await onUseDraft(draft);
      reset();
      onClose();
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'The poll could not be created. Try again.');
    } finally {
      setIsCreating(false);
    }
  };

  return (
    <Modal open={open} onClose={close} title={draft ? 'Review your poll draft' : 'Start with a description'}>
      {!draft ? (
        <div>
          <p className="mb-5 text-sm text-muted">Describe the audience, what you need to learn, and any context that will help shape useful questions.</p>
          <label htmlFor="ai-poll-prompt" className="field-label">What should this poll help your team understand?</label>
          <textarea
            id="ai-poll-prompt"
            autoFocus
            rows={5}
            maxLength={1200}
            value={prompt}
            onChange={(event) => setPrompt(event.target.value)}
            placeholder="For example: I need feedback from new customers about their first month using our service. Keep it respectful and under two minutes."
            className="field min-h-36 resize-y"
          />
          <p className="mt-2 text-right text-xs text-muted">{prompt.length}/1,200</p>
          <div className="mt-5">
            <p className="mb-2 text-xs font-semibold text-muted">Try a starting point</p>
            <div className="flex flex-wrap gap-2">
              {suggestions.map((suggestion) => <button key={suggestion} type="button" onClick={() => setPrompt(suggestion)} className="rounded-full border border-[var(--line)] px-3 py-1.5 text-xs text-muted hover:border-[var(--brand)] hover:text-[var(--brand-strong)]">{suggestion}</button>)}
            </div>
          </div>
          {error && <p role="alert" className="mt-4 text-sm text-[var(--danger)]">{error}</p>}
          <button type="button" onClick={() => void generate()} disabled={isGenerating || prompt.trim().length < 12} className="button-primary mt-6 w-full disabled:cursor-not-allowed disabled:opacity-60">
            {isGenerating ? <><LoaderCircle aria-hidden className="h-4 w-4 animate-spin" /> Drafting questions…</> : <><Sparkles aria-hidden className="h-4 w-4" /> Suggest questions</>}
          </button>
          <p className="mt-3 text-center text-xs text-muted">You’ll review the draft before anything is saved.</p>
        </div>
      ) : (
        <div>
          <p className="mb-5 text-sm text-muted">Review the suggestions. Nothing is saved until you add this draft to your workspace.</p>
          <label htmlFor="ai-draft-title" className="field-label">Poll title</label>
          <input id="ai-draft-title" maxLength={180} value={draft.title} onChange={(event) => setDraft({ ...draft, title: event.target.value })} className="field mb-4 font-semibold" />
          <label htmlFor="ai-draft-description" className="field-label">Description</label>
          <textarea id="ai-draft-description" maxLength={700} rows={2} value={draft.description} onChange={(event) => setDraft({ ...draft, description: event.target.value })} className="field mb-5 resize-y" />
          <ol className="max-h-72 space-y-3 overflow-y-auto pr-1">
            {draft.questions.map((question, index) => (
              <li key={question.id} className="rounded-lg border border-[var(--line)] p-3">
                <div className="mb-2 flex items-center justify-between gap-3 text-xs text-muted"><span>Question {index + 1}</span><span>{question.type.replace('_', ' ')}</span></div>
                <label htmlFor={`ai-question-${question.id}`} className="sr-only">Question {index + 1} text</label>
                <input id={`ai-question-${question.id}`} value={question.title} onChange={(event) => updateQuestion(index, event.target.value)} className="field" />
                {question.options?.length ? <p className="mt-2 text-xs text-muted">Options: {question.options.map((option) => option.text).join(' · ')}</p> : null}
              </li>
            ))}
          </ol>
          {error && <p role="alert" className="mt-4 text-sm text-[var(--danger)]">{error}</p>}
          <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-between">
            <button type="button" onClick={() => { setDraft(null); setError(null); }} className="button-secondary"><ArrowLeft aria-hidden className="h-4 w-4" /> Change description</button>
            <button type="button" onClick={() => void saveDraft()} disabled={isCreating || !draft.title.trim()} className="button-primary disabled:opacity-60">
              {isCreating ? <><LoaderCircle aria-hidden className="h-4 w-4 animate-spin" /> Saving…</> : <>Use this draft <ArrowRight aria-hidden className="h-4 w-4" /></>}
            </button>
          </div>
        </div>
      )}
    </Modal>
  );
}
