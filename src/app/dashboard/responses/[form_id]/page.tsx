'use client';

import { useCallback, useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/contexts/AuthContext';
import { useWorkspace } from '@/contexts/WorkspaceContext';
import type { Form, FormResponse, Question } from '@/types/form';
import { AlertCircle, ArrowLeft, Download, Loader2, MessageSquareText, Sparkles } from 'lucide-react';

type Analysis = { summary: string; themes: { label: string; description: string; count_estimate?: number }[]; patterns: string[]; suggested_actions: string[]; limitations: string };
type StoredAnswerSet = Pick<FormResponse, 'answers' | 'created_at'>;
const showAnswer = (answer: unknown) => Array.isArray(answer) ? answer.join(', ') : typeof answer === 'string' && answer ? answer : 'No answer';

export default function PollResponsesPage() {
  const { form_id: pollId } = useParams<{ form_id: string }>();
  const router = useRouter();
  const { user } = useAuth();
  const { workspace } = useWorkspace();
  const [poll, setPoll] = useState<Form | null>(null);
  const [responses, setResponses] = useState<StoredAnswerSet[]>([]);
  const [responseCount, setResponseCount] = useState(0);
  const [loadingMore, setLoadingMore] = useState(false);
  const [loadMoreError, setLoadMoreError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [analyzing, setAnalyzing] = useState(false);
  const [analysis, setAnalysis] = useState<Analysis | null>(null);
  const [analysisScope, setAnalysisScope] = useState<{ answers: number; responses: number } | null>(null);
  const [analysisError, setAnalysisError] = useState<string | null>(null);

  const load = useCallback(async () => {
    if (!user || !pollId) return;
    const { data: pollData, error: pollError } = await supabase.from('forms').select('*').eq('id', pollId).maybeSingle();
    setError(null);
    if (pollError || !pollData) {
      setError('This poll is unavailable or you do not have access to it.');
      setLoading(false);
      return;
    }
    const [{ data, error: responseError }, { count, error: countError }] = await Promise.all([
      supabase.from('responses').select('answers,created_at').eq('form_id', pollId).order('created_at', { ascending: false }).range(0, 999),
      supabase.from('responses').select('id', { count: 'exact', head: true }).eq('form_id', pollId),
    ]);
    if (responseError || countError) setError('Responses could not be loaded. Check your workspace access and try again.');
    else {
      setResponses((data ?? []) as StoredAnswerSet[]);
      setResponseCount(count ?? 0);
    }
    setPoll(pollData as Form);
    setLoading(false);
  }, [user, pollId]);

  useEffect(() => { void Promise.resolve().then(load); }, [load]);

  const loadMore = async () => {
    if (!pollId || loadingMore || responses.length >= responseCount) return;
    setLoadingMore(true); setLoadMoreError(null);
    const { data, error: pageError } = await supabase.from('responses').select('answers,created_at').eq('form_id', pollId).order('created_at', { ascending: false }).range(responses.length, responses.length + 999);
    if (pageError) setLoadMoreError('More responses could not be loaded. Try again.');
    else setResponses((current) => [...current, ...((data ?? []) as StoredAnswerSet[])]);
    setLoadingMore(false);
  };

  const analyze = async () => {
    if (!poll || !user) return;
    setAnalyzing(true); setAnalysisError(null); setAnalysis(null); setAnalysisScope(null);
    try {
      const { data } = await supabase.auth.getSession();
      const response = await fetch('/api/ai/analyze', { method: 'POST', headers: { 'Content-Type': 'application/json', ...(data.session?.access_token ? { Authorization: `Bearer ${data.session.access_token}` } : {}) }, body: JSON.stringify({ poll_id: poll.id }) });
      const payload = await response.json() as { analysis?: Analysis; included_text_answers?: number; sampled_responses?: number; error?: string };
      if (!response.ok || !payload.analysis) throw new Error(payload.error || 'AI analysis could not be completed.');
      setAnalysis(payload.analysis);
      setAnalysisScope({ answers: payload.included_text_answers ?? 0, responses: payload.sampled_responses ?? 0 });
    } catch (cause) {
      setAnalysisError(cause instanceof Error ? cause.message : 'AI analysis could not be completed.');
    } finally { setAnalyzing(false); }
  };

  const downloadCsv = () => {
    if (!poll) return;
    const fields = ['Submitted at', ...poll.questions.map((question) => question.title)];
    const rows = responses.map((response) => [new Date(response.created_at).toISOString(), ...poll.questions.map((question) => showAnswer(response.answers[question.id]))]);
    const escape = (value: string) => {
      const formulaLike = /^[\u0000-\u0020]*[=+\-@＝＋－＠]/.test(value);
      const safeValue = formulaLike ? `\t${value}` : value;
      return `"${safeValue.replaceAll('"', '""')}"`;
    };
    const csv = [fields, ...rows].map((row) => row.map((value) => escape(String(value))).join(',')).join('\r\n');
    const url = URL.createObjectURL(new Blob(['\uFEFF', csv], { type: 'text/csv;charset=utf-8' }));
    const anchor = document.createElement('a'); anchor.href = url; anchor.download = `${poll.title.replace(/[^a-z0-9]+/gi, '-').replace(/^-|-$/g, '').toLowerCase() || 'poll'}-responses.csv`; document.body.append(anchor); anchor.click(); anchor.remove(); window.setTimeout(() => URL.revokeObjectURL(url), 1_000);
  };

  if (loading) return <div className="grid min-h-[60vh] place-items-center"><Loader2 className="h-7 w-7 animate-spin text-[var(--brand)]" aria-label="Loading responses" /></div>;
  if (error || !poll) return <div className="mx-auto max-w-3xl p-8"><p role="alert" className="notice-error rounded-xl p-4">{error || 'Poll not found.'}</p><button className="button-secondary mt-4" onClick={() => router.push('/dashboard')}>Back to polls</button></div>;

  const freeTextQuestions = poll.questions.filter((question) => question.type === 'short_text' || question.type === 'long_text');
  const canRequestAnalysis = !!user && (user.id === poll.user_id || ['owner', 'admin'].includes(workspace?.role ?? ''));
  const analysisAllowed = poll.ai_analysis_enabled && canRequestAnalysis && freeTextQuestions.length > 0 && responses.some((response) => freeTextQuestions.some((question) => typeof response.answers[question.id] === 'string' && String(response.answers[question.id]).trim()));

  return <div className="mx-auto max-w-5xl px-4 py-8 sm:px-8">
    <Link href={`/dashboard/editor/${poll.id}`} className="inline-flex min-h-11 items-center gap-2 text-sm font-medium text-[var(--muted)] hover:text-[var(--text)]"><ArrowLeft className="h-4 w-4" /> Back to poll</Link>
    <header className="mt-5 flex flex-col gap-4 border-b border-[var(--border)] pb-6 sm:flex-row sm:items-end sm:justify-between">
      <div><p className="text-sm text-[var(--muted)]">Poll responses</p><h1 className="mt-1 text-3xl font-semibold tracking-tight text-[var(--text)]">{poll.title}</h1><p className="mt-2 text-sm text-[var(--muted)]">{responseCount.toLocaleString()} responses · {poll.questions.length} questions</p></div>
      <div className="flex flex-wrap gap-2"><button onClick={downloadCsv} disabled={!responses.length} className="button-secondary"><Download className="h-4 w-4" /> Export CSV</button>{analysisAllowed && <button onClick={() => void analyze()} disabled={analyzing} className="button-primary"><Sparkles className="h-4 w-4" />{analyzing ? 'Reviewing text…' : 'Analyze text with AI'}</button>}</div>
    </header>

    {poll.ai_analysis_enabled && <p className="mt-4 rounded-xl border border-[var(--border)] bg-[var(--surface)] p-4 text-sm text-[var(--muted)]">AI analysis is enabled for this poll. It runs only when the poll creator or a workspace owner/admin requests it. It includes typed answers only, excludes respondent identities, and is not saved.</p>}
    {analysisError && <p role="alert" className="notice-error mt-4 rounded-xl p-4 text-sm">{analysisError}</p>}
    {analysis && <section aria-labelledby="analysis-title" className="mt-5 space-y-5 rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-5 sm:p-7"><div><p className="eyebrow">AI assisted, based on text responses</p><h2 id="analysis-title" className="mt-1 text-xl font-semibold text-[var(--text)]">What people are saying</h2><p className="mt-3 leading-7 text-[var(--text)]">{analysis.summary}</p><p className="mt-3 text-xs text-[var(--muted)]">Reviewed {analysisScope?.answers ?? 0} text answers from up to {analysisScope?.responses ?? 0} recent responses.</p></div>{analysis.themes?.length > 0 && <div><h3 className="font-semibold text-[var(--text)]">Themes</h3><ul className="mt-3 grid gap-3 sm:grid-cols-2">{analysis.themes.map((theme, index) => <li key={`${theme.label}-${index}`} className="rounded-xl bg-[var(--surface-subtle)] p-4"><p className="font-medium text-[var(--text)]">{theme.label}</p><p className="mt-1 text-sm text-[var(--muted)]">{theme.description}</p></li>)}</ul></div>}{analysis.patterns?.length > 0 && <div><h3 className="font-semibold text-[var(--text)]">Patterns to consider</h3><ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-[var(--muted)]">{analysis.patterns.map((item, index) => <li key={index}>{item}</li>)}</ul></div>}{analysis.suggested_actions?.length > 0 && <div><h3 className="font-semibold text-[var(--text)]">Possible next steps</h3><ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-[var(--muted)]">{analysis.suggested_actions.map((item, index) => <li key={index}>{item}</li>)}</ul></div>}<p className="text-xs text-[var(--muted)]">{analysis.limitations} Treat this as a starting point and review the responses directly.</p></section>}

    {responses.length === 0 ? <section className="mt-8 rounded-2xl border border-dashed border-[var(--line)] bg-[var(--surface)] px-6 py-14 text-center"><MessageSquareText className="mx-auto h-9 w-9 text-[var(--muted)]" /><h2 className="mt-4 text-lg font-semibold text-[var(--text)]">No responses yet</h2><p className="mt-1 text-sm text-[var(--muted)]">Once people respond, summaries and individual answers will appear here.</p></section> : <div className="mt-8 space-y-8">{responseCount > responses.length && <p className="rounded-xl bg-[var(--surface-subtle)] px-4 py-3 text-sm text-[var(--muted)]">Showing {responses.length.toLocaleString()} of {responseCount.toLocaleString()} responses. Summaries and exports include the responses loaded so far.</p>}{poll.questions.map((question: Question, index) => {
      const values = responses.map((response) => response.answers[question.id]).filter((answer) => answer !== undefined && answer !== null && answer !== '' && (!Array.isArray(answer) || answer.length > 0));
      const counts = new Map<string, number>();
      values.forEach((answer) => (Array.isArray(answer) ? answer : [answer]).forEach((value) => counts.set(String(value), (counts.get(String(value)) ?? 0) + 1)));
      const chartable = ['multiple_choice', 'checkbox', 'dropdown', 'rating'].includes(question.type);
      return <section key={question.id} className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 sm:p-7"><div className="flex items-start justify-between gap-4"><div><p className="text-xs font-medium uppercase tracking-wider text-[var(--muted)]">Question {index + 1}</p><h2 className="mt-1 text-lg font-semibold text-[var(--text)]">{question.title}</h2></div><span className="shrink-0 rounded-full bg-[var(--surface-subtle)] px-3 py-1 text-xs font-medium text-[var(--muted)]">{values.length} answered</span></div>{chartable ? <div className="mt-5 space-y-3">{(question.type === 'rating' ? Array.from({ length: (question.max_rating ?? 5) - (question.min_rating ?? 1) + 1 }, (_, i) => String(i + (question.min_rating ?? 1))) : question.options?.map((option) => option.text) ?? []).map((label) => { const count = counts.get(label) ?? 0; const width = values.length ? Math.round((count / values.length) * 100) : 0; return <div key={label}><div className="mb-1 flex justify-between gap-3 text-sm"><span className="text-[var(--text)]">{label}</span><span className="text-[var(--muted)]">{count} · {width}%</span></div><div className="h-2 overflow-hidden rounded-full bg-[var(--surface-subtle)]"><div className="h-full rounded-full bg-[var(--brand)]" style={{ width: `${width}%` }} /></div></div>; })}</div> : <div className="mt-5 space-y-2">{values.length ? values.map((answer, responseIndex) => <blockquote key={responseIndex} className="rounded-xl bg-[var(--surface-subtle)] px-4 py-3 text-sm text-[var(--text)]">{showAnswer(answer)}</blockquote>) : <p className="text-sm text-[var(--muted)]">No answers yet.</p>}</div>}</section>;
    })}</div>}
    {responseCount > responses.length && <div className="mt-6 text-center"><button type="button" onClick={() => void loadMore()} disabled={loadingMore} className="button-secondary">{loadingMore ? 'Loading responses…' : `Load next ${Math.min(1000, responseCount - responses.length).toLocaleString()} responses`}</button>{loadMoreError && <p role="alert" className="mt-3 text-sm text-[var(--danger)]">{loadMoreError}</p>}</div>}
    <p className="mt-7 flex items-center gap-2 text-xs text-[var(--muted)]"><AlertCircle className="h-4 w-4" /> Results may contain sensitive information. Share exports only with people who need access.</p>
  </div>;
}
