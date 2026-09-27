'use client';

import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/lib/supabase';

export interface WorkspaceSummary {
  id: string;
  name: string;
  slug: string;
  role: 'owner' | 'admin' | 'editor' | 'analyst';
}

interface WorkspaceContextValue {
  workspaces: WorkspaceSummary[];
  workspace: WorkspaceSummary | null;
  isLoading: boolean;
  error: string | null;
  setWorkspaceId: (id: string) => void;
  refresh: () => Promise<void>;
}

const WorkspaceContext = createContext<WorkspaceContextValue | null>(null);
const STORAGE_KEY = 'opinionpoll-workspace';

export function WorkspaceProvider({ children }: { children: ReactNode }) {
  const { user, isLoading: authLoading } = useAuth();
  const [workspaces, setWorkspaces] = useState<WorkspaceSummary[]>([]);
  const [workspaceId, setWorkspaceIdState] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    if (!user) {
      setWorkspaces([]);
      setWorkspaceIdState('');
      setError(null);
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    const { data, error: queryError } = await supabase
      .from('workspace_members')
      .select('role, workspace:workspaces(id, name, slug)')
      .eq('user_id', user.id)
      .order('joined_at', { ascending: true });

    if (queryError) {
      setError('Your workspace could not be loaded. Check that the latest OpinionPoll database migration has been applied.');
      setWorkspaces([]);
      setIsLoading(false);
      return;
    }

    const memberships = (data ?? []).flatMap((row) => {
      const related = row.workspace as unknown as { id: string; name: string; slug: string } | null;
      return related ? [{ ...related, role: row.role as WorkspaceSummary['role'] }] : [];
    });
    setWorkspaces(memberships);
    setError(memberships.length ? null : 'No workspace is linked to this account yet.');

    let preferred = '';
    try {
      preferred = window.localStorage.getItem(STORAGE_KEY) ?? '';
    } catch {
      preferred = '';
    }
    setWorkspaceIdState(memberships.some((workspace) => workspace.id === preferred) ? preferred : memberships[0]?.id ?? '');
    setIsLoading(false);
  }, [user]);

  useEffect(() => {
    if (!authLoading) void Promise.resolve().then(refresh);
  }, [authLoading, refresh]);

  const setWorkspaceId = (id: string) => {
    setWorkspaceIdState(id);
    try {
      window.localStorage.setItem(STORAGE_KEY, id);
    } catch {
      // The in-memory selection still works when storage is unavailable.
    }
  };

  const workspace = useMemo(
    () => workspaces.find((item) => item.id === workspaceId) ?? null,
    [workspaces, workspaceId]
  );

  return (
    <WorkspaceContext.Provider value={{ workspaces, workspace, isLoading, error, setWorkspaceId, refresh }}>
      {children}
    </WorkspaceContext.Provider>
  );
}

export function useWorkspace() {
  const value = useContext(WorkspaceContext);
  if (!value) throw new Error('useWorkspace must be used inside WorkspaceProvider.');
  return value;
}
