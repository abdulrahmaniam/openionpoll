import { NextRequest } from 'next/server';
import { getSupabaseAdmin, supabasePublic } from '@/lib/supabase-admin';
import { readBoundedJson } from '@/lib/http';

async function authenticate(request: NextRequest) {
  const bearer = request.headers.get('authorization');
  const token = bearer?.startsWith('Bearer ') ? bearer.slice(7) : null;
  if (!token) return null;
  const { data, error } = await supabasePublic.auth.getUser(token);
  return error ? null : data.user;
}

async function canManage(admin: ReturnType<typeof getSupabaseAdmin>, workspaceId: string, userId: string) {
  const { data } = await admin.from('workspace_members').select('role').eq('workspace_id', workspaceId).eq('user_id', userId).maybeSingle();
  return data && ['owner', 'admin'].includes(data.role);
}

export async function GET(request: NextRequest) {
  const user = await authenticate(request);
  if (!user) return Response.json({ error: 'Sign in to view teammates.' }, { status: 401 });
  const workspaceId = request.nextUrl.searchParams.get('workspace_id');
  if (!workspaceId || workspaceId.length > 64) return Response.json({ error: 'Choose a workspace.' }, { status: 400 });
  const admin = getSupabaseAdmin();
  if (!await canManage(admin, workspaceId, user.id)) return Response.json({ error: 'Only workspace owners and admins can manage teammates.' }, { status: 403 });

  const [{ data: rows, error: memberError }, { data: invites, error: inviteError }] = await Promise.all([
    admin.from('workspace_members').select('user_id, role, joined_at').eq('workspace_id', workspaceId).order('joined_at'),
    admin.from('workspace_invites').select('id, email, role, expires_at, accepted_at').eq('workspace_id', workspaceId).is('accepted_at', null).gt('expires_at', new Date().toISOString()).order('created_at', { ascending: false }),
  ]);
  if (memberError || inviteError) return Response.json({ error: 'Workspace members could not be loaded.' }, { status: 500 });

  const members = await Promise.all((rows ?? []).map(async (row) => {
    const { data } = await admin.auth.admin.getUserById(row.user_id);
    return { id: row.user_id, email: data.user?.email ?? 'Workspace member', role: row.role, joined_at: row.joined_at };
  }));
  return Response.json({ members, invitations: invites ?? [] }, { headers: { 'Cache-Control': 'no-store' } });
}

export async function DELETE(request: NextRequest) {
  const user = await authenticate(request);
  if (!user) return Response.json({ error: 'Sign in to remove a teammate.' }, { status: 401 });
  const parsed = await readBoundedJson(request, 2_000);
  if (!parsed.ok) return Response.json({ error: parsed.reason === 'too_large' ? 'The request is too large.' : 'The request was not valid JSON.' }, { status: parsed.reason === 'too_large' ? 413 : 400 });
  const body = parsed.value;
  const payload = body && typeof body === 'object' ? body as Record<string, unknown> : {};
  if (typeof payload.workspace_id !== 'string' || typeof payload.user_id !== 'string') return Response.json({ error: 'Choose a teammate to remove.' }, { status: 400 });
  const admin = getSupabaseAdmin();
  if (!await canManage(admin, payload.workspace_id, user.id)) return Response.json({ error: 'Only workspace owners and admins can manage teammates.' }, { status: 403 });
  if (payload.user_id === user.id) return Response.json({ error: 'You cannot remove yourself from this workspace.' }, { status: 400 });

  const { data: target } = await admin.from('workspace_members').select('role').eq('workspace_id', payload.workspace_id).eq('user_id', payload.user_id).maybeSingle();
  if (!target || target.role === 'owner') return Response.json({ error: 'That workspace owner cannot be removed here.' }, { status: 403 });
  const { error } = await admin.from('workspace_members').delete().eq('workspace_id', payload.workspace_id).eq('user_id', payload.user_id);
  if (error) {
    console.error('Workspace member removal failed:', error);
    return Response.json({ error: 'The teammate could not be removed.' }, { status: 500 });
  }
  return Response.json({ ok: true });
}
