'use client';

import { useCallback, useEffect, useState } from 'react';
import { Clipboard, LoaderCircle, Plus, ShieldCheck, Trash2, Users } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { useWorkspace } from '@/contexts/WorkspaceContext';
import { supabase } from '@/lib/supabase';

interface WorkspaceMember {
  id: string;
  email: string;
  role: string;
  joined_at: string;
}

interface WorkspaceInvitation {
  id: string;
  email: string;
  role: string;
  expires_at: string;
}

export default function SettingsPage() {
  const { user } = useAuth();
  const { workspaces, workspace, refresh, setWorkspaceId } = useWorkspace();
  const [workspaceNameDraft, setWorkspaceNameDraft] = useState<{ id: string; value: string } | null>(null);
  const workspaceName = workspaceNameDraft && workspaceNameDraft.id === workspace?.id ? workspaceNameDraft.value : workspace?.name ?? '';
  const [newWorkspaceName, setNewWorkspaceName] = useState('');
  const [inviteEmail, setInviteEmail] = useState('');
  const [inviteRole, setInviteRole] = useState<'admin' | 'editor' | 'analyst'>('editor');
  const [members, setMembers] = useState<WorkspaceMember[]>([]);
  const [invitations, setInvitations] = useState<WorkspaceInvitation[]>([]);
  const [inviteUrl, setInviteUrl] = useState('');
  const [isLoadingMembers, setIsLoadingMembers] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const canManage = workspace ? ['owner', 'admin'].includes(workspace.role) : false;

  const loadMembers = useCallback(async () => {
    if (!workspace || !canManage) return;
    try {
      const { data } = await supabase.auth.getSession();
      setIsLoadingMembers(true);
      const response = await fetch(`/api/workspaces/members?workspace_id=${encodeURIComponent(workspace.id)}`, {
        headers: data.session?.access_token ? { Authorization: `Bearer ${data.session.access_token}` } : {},
        cache: 'no-store',
      });
      const payload = await response.json() as { members?: WorkspaceMember[]; invitations?: WorkspaceInvitation[]; error?: string };
      if (!response.ok) throw new Error(payload.error || 'Teammates could not be loaded.');
      setMembers(payload.members ?? []);
      setInvitations(payload.invitations ?? []);
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'Teammates could not be loaded.');
    } finally {
      setIsLoadingMembers(false);
    }
  }, [canManage, workspace]);

  useEffect(() => { void Promise.resolve().then(loadMembers); }, [loadMembers]);

  const saveWorkspaceName = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!workspace || !canManage) return;
    setIsSaving(true);
    setMessage(null);
    setError(null);
    const { error: saveError } = await supabase.from('workspaces').update({ name: workspaceName.trim() }).eq('id', workspace.id);
    if (saveError) setError('Workspace name could not be saved. Please try again.');
    else {
      setMessage('Workspace details saved.');
      await refresh();
    }
    setIsSaving(false);
  };

  const createWorkspace = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!newWorkspaceName.trim()) return;
    setIsSaving(true);
    setMessage(null);
    setError(null);
    try {
      const { data } = await supabase.auth.getSession();
      const response = await fetch('/api/workspaces', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...(data.session?.access_token ? { Authorization: `Bearer ${data.session.access_token}` } : {}) },
        body: JSON.stringify({ name: newWorkspaceName.trim() }),
      });
      const payload = await response.json() as { workspace?: { id: string }; error?: string };
      if (!response.ok || !payload.workspace) throw new Error(payload.error || 'Workspace could not be created.');
      await refresh();
      setWorkspaceId(payload.workspace.id);
      setNewWorkspaceName('');
      setMessage('Workspace created. Invite teammates to start sharing polls.');
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'Workspace could not be created.');
    } finally {
      setIsSaving(false);
    }
  };

  const invite = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!workspace) return;
    setIsSaving(true);
    setError(null);
    setMessage(null);
    try {
      const { data } = await supabase.auth.getSession();
      const response = await fetch('/api/workspaces/invite', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...(data.session?.access_token ? { Authorization: `Bearer ${data.session.access_token}` } : {}) },
        body: JSON.stringify({ workspace_id: workspace.id, email: inviteEmail, role: inviteRole }),
      });
      const payload = await response.json() as { invite_url?: string; error?: string };
      if (!response.ok || !payload.invite_url) throw new Error(payload.error || 'The invitation could not be created.');
      setInviteUrl(payload.invite_url);
      setInviteEmail('');
      setMessage('Invitation link created. Copy it and send it to your teammate.');
      await loadMembers();
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'The invitation could not be created.');
    } finally {
      setIsSaving(false);
    }
  };

  const removeMember = async (member: WorkspaceMember) => {
    if (!workspace || !window.confirm(`Remove ${member.email} from ${workspace.name}?`)) return;
    setError(null);
    try {
      const { data } = await supabase.auth.getSession();
      const response = await fetch('/api/workspaces/members', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json', ...(data.session?.access_token ? { Authorization: `Bearer ${data.session.access_token}` } : {}) },
        body: JSON.stringify({ workspace_id: workspace.id, user_id: member.id }),
      });
      const payload = await response.json() as { error?: string };
      if (!response.ok) throw new Error(payload.error || 'The teammate could not be removed.');
      setMembers((current) => current.filter((item) => item.id !== member.id));
      setMessage('Teammate removed from the workspace.');
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'The teammate could not be removed.');
    }
  };

  const copyInvite = async () => {
    try {
      await navigator.clipboard.writeText(inviteUrl);
      setMessage('Invitation link copied.');
    } catch {
      setError('Clipboard access was blocked. Select and copy the invitation link.');
    }
  };

  return (
    <div className="mx-auto max-w-4xl">
      <header className="mb-8">
        <h1 className="text-3xl font-bold tracking-[-.035em]">Workspace settings</h1>
        <p className="mt-2 text-sm text-muted">Manage your organization, teammates, and access.</p>
      </header>

      {(message || error) && <p role={error ? 'alert' : 'status'} className={`mb-5 rounded-lg border px-4 py-3 text-sm ${error ? 'border-red-500/30 bg-red-500/10 text-[var(--danger)]' : 'border-emerald-500/30 bg-emerald-500/10 text-[var(--ink)]'}`}>{error || message}</p>}

      <section className="surface rounded-xl p-5 sm:p-6">
        <div className="mb-5 flex items-start gap-3"><span className="grid h-10 w-10 place-items-center rounded-lg bg-[var(--brand-soft)] text-[var(--brand-strong)]"><ShieldCheck aria-hidden className="h-5 w-5" /></span><div><h2 className="font-semibold">Organization workspace</h2><p className="mt-1 text-sm text-muted">Polls and teammates are scoped to the selected workspace.</p></div></div>
        <form onSubmit={saveWorkspaceName} className="flex flex-col gap-3 sm:flex-row sm:items-end">
          <div className="flex-1"><label htmlFor="workspace-name" className="field-label">Workspace name</label><input id="workspace-name" value={workspaceName} onChange={(event) => workspace && setWorkspaceNameDraft({ id: workspace.id, value: event.target.value })} maxLength={120} disabled={!canManage} className="field disabled:opacity-70" /></div>
          {canManage && <button type="submit" disabled={isSaving || !workspaceName.trim() || workspaceName.trim() === workspace?.name} className="button-secondary">Save changes</button>}
        </form>
        <p className="mt-3 text-xs text-muted">Your account: {user?.email} <span aria-hidden>·</span> Your role: <span className="capitalize">{workspace?.role ?? 'loading'}</span></p>
      </section>

      {canManage && <section className="surface mt-5 rounded-xl p-5 sm:p-6">
        <div className="mb-5 flex items-start gap-3"><span className="grid h-10 w-10 place-items-center rounded-lg bg-[var(--brand-soft)] text-[var(--brand-strong)]"><Users aria-hidden className="h-5 w-5" /></span><div><h2 className="font-semibold">Teammates</h2><p className="mt-1 text-sm text-muted">Invite colleagues with access that matches their role.</p></div></div>

        <form onSubmit={invite} className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_160px_auto] sm:items-end">
          <div><label htmlFor="invite-email" className="field-label">Work email</label><input id="invite-email" type="email" required autoComplete="email" value={inviteEmail} onChange={(event) => setInviteEmail(event.target.value)} placeholder="colleague@organization.org" className="field" /></div>
          <div><label htmlFor="invite-role" className="field-label">Access</label><select id="invite-role" value={inviteRole} onChange={(event) => setInviteRole(event.target.value as typeof inviteRole)} className="field"><option value="admin">Admin</option><option value="editor">Editor</option><option value="analyst">Analyst</option></select></div>
          <button type="submit" disabled={isSaving || !inviteEmail.trim()} className="button-primary"><Plus aria-hidden className="h-4 w-4" /> Create invite</button>
        </form>

        {inviteUrl && <div className="mt-4 rounded-lg border border-[var(--line)] bg-[var(--surface-subtle)] p-3"><label htmlFor="invite-url" className="field-label">Share this invitation link</label><div className="flex gap-2"><input id="invite-url" readOnly value={inviteUrl} className="field min-w-0" /><button type="button" onClick={() => void copyInvite()} className="button-secondary shrink-0" aria-label="Copy invitation link"><Clipboard aria-hidden className="h-4 w-4" /><span className="hidden sm:inline">Copy link</span></button></div><p className="mt-2 text-xs text-muted">It expires in seven days and can be accepted only by the invited email address.</p></div>}

        <div className="mt-7 border-t border-[var(--line)] pt-5">
          <div className="mb-3 flex items-center justify-between"><h3 className="text-sm font-semibold">Current members</h3>{isLoadingMembers && <LoaderCircle aria-label="Loading members" className="h-4 w-4 animate-spin text-muted" />}</div>
          <ul className="divide-y divide-[var(--line)]">
            {members.map((member) => <li key={member.id} className="flex items-center gap-3 py-3"><span aria-hidden className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-[var(--surface-subtle)] text-sm font-semibold">{member.email.charAt(0).toUpperCase()}</span><span className="min-w-0 flex-1"><span className="block truncate text-sm font-medium">{member.email}</span><span className="text-xs capitalize text-muted">{member.role}</span></span>{member.id !== user?.id && member.role !== 'owner' && <button type="button" onClick={() => void removeMember(member)} aria-label={`Remove ${member.email}`} className="grid h-11 w-11 place-items-center rounded-lg text-muted hover:bg-red-500/10 hover:text-[var(--danger)]"><Trash2 aria-hidden className="h-4 w-4" /></button>}</li>)}
          </ul>
          {invitations.length > 0 && <div className="mt-5"><h3 className="mb-2 text-sm font-semibold">Pending invitations</h3><ul className="divide-y divide-[var(--line)]">{invitations.map((invite) => <li key={invite.id} className="flex items-center justify-between gap-3 py-2 text-sm"><span className="truncate">{invite.email}</span><span className="shrink-0 text-xs capitalize text-muted">{invite.role}</span></li>)}</ul></div>}
        </div>
      </section>}

      <section className="surface mt-5 rounded-xl p-5 sm:p-6">
        <h2 className="font-semibold">Create another workspace</h2>
        <p className="mt-1 text-sm text-muted">Keep polls for separate departments or organizations apart.</p>
        <form onSubmit={createWorkspace} className="mt-4 flex flex-col gap-3 sm:flex-row">
          <label htmlFor="new-workspace-name" className="sr-only">New workspace name</label>
          <input id="new-workspace-name" value={newWorkspaceName} onChange={(event) => setNewWorkspaceName(event.target.value)} maxLength={120} placeholder="For example, Customer Research" className="field flex-1" />
          <button type="submit" disabled={isSaving || newWorkspaceName.trim().length < 2} className="button-secondary"><Plus aria-hidden className="h-4 w-4" /> Create workspace</button>
        </form>
        {workspaces.length > 1 && <p className="mt-3 text-xs text-muted">You can switch between {workspaces.length} workspaces from the sidebar.</p>}
      </section>
    </div>
  );
}
