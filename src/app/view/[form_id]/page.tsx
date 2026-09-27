'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/contexts/AuthContext';
import { AlertCircle, CheckCircle2, Loader2, LockKeyhole, Sparkles } from 'lucide-react';
import type { Form, Answers } from '@/types/form';
import { BrandLockup } from '@/components/BrandLockup';
import ThemeToggle from '@/components/ThemeToggle';

type PublicPoll = Pick<Form, 'id' | 'title' | 'description' | 'questions' | 'response_mode' | 'limit_one_response' | 'status' | 'ai_analysis_enabled'>;

const inputClass = 'min-h-12 w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-4 py-3 text-[var(--text)] placeholder:text-[var(--muted)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand)]';

function PublicPollHeader() {
  return <header className="mb-7 flex items-center justify-between"><BrandLockup markSize={36} /><ThemeToggle /></header>;
}

export default function PublicPollViewer() {
  const params = useParams<{ form_id: string }>();
  const pollId = params.form_id;
  const router = useRouter();
  const { user, isLoading: authLoading } = useAuth();
  const [poll, setPoll] = useState<PublicPoll | null>(null);
  const [answers, setAnswers] = useState<Answers>({});
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    void fetch(`/api/poll?id=${encodeURIComponent(pollId)}`, { cache: 'no-store' }).then(async (response) => {
      const result = await response.json() as { poll?: PublicPoll; error?: string };
      if (!active) return;
      if (!response.ok || !result.poll) setError(result.error ?? 'This poll could not be found.');
      else setPoll(result.poll);
      setLoading(false);
    }).catch(() => { if (active) { setError('This poll could not be loaded. Check your connection and try again.'); setLoading(false); } });
    return () => { active = false; };
  }, [pollId]);

  const setAnswer = (id: string, value: string) => setAnswers((current) => ({ ...current, [id]: value }));
  const requiresSignIn = !!poll && (poll.response_mode !== 'anonymous' || poll.limit_one_response);

  const submit = async () => {
    if (!poll) return;
    setSubmitting(true);
    setError(null);
    try {
      const { data } = await supabase.auth.getSession();
      const response = await fetch('/api/responses', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...(data.session?.access_token ? { Authorization: `Bearer ${data.session.access_token}` } : {}) },
        body: JSON.stringify({ form_id: poll.id, answers }),
      });
      const payload = await response.json().catch(() => null) as { error?: string } | null;
      if (!response.ok) {
        if (response.status === 401) setError('Sign in is required to respond to this poll.');
        else if (response.status === 409) setError(payload?.error ?? 'You have already responded to this poll.');
        else setError(payload?.error ?? 'Your response could not be saved. Please try again.');
        return;
      }
      setSubmitted(true);
    } catch {
      setError('A connection issue prevented your response from being saved. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const signIn = async () => {
    await supabase.auth.signInWithOAuth({ provider: 'google', options: { redirectTo: `${window.location.origin}/view/${pollId}` } });
  };

  if (loading || authLoading) return <main id="main-content" className="min-h-svh bg-[var(--canvas)] px-4 py-8"><div className="mx-auto max-w-2xl"><PublicPollHeader /><div role="status" className="grid min-h-[45svh] place-items-center"><Loader2 className="h-7 w-7 animate-spin text-[var(--brand)]" aria-label="Loading poll" /></div></div></main>;

  if (!poll) return (
    <main id="main-content" className="min-h-svh bg-[var(--canvas)] px-4 py-8">
      <div className="mx-auto max-w-2xl"><PublicPollHeader /><section className="mx-auto max-w-md rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-7 text-center">
        <AlertCircle className="mx-auto mb-4 h-10 w-10 text-[var(--muted)]" />
        <h1 className="text-2xl font-semibold text-[var(--text)]">Poll unavailable</h1>
        <p className="mt-2 text-[var(--muted)]">{error ?? 'This poll could not be found.'}</p>
        <button className="button-primary mt-6" onClick={() => router.push('/')}>Go to OpinionPoll</button>
      </section></div>
    </main>
  );

  if (poll.status !== 'open') return (
    <main id="main-content" className="min-h-svh bg-[var(--canvas)] px-4 py-8">
      <div className="mx-auto max-w-2xl"><PublicPollHeader /><section className="mx-auto max-w-md rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-7 text-center">
        <LockKeyhole className="mx-auto mb-4 h-10 w-10 text-[var(--brand)]" />
        <h1 className="text-2xl font-semibold text-[var(--text)]">This poll has ended</h1>
        <p className="mt-2 text-[var(--muted)]">The organizer is no longer accepting responses.</p>
      </section></div>
    </main>
  );

  if (submitted) return (
    <main id="main-content" className="min-h-svh bg-[var(--canvas)] px-4 py-8">
      <div className="mx-auto max-w-2xl"><PublicPollHeader /><section className="mx-auto max-w-md rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-7 text-center">
        <CheckCircle2 className="mx-auto mb-5 h-12 w-12 text-[var(--brand)]" />
        <h1 className="text-2xl font-semibold text-[var(--text)]">Thanks for sharing your perspective</h1>
        <p className="mt-2 text-[var(--muted)]">Your response has been recorded.</p>
      </section></div>
    </main>
  );

  return (
    <main id="main-content" className="min-h-svh bg-[var(--canvas)] px-4 py-8 sm:py-12">
      <div className="mx-auto max-w-2xl">
        <PublicPollHeader />
        <header className="mb-5 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 sm:p-8">
          <h1 className="text-3xl font-semibold leading-tight tracking-tight text-[var(--text)] sm:text-4xl">{poll.title}</h1>
          {poll.description && <p className="mt-4 whitespace-pre-line leading-7 text-[var(--muted)]">{poll.description}</p>}
          <p className="mt-6 text-sm text-[var(--muted)]">{poll.questions.length} questions{requiresSignIn ? ' · sign-in required' : ' · anonymous responses'}</p>
        </header>

        {requiresSignIn && !user && <aside className="mb-5 flex flex-col gap-3 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 sm:flex-row sm:items-center sm:justify-between">
          <div><p className="font-medium text-[var(--text)]">Sign in to respond</p><p className="mt-1 text-sm text-[var(--muted)]">This poll requires sign-in to collect verified responses.</p></div>
          <button onClick={signIn} className="button-primary shrink-0 px-4">Continue with Google</button>
        </aside>}

        {poll.ai_analysis_enabled && <aside className="mb-5 flex gap-3 rounded-xl border border-[var(--border)] bg-[var(--surface-subtle)] p-4 text-sm text-[var(--muted)]">
          <Sparkles aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0 text-[var(--brand)]" />
          <p>The poll owner may ask AI to review typed responses. Only typed answers are included; choices and account details are excluded. AI review is run only when the owner requests it.</p>
        </aside>}

        <form onSubmit={(event) => { event.preventDefault(); void submit(); }} className="space-y-4">
          {poll.questions.map((question, index) => <fieldset key={question.id} className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 shadow-sm sm:p-7">
            <legend className="sr-only">Question {index + 1}</legend>
            <div className="mb-5">
              <p className="text-xs font-medium uppercase tracking-wider text-[var(--muted)]">Question {index + 1}{question.required ? ' · Required' : ''}</p>
              <h2 className="mt-2 text-lg font-semibold text-[var(--text)]">{question.title}</h2>
              {question.description && <p className="mt-1 text-sm leading-6 text-[var(--muted)]">{question.description}</p>}
            </div>
            {(question.type === 'short_text' || question.type === 'long_text') && (question.type === 'long_text'
              ? <textarea aria-label={question.title} required={question.required} maxLength={5000} rows={4} value={typeof answers[question.id] === 'string' ? answers[question.id] : ''} onChange={(event) => setAnswer(question.id, event.target.value)} placeholder={question.placeholder || 'Share your answer'} className={`${inputClass} resize-y`} />
              : <input aria-label={question.title} required={question.required} maxLength={5000} value={typeof answers[question.id] === 'string' ? answers[question.id] : ''} onChange={(event) => setAnswer(question.id, event.target.value)} placeholder={question.placeholder || 'Share your answer'} className={inputClass} />)}
            {(question.type === 'multiple_choice' || question.type === 'dropdown') && question.type === 'dropdown' && <select aria-label={question.title} required={question.required} value={typeof answers[question.id] === 'string' ? answers[question.id] : ''} onChange={(event) => setAnswer(question.id, event.target.value)} className={inputClass}><option value="">Choose an option</option>{question.options?.map((option) => <option key={option.id} value={option.text}>{option.text}</option>)}</select>}
            {question.type === 'multiple_choice' && <div className="space-y-2">{question.options?.map((option) => <label key={option.id} className="flex min-h-12 cursor-pointer items-center gap-3 rounded-xl border border-[var(--border)] px-4 py-3 hover:border-[var(--brand)]"><input type="radio" name={question.id} required={question.required} checked={answers[question.id] === option.text} onChange={() => setAnswer(question.id, option.text)} className="h-4 w-4 accent-[var(--brand)]" /><span className="text-[var(--text)]">{option.text}</span></label>)}</div>}
            {question.type === 'checkbox' && <div className="space-y-2">{question.options?.map((option) => { const selected = Array.isArray(answers[question.id]) ? answers[question.id] as string[] : []; return <label key={option.id} className="flex min-h-12 cursor-pointer items-center gap-3 rounded-xl border border-[var(--border)] px-4 py-3 hover:border-[var(--brand)]"><input type="checkbox" checked={selected.includes(option.text)} onChange={(event) => setAnswers((current) => ({ ...current, [question.id]: event.target.checked ? [...selected, option.text] : selected.filter((value) => value !== option.text) }))} className="h-4 w-4 rounded accent-[var(--brand)]" /><span className="text-[var(--text)]">{option.text}</span></label>; })}</div>}
            {question.type === 'rating' && <div className="flex flex-wrap gap-2" role="radiogroup" aria-label={question.title}>{Array.from({ length: (question.max_rating ?? 5) - (question.min_rating ?? 1) + 1 }, (_, i) => i + (question.min_rating ?? 1)).map((rating) => <label key={rating} className="cursor-pointer"><input className="peer sr-only" type="radio" name={question.id} required={question.required} value={rating} checked={answers[question.id] === String(rating)} onChange={() => setAnswer(question.id, String(rating))} /><span className="grid min-h-11 min-w-11 place-items-center rounded-xl border border-[var(--border)] px-3 text-sm font-medium text-[var(--text)] peer-checked:border-[var(--brand)] peer-checked:bg-[var(--brand)] peer-checked:text-[var(--on-brand)] peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2">{rating}</span></label>)}</div>}
          </fieldset>)}
        {error && <div role="alert" className="notice-error mt-5 rounded-xl p-4 text-sm">{error}</div>}
        <div className="mt-6 flex justify-end"><button type="submit" disabled={submitting || (requiresSignIn && !user)} className="button-primary">{submitting ? 'Sending response…' : 'Submit response'}</button></div>
        </form>
        <p className="mt-5 text-center text-xs text-[var(--muted)]">Powered by OpinionPoll</p>
      </div>
    </main>
  );
}
