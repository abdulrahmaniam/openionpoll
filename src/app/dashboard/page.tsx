'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { BarChart3, CirclePlus, LoaderCircle, Search, Sparkles } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { useWorkspace } from '@/contexts/WorkspaceContext';
import { supabase } from '@/lib/supabase';
import AiCreatorModal, { type GeneratedPoll } from '@/components/modals/AiCreatorModal';
import type { Form, Question } from '@/types/form';
import { cn } from '@/lib/cn';

type PollFilter = 'all' | Form['status'];

function StatusBadge({ status }: { status: Form['status'] }) {
  const label = status === 'open' ? 'Open' : status === 'closed' ? 'Ended' : 'Draft';
  return <span className={cn('inline-flex min-h-7 items-center rounded-full px-2.5 text-xs font-semibold', status === 'open' ? 'bg-[var(--brand-soft)] text-[var(--brand-strong)]' : status === 'closed' ? 'bg-[var(--surface-subtle)] text-[var(--muted)]' : 'bg-amber-100 text-amber-900 dark:bg-amber-900/30 dark:text-amber-200')}>{label}</span>;
}

export default function DashboardPage() {
  const { user } = useAuth();
  const { workspace, isLoading: workspaceLoading } = useWorkspace();
  const router = useRouter();
  const [polls, setPolls] = useState<Form[]>([]);
  const [totalPolls, setTotalPolls] = useState(0);
  const [statusTotals, setStatusTotals] = useState({ open: 0, draft: 0, closed: 0 });
  const [loadingMore, setLoadingMore] = useState(false);
  const [loadMoreError, setLoadMoreError] = useState<string | null>(null);
  const [loadedWorkspaceId, setLoadedWorkspaceId] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isCreating, setIsCreating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<PollFilter>('all');
  const [aiOpen, setAiOpen] = useState(false);

  const loadPolls = useCallback(async () => {
    if (!user || !workspace) {
      return;
    }
    setIsLoading(true);
    const [pollPage, openCount, draftCount, closedCount] = await Promise.all([
      supabase.from('forms').select('id, user_id, workspace_id, title, description, response_mode, limit_one_response, questions, status, ai_analysis_enabled, created_at', { count: 'exact' }).eq('workspace_id', workspace.id).order('created_at', { ascending: false }).order('id', { ascending: false }).range(0, 99),
      supabase.from('forms').select('id', { count: 'exact', head: true }).eq('workspace_id', workspace.id).eq('status', 'open'),
      supabase.from('forms').select('id', { count: 'exact', head: true }).eq('workspace_id', workspace.id).eq('status', 'draft'),
      supabase.from('forms').select('id', { count: 'exact', head: true }).eq('workspace_id', workspace.id).eq('status', 'closed'),
    ]);
    setError(null);
    if (pollPage.error || openCount.error || draftCount.error || closedCount.error) {
      console.error('Poll list load failed:', pollPage.error ?? openCount.error ?? draftCount.error ?? closedCount.error);
      setError('Polls could not be loaded. Refresh the page to try again.');
      setPolls([]);
    } else {
      setPolls((pollPage.data ?? []) as Form[]);
      setTotalPolls(pollPage.count ?? 0);
      setStatusTotals({ open: openCount.count ?? 0, draft: draftCount.count ?? 0, closed: closedCount.count ?? 0 });
    }
    setIsLoading(false);
    setLoadedWorkspaceId(workspace.id);
  }, [user, workspace]);

  useEffect(() => { void Promise.resolve().then(loadPolls); }, [loadPolls]);

  const loadMorePolls = async () => {
    if (!workspace || loadingMore || polls.length >= totalPolls) return;
    setLoadingMore(true); setLoadMoreError(null);
    const { data, error: pageError } = await supabase.from('forms')
      .select('id, user_id, workspace_id, title, description, response_mode, limit_one_response, questions, status, ai_analysis_enabled, created_at')
      .eq('workspace_id', workspace.id)
      .order('created_at', { ascending: false }).order('id', { ascending: false })
      .range(polls.length, polls.length + 99);
    if (pageError) setLoadMoreError('More polls could not be loaded. Try again.');
    else setPolls((current) => {
      const seen = new Set(current.map((poll) => poll.id));
      return [...current, ...((data ?? []) as Form[]).filter((poll) => !seen.has(poll.id))];
    });
    setLoadingMore(false);
  };

  const canCreate = workspace ? ['owner', 'admin', 'editor'].includes(workspace.role) : false;
  const totals = useMemo(() => ({
    all: totalPolls,
    ...statusTotals,
  }), [statusTotals, totalPolls]);
  const visiblePolls = useMemo(() => polls.filter((poll) => {
    const matchesStatus = filter === 'all' || poll.status === filter;
    const matchesQuery = `${poll.title} ${poll.description ?? ''}`.toLowerCase().includes(query.trim().toLowerCase());
    return matchesStatus && matchesQuery;
  }), [filter, polls, query]);

  const createPoll = async (draft?: GeneratedPoll) => {
    if (!user || !workspace) {
      setError('Choose a workspace before creating a poll.');
      return;
    }
    setIsCreating(true);
    setError(null);
    try {
      const { data, error: createError } = await supabase
        .from('forms')
        .insert({
          user_id: user.id,
          workspace_id: workspace.id,
          title: draft?.title || 'Untitled poll',
          description: draft?.description || '',
          response_mode: 'anonymous',
          limit_one_response: false,
          questions: draft?.questions || [],
          status: 'draft',
          ai_analysis_enabled: false,
        })
        .select('id')
        .single();
      if (createError || !data) throw new Error('The poll could not be created. Check your connection and try again.');
      router.push(`/dashboard/editor/${data.id}`);
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'The poll could not be created. Try again.');
    } finally {
      setIsCreating(false);
    }
  };

  return (
    <>
      <div className="mb-8 flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-[-.035em] sm:text-[2.1rem]">Polls</h1>
          <p className="mt-2 text-sm text-muted">Create, share, and learn from your organization&apos;s polls.</p>
        </div>
        {canCreate && <div className="flex flex-wrap gap-2">
          <button type="button" onClick={() => setAiOpen(true)} disabled={isCreating || workspaceLoading} className="button-secondary"><Sparkles aria-hidden className="h-4 w-4 text-[var(--brand)]" /> Draft with AI</button>
          <button type="button" onClick={() => void createPoll()} disabled={isCreating || workspaceLoading} className="button-primary"><CirclePlus aria-hidden className="h-4 w-4" /> Start a poll</button>
        </div>}
      </div>

      {error && <p role="alert" className="mb-5 rounded-lg border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-[var(--danger)]">{error}</p>}

      <section aria-label="Poll overview" className="mb-7 grid grid-cols-2 gap-3 lg:grid-cols-4">
        {([
          ['All polls', totals.all], ['Open', totals.open], ['Drafts', totals.draft], ['Ended', totals.closed],
        ] as const).map(([label, value]) => <div key={label} className="surface rounded-xl p-4 sm:p-5"><p className="text-sm text-muted">{label}</p><p className="mt-2 text-2xl font-bold tabular-nums">{value}</p></div>)}
      </section>

      <section aria-labelledby="poll-list-title" className="surface overflow-hidden rounded-xl">
        <div className="flex flex-col gap-4 border-b border-[var(--line)] p-4 sm:flex-row sm:items-center sm:justify-between sm:px-5">
          <div>
            <h2 id="poll-list-title" className="text-base font-semibold">Workspace polls</h2>
            <p className="mt-1 text-sm text-muted">{workspace?.name ?? 'Current workspace'}{totalPolls > polls.length ? ` · Showing ${polls.length} of ${totalPolls} polls; search and filters cover loaded polls` : ''}</p>
          </div>
          <label className="relative block w-full sm:max-w-xs">
            <span className="sr-only">Search polls</span>
            <Search aria-hidden className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
            <input className="field pl-9" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search polls" />
          </label>
        </div>

        <div className="flex gap-1 overflow-x-auto border-b border-[var(--line)] px-3 py-2" role="group" aria-label="Filter polls">
          {(['all', 'open', 'draft', 'closed'] as const).map((item) => <button key={item} type="button" aria-pressed={filter === item} onClick={() => setFilter(item)} className={cn('min-h-11 shrink-0 rounded-md px-3 text-sm font-medium capitalize', filter === item ? 'bg-[var(--brand-soft)] text-[var(--brand-strong)]' : 'text-muted hover:bg-[var(--surface-subtle)]')}>{item === 'all' ? 'All polls' : item === 'closed' ? 'Ended' : item}</button>)}
        </div>

        {workspaceLoading || (!!workspace && (isLoading || loadedWorkspaceId !== workspace.id)) ? <div className="flex min-h-40 items-center justify-center"><LoaderCircle aria-label="Loading polls" className="h-6 w-6 animate-spin text-[var(--brand)]" /></div> : visiblePolls.length ? (
          <ul className="divide-y divide-[var(--line)]">
            {visiblePolls.map((poll) => <li key={poll.id} className="grid gap-3 px-4 py-4 sm:grid-cols-[minmax(0,1fr)_auto_auto] sm:items-center sm:px-5">
              <div className="min-w-0">
                <Link href={`/dashboard/editor/${poll.id}`} className="block truncate font-semibold hover:text-[var(--brand-strong)]">{poll.title || 'Untitled poll'}</Link>
                <p className="mt-1 text-sm text-muted">{(poll.questions as Question[] | undefined)?.length ?? 0} questions <span aria-hidden>·</span> Created {new Date(poll.created_at).toLocaleDateString()}</p>
              </div>
              <StatusBadge status={poll.status} />
              <div className="flex gap-2">
                <Link href={`/dashboard/editor/${poll.id}`} className="button-secondary px-3 text-sm">Edit</Link>
                <Link href={`/dashboard/responses/${poll.id}`} className="button-secondary px-3 text-sm"><BarChart3 aria-hidden className="h-4 w-4" /> Results</Link>
              </div>
            </li>)}
          </ul>
        ) : polls.length ? <div className="px-6 py-12 text-center"><h3 className="font-semibold">No matching polls</h3><p className="mt-1 text-sm text-muted">Change the search or choose another status.</p></div> : (
          <div className="mx-auto max-w-lg px-6 py-14 text-center">
            <span className="mx-auto grid h-12 w-12 place-items-center rounded-xl bg-[var(--brand-soft)] text-[var(--brand-strong)]"><BarChart3 aria-hidden className="h-6 w-6" /></span>
            <h3 className="mt-5 text-lg font-semibold">Start listening to your community</h3>
            <p className="mt-2 text-sm leading-6 text-muted">Create a poll for your team, customers, or members. Review every AI suggestion before it becomes a draft.</p>
            {canCreate && <div className="mt-6 flex flex-wrap justify-center gap-2"><button type="button" onClick={() => setAiOpen(true)} className="button-secondary"><Sparkles aria-hidden className="h-4 w-4" /> Draft with AI</button><button type="button" onClick={() => void createPoll()} className="button-primary"><CirclePlus aria-hidden className="h-4 w-4" /> Start a poll</button></div>}
          </div>
        )}
        {totalPolls > polls.length && <div className="border-t border-[var(--line)] px-4 py-4 text-center"><button type="button" onClick={() => void loadMorePolls()} disabled={loadingMore} className="button-secondary">{loadingMore ? 'Loading polls…' : `Load next ${Math.min(100, totalPolls - polls.length)} polls`}</button>{loadMoreError && <p role="alert" className="mt-3 text-sm text-[var(--danger)]">{loadMoreError}</p>}</div>}
      </section>

      <AiCreatorModal open={aiOpen} workspaceId={workspace?.id ?? ''} onClose={() => setAiOpen(false)} onUseDraft={(draft) => createPoll(draft)} />
    </>
  );
}
