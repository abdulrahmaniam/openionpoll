'use client';

import { Plus, Trash2, X } from 'lucide-react';
import type { Question, QuestionOption, QuestionType } from '@/types/form';
import { QUESTION_TYPES } from '@/types/form';

interface QuestionCardProps {
  question: Question;
  index: number;
  onUpdate: (id: string, field: keyof Question, value: unknown) => void;
  onDelete: (id: string) => void;
}

const CHOICE_TYPES = new Set<QuestionType>(['multiple_choice', 'checkbox', 'dropdown']);

export default function QuestionCard({ question, index, onUpdate, onDelete }: QuestionCardProps) {
  const changeType = (type: QuestionType) => {
    onUpdate(question.id, 'type', type);
  };

  const updateOption = (optionId: string, text: string) => {
    onUpdate(question.id, 'options', question.options?.map((option) => option.id === optionId ? { ...option, text } : option));
  };

  const deleteOption = (optionId: string) => {
    onUpdate(question.id, 'options', question.options?.filter((option) => option.id !== optionId));
  };

  const addOption = () => {
    const next: QuestionOption = { id: crypto.randomUUID(), text: `Option ${question.options?.length ? question.options.length + 1 : 1}` };
    onUpdate(question.id, 'options', [...(question.options ?? []), next]);
  };

  const label = QUESTION_TYPES.find((type) => type.value === question.type)?.label ?? 'Short answer';

  return (
    <article className="surface rounded-xl p-4 sm:p-5">
      <div className="flex items-start gap-3">
        <span aria-hidden className="mt-2 grid h-7 w-7 shrink-0 place-items-center rounded-md bg-[var(--surface-subtle)] text-xs font-semibold text-muted">{index + 1}</span>
        <div className="min-w-0 flex-1">
          <label htmlFor={`question-title-${question.id}`} className="sr-only">Question {index + 1} title</label>
          <input id={`question-title-${question.id}`} type="text" value={question.title} onChange={(event) => onUpdate(question.id, 'title', event.target.value)} placeholder="Write your question" maxLength={500} className="w-full border-0 border-b border-transparent bg-transparent px-0 py-1 text-lg font-semibold leading-7 text-[var(--ink)] placeholder:text-muted/80 focus:border-[var(--brand)] focus:outline-none focus:ring-0" />
          <label htmlFor={`question-description-${question.id}`} className="sr-only">Question {index + 1} description (optional)</label>
          <input id={`question-description-${question.id}`} type="text" value={question.description ?? ''} onChange={(event) => onUpdate(question.id, 'description', event.target.value)} placeholder="Add a short description (optional)" maxLength={500} className="mt-2 w-full border-0 bg-transparent px-0 py-1 text-sm text-muted placeholder:text-muted/80 focus:outline-none focus:ring-0" />
        </div>
        <button type="button" onClick={() => onDelete(question.id)} aria-label={`Delete question ${index + 1}`} className="grid h-10 w-10 shrink-0 place-items-center rounded-lg text-muted hover:bg-red-500/10 hover:text-[var(--danger)]"><Trash2 aria-hidden className="h-4 w-4" /></button>
      </div>

      <div className="mt-5 flex flex-col gap-3 border-t border-[var(--line)] pt-4 sm:flex-row sm:items-center sm:justify-between">
        <label className="flex items-center gap-2 text-sm font-medium">
          <span className="sr-only">Question {index + 1} response type</span>
          <select value={question.type} onChange={(event) => changeType(event.target.value as QuestionType)} className="field min-h-10 w-auto min-w-40 py-2 text-sm">
            {QUESTION_TYPES.map((type) => <option key={type.value} value={type.value}>{type.label}</option>)}
          </select>
        </label>
        <label className="flex min-h-10 items-center gap-3 text-sm text-muted">
          Required
          <input type="checkbox" checked={question.required} onChange={(event) => onUpdate(question.id, 'required', event.target.checked)} className="h-4 w-4 accent-[var(--brand)]" />
        </label>
      </div>

      <div className="ml-10 mt-4 space-y-2 sm:ml-10">
        {(question.type === 'short_text' || question.type === 'long_text') && (
          <>
            <label htmlFor={`question-placeholder-${question.id}`} className="field-label text-xs text-muted">Answer hint</label>
            <input id={`question-placeholder-${question.id}`} type="text" value={question.placeholder ?? ''} onChange={(event) => onUpdate(question.id, 'placeholder', event.target.value)} placeholder="Optional hint for respondents" maxLength={180} className="field min-h-10 text-sm" />
            <div aria-hidden className="rounded-md border border-dashed border-[var(--line)] px-3 py-3 text-sm text-muted">{question.placeholder || (question.type === 'long_text' ? 'Long answer' : 'Short answer')}</div>
          </>
        )}

        {CHOICE_TYPES.has(question.type) && (
          <div className="space-y-2">
            {question.options?.map((option, optionIndex) => <div key={option.id} className="flex items-center gap-2">
              <span aria-hidden className={`h-4 w-4 shrink-0 border border-[var(--muted)] ${question.type === 'checkbox' ? 'rounded-[4px]' : 'rounded-full'}`} />
              <label htmlFor={`question-option-${option.id}`} className="sr-only">Question {index + 1}, option {optionIndex + 1}</label>
              <input id={`question-option-${option.id}`} type="text" value={option.text} onChange={(event) => updateOption(option.id, event.target.value)} maxLength={180} placeholder={`Option ${optionIndex + 1}`} className="field min-h-10 border-transparent bg-[var(--surface-subtle)] text-sm" />
              <button type="button" onClick={() => deleteOption(option.id)} aria-label={`Delete option ${optionIndex + 1}`} disabled={(question.options?.length ?? 0) <= 2} className="grid h-9 w-9 shrink-0 place-items-center rounded-md text-muted hover:bg-red-500/10 hover:text-[var(--danger)] disabled:cursor-not-allowed disabled:opacity-40"><X aria-hidden className="h-4 w-4" /></button>
            </div>)}
            <button type="button" onClick={addOption} disabled={(question.options?.length ?? 0) >= 20} className="inline-flex min-h-10 items-center gap-2 rounded-md px-2 text-sm font-medium text-[var(--brand-strong)] hover:bg-[var(--brand-soft)] disabled:opacity-50"><Plus aria-hidden className="h-4 w-4" /> Add option</button>
          </div>
        )}

        {question.type === 'rating' && <div><p className="mb-2 text-xs font-medium text-muted">1 = lowest · 5 = highest</p><div aria-hidden className="flex gap-2">{[1, 2, 3, 4, 5].map((value) => <span key={value} className="grid h-9 w-9 place-items-center rounded-md border border-[var(--line)] text-sm text-muted">{value}</span>)}</div></div>}
      </div>
      <p className="sr-only">Question type: {label}.</p>
    </article>
  );
}
