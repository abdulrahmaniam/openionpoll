'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { ArrowLeft, BarChart3, Check, CircleAlert, CirclePlus, LoaderCircle, Save, Send, Settings2, Sparkles, XCircle } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { useWorkspace } from '@/contexts/WorkspaceContext';
import { supabase } from '@/lib/supabase';
import QuestionCard from '@/components/QuestionCard';
import PublishModal from '@/components/modals/PublishModal';
import SettingsModal, { type FormSettings } from '@/components/modals/SettingsModal';
import AiCreatorModal, { type GeneratedPoll } from '@/components/modals/AiCreatorModal';
import type { Form, Question, QuestionType } from '@/types/form';
import { validateQuestions } from '@/lib/validation';
import { cn } from '@/lib/cn';

const CHOICE_TYPES = new Set<QuestionType>(['multiple_choice', 'checkbox', 'dropdown']);

export default function EditorPage() {
  const { form_id } = useParams<{ form_id: string }>();
  const { user } = useAuth();
  const { workspaces } = useWorkspace();
  const router = useRouter();
  const [form, setForm] = useState<Form | null>(null);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [formData, setFormData] = useState({ title: '', description: '' });
  const [settings, setSettings] = useState<FormSettings>({ response_mode: 'anonymous', limit_one_response: false, ai_analysis_enabled: false });
  const [status, setStatus] = useState<Form['status']>('draft');
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [isDirty, setIsDirty] = useState(false);
  const [showSaved, setShowSaved] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showShare, setShowShare] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [showAiCreator, setShowAiCreator] = useState(false);

  useEffect(() => {
    let active = true;
    const fetchPoll = async () => {
      if (!user || !form_id) return;
      const { data, error: fetchError } = await supabase.from('forms').select('*').eq('id', form_id).maybeSingle();
      if (!active) return;
      if (fetchError || !data) {
        setError('This poll could not be opened. It may have been removed or you may not have workspace access.');
        setIsLoading(false);
        return;
      }
      const loaded = data as Form;
      setForm(loaded);
      setFormData({ title: loaded.title ?? '', description: loaded.description ?? '' });
      setSettings({
        response_mode: loaded.response_mode ?? 'anonymous',
        limit_one_response: loaded.limit_one_response ?? false,
        ai_analysis_enabled: loaded.ai_analysis_enabled ?? false,
      });
      setStatus(loaded.status ?? 'draft');
      setQuestions(loaded.questions ?? []);
      setIsLoading(false);
    };
    void fetchPoll();
    return () => { active = false; };
  }, [form_id, user]);

  useEffect(() => {
    if (!isDirty) return;
    const warnBeforeClose = (event: BeforeUnloadEvent) => { event.preventDefault(); event.returnValue = ''; };
    const warnBeforeNavigation = (event: MouseEvent) => {
      const target = event.target as HTMLElement | null;
      const link = target?.closest('a[href]') as HTMLAnchorElement | null;
      if (!link || link.target === '_blank' || link.origin !== window.location.origin) return;
      if (!window.confirm('You have unsaved changes. Leave this poll without saving?')) {
        event.preventDefault();
        event.stopPropagation();
      }
    };
    window.addEventListener('beforeunload', warnBeforeClose);
    document.addEventListener('click', warnBeforeNavigation, true);
    return () => {
      window.removeEventListener('beforeunload', warnBeforeClose);
      document.removeEventListener('click', warnBeforeNavigation, true);
    };
  }, [isDirty]);

  const updateQuestion = (id: string, field: keyof Question, value: unknown) => {
    setQuestions((current) => current.map((question) => {
      if (question.id !== id) return question;
      if (field === 'type') {
        const type = value as QuestionType;
        return {
          ...question,
          type,
          options: CHOICE_TYPES.has(type) && !question.options?.length
            ? [1, 2, 3].map((number) => ({ id: crypto.randomUUID(), text: `Option ${number}` }))
            : question.options,
          ...(type === 'rating' ? { min_rating: 1, max_rating: 5 } : {}),
        };
      }
      return { ...question, [field]: value } as Question;
    }));
    setIsDirty(true);
  };

  const addQuestion = () => {
    setQuestions((current) => [...current, {
      id: crypto.randomUUID(), type: 'short_text', title: '', description: '', placeholder: '', required: false, options: [],
    }]);
    setIsDirty(true);
  };

  const deleteQuestion = (id: string) => {
    setQuestions((current) => current.filter((question) => question.id !== id));
    setIsDirty(true);
  };

  const savePoll = useCallback(async (nextStatus = status, nextSettings = settings) => {
    if (!user || !form_id || !form) return false;
    if (!validateQuestions(questions)) {
      setError('Review your questions and options before saving.');
      return false;
    }
    setIsSaving(true);
    setShowSaved(false);
    setError(null);
    const { error: saveError } = await supabase.from('forms').update({
      title: formData.title.trim() || 'Untitled poll',
      description: formData.description,
      response_mode: nextSettings.response_mode,
      limit_one_response: nextSettings.limit_one_response,
      ai_analysis_enabled: nextSettings.ai_analysis_enabled,
      questions,
      status: nextStatus,
    }).eq('id', form_id);

    if (saveError) {
      console.error('Poll save failed:', saveError);
      setError('Your changes could not be saved. Check your connection and try again.');
      setIsSaving(false);
      return false;
    }

    setStatus(nextStatus);
    setSettings(nextSettings);
    setForm((current) => current ? { ...current, ...formData, ...nextSettings, questions, status: nextStatus } : current);
    setIsDirty(false);
    setShowSaved(true);
    window.setTimeout(() => setShowSaved(false), 2400);
    setIsSaving(false);
    return true;
  }, [form, formData, form_id, questions, settings, status, user]);

  const publishPoll = async () => {
    const hasRequiredDetails = formData.title.trim().length > 0
      && questions.length > 0
      && questions.every((question) => question.title.trim().length > 0)
      && questions.every((question) => !CHOICE_TYPES.has(question.type) || (question.options?.filter((option) => option.text.trim()).length ?? 0) >= 2);
    if (!hasRequiredDetails) {
      setError('Add a title, at least one question, and two non-empty options for each choice question before publishing.');
      return;
    }
    const saved = await savePoll('open');
    if (saved) setShowShare(true);
  };

  const closePoll = async () => {
    if (!window.confirm('End this poll now? Respondents will no longer be able to submit answers.')) return;
    await savePoll('closed');
  };

  const addGeneratedPoll = async (draft: GeneratedPoll) => {
    if (!user || !form) throw new Error('Your session has ended. Sign in and try again.');
    const { data, error: createError } = await supabase.from('forms').insert({
      user_id: user.id,
      workspace_id: form.workspace_id,
      title: draft.title,
      description: draft.description,
      response_mode: 'anonymous',
      limit_one_response: false,
      questions: draft.questions,
      status: 'draft',
      ai_analysis_enabled: false,
    }).select('id').single();
    if (createError || !data) throw new Error('The AI draft could not be saved to this workspace. Try again.');
    router.push(`/dashboard/editor/${data.id}`);
  };

  const questionCount = questions.length;
  const statusLabel = status === 'open' ? 'Open to responses' : status === 'closed' ? 'Ended' : 'Draft';
  const shareLabel = useMemo(() => status === 'open' ? 'Share poll' : status === 'closed' ? 'Reopen poll' : 'Publish poll', [status]);
  const pollWorkspace = form ? workspaces.find((workspace) => workspace.id === form.workspace_id) : null;
  const canManageAi = !!form && !!user && (user.id === form.user_id || ['owner', 'admin'].includes(pollWorkspace?.role ?? ''));

  if (isLoading) return <div className="flex min-h-[60vh] items-center justify-center"><LoaderCircle aria-label="Loading poll" className="h-6 w-6 animate-spin text-[var(--brand)]" /></div>;
  if (!form) return <div className="mx-auto max-w-xl py-16 text-center"><CircleAlert aria-hidden className="mx-auto h-8 w-8 text-amber-600" /><h1 className="mt-4 text-xl font-semibold">Poll unavailable</h1><p role="alert" className="mt-2 text-sm text-muted">{error}</p><Link className="button-secondary mt-6" href="/dashboard">Back to polls</Link></div>;

  return (
    <div className="mx-auto max-w-3xl">
      <header className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <Link href="/dashboard" className="inline-flex min-h-11 items-center gap-2 rounded-lg px-2 text-sm font-medium text-muted hover:bg-[var(--surface-subtle)] hover:text-[var(--ink)]"><ArrowLeft aria-hidden className="h-4 w-4" /> All polls</Link>
        <div className="flex flex-wrap items-center gap-2">
          <span className={cn('rounded-full px-3 py-1.5 text-xs font-semibold', status === 'open' ? 'bg-[var(--brand-soft)] text-[var(--brand-strong)]' : status === 'closed' ? 'bg-[var(--surface-subtle)] text-[var(--muted)]' : 'bg-amber-100 text-amber-900 dark:bg-amber-900/30 dark:text-amber-200')}>{statusLabel}</span>
          <Link href={`/dashboard/responses/${form_id}`} className="button-secondary px-3 text-sm"><BarChart3 aria-hidden className="h-4 w-4" /><span className="hidden sm:inline">Results</span><span className="sr-only sm:hidden">View results</span></Link>
          <button type="button" onClick={() => setShowSettings(true)} className="button-secondary px-3 text-sm"><Settings2 aria-hidden className="h-4 w-4" /><span className="hidden sm:inline">Settings</span><span className="sr-only sm:hidden">Poll settings</span></button>
          <button type="button" onClick={() => setShowAiCreator(true)} className="button-secondary px-3 text-sm"><Sparkles aria-hidden className="h-4 w-4 text-[var(--brand)]" /><span className="hidden sm:inline">AI draft</span><span className="sr-only sm:hidden">Create an AI draft</span></button>
          <button type="button" onClick={() => status === 'open' ? setShowShare(true) : void publishPoll()} disabled={isSaving} className="button-primary px-3 text-sm disabled:opacity-60"><Send aria-hidden className="h-4 w-4" />{shareLabel}</button>
        </div>
      </header>

      <div className="surface rounded-xl p-5 sm:p-7">
        <label htmlFor="poll-title" className="sr-only">Poll title</label>
        <input id="poll-title" value={formData.title} onChange={(event) => { setFormData((current) => ({ ...current, title: event.target.value })); setIsDirty(true); }} placeholder="Untitled poll" maxLength={180} className="w-full border-0 bg-transparent px-0 text-3xl font-bold leading-tight tracking-[-.035em] text-[var(--ink)] placeholder:text-muted/80 sm:text-4xl" />
        <label htmlFor="poll-description" className="sr-only">Poll description</label>
        <textarea id="poll-description" value={formData.description} onChange={(event) => { setFormData((current) => ({ ...current, description: event.target.value })); setIsDirty(true); }} placeholder="Add a short description for participants" maxLength={700} rows={2} className="mt-3 w-full resize-y border-0 bg-transparent px-0 text-sm leading-6 text-muted placeholder:text-muted/80" />
        <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-[var(--line)] pt-4 text-sm text-muted">
          <span>{questionCount} {questionCount === 1 ? 'question' : 'questions'}</span>
          <span aria-live="polite" className="inline-flex items-center gap-1.5">{isSaving ? <><LoaderCircle aria-hidden className="h-4 w-4 animate-spin" /> Saving…</> : showSaved ? <><Check aria-hidden className="h-4 w-4 text-[var(--brand)]" /> All changes saved</> : isDirty ? 'Unsaved changes' : 'Saved'}</span>
        </div>
      </div>

      {error && <p role="alert" className="mt-4 flex items-start gap-2 rounded-lg border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-[var(--danger)]"><XCircle aria-hidden className="mt-0.5 h-4 w-4 shrink-0" />{error}</p>}

      <section aria-label="Poll questions" className="mt-5 space-y-3">
        {questions.length ? questions.map((question, index) => <QuestionCard key={question.id} question={question} index={index} onUpdate={updateQuestion} onDelete={deleteQuestion} />) : <div className="surface rounded-xl px-5 py-10 text-center"><p className="font-semibold">Add your first question</p><p className="mt-1 text-sm text-muted">Short answers, choices, dropdowns, and rating scales are ready to use.</p></div>}
      </section>

      <button type="button" onClick={addQuestion} className="button-secondary mt-4 min-h-12 w-full justify-center border-dashed"><CirclePlus aria-hidden className="h-4 w-4" /> Add question</button>

      <div className="mt-6 flex flex-col-reverse gap-3 border-t border-[var(--line)] py-5 sm:flex-row sm:items-center sm:justify-between">
        {status === 'open' ? <button type="button" onClick={() => void closePoll()} disabled={isSaving} className="min-h-11 self-start rounded-lg px-3 text-sm font-medium text-[var(--danger)] hover:bg-red-500/10 disabled:opacity-50">End poll</button> : <span />}
        <button type="button" onClick={() => void savePoll()} disabled={isSaving || !isDirty} className="button-primary self-end disabled:cursor-not-allowed disabled:opacity-50"><Save aria-hidden className="h-4 w-4" />{isSaving ? 'Saving…' : 'Save changes'}</button>
      </div>

      <PublishModal open={showShare} onClose={() => setShowShare(false)} formId={String(form_id)} />
      <SettingsModal key={`${form.id}-${settings.response_mode}-${settings.limit_one_response}-${settings.ai_analysis_enabled}`} open={showSettings} onClose={() => setShowSettings(false)} settings={settings} canManageAi={canManageAi} onSave={(next) => { setSettings(next); setIsDirty(true); void savePoll(status, next); }} />
      <AiCreatorModal open={showAiCreator} workspaceId={form.workspace_id} onClose={() => setShowAiCreator(false)} onUseDraft={addGeneratedPoll} />
    </div>
  );
}
