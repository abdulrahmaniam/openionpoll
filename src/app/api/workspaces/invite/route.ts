import { createHash, randomBytes } from 'node:crypto';
import { NextRequest } from 'next/server';
import { getSupabaseAdmin, supabasePublic } from '@/lib/supabase-admin';
import { readBoundedJson } from '@/lib/http';

export async function POST(request: NextRequest) {
  const bearer = request.headers.get('authorization');
  const token = bearer?.startsWith('Bearer ') ? bearer.slice(7) : null;
  if (!token) return Response.json({ error: 'Sign in to invite a teammate.' }, { status: 401 });
  const { data: authData, error: authError } = await supabasePublic.auth.getUser(token);
  const user = authData.user;
  if (authError || !user) return Response.json({ error: 'Your session has expired. Sign in again.' }, { status: 401 });

  const parsed = await readBoundedJson(request, 4_000);
  if (!parsed.ok) return Response.json({ error: parsed.reason === 'too_large' ? 'The request is too large.' : 'The request was not valid JSON.' }, { status: parsed.reason === 'too_large' ? 413 : 400 });
  const payload = parsed.value;

  const input = payload && typeof payload === 'object' ? payload as Record<string, unknown> : {};
  const workspaceId = input.workspace_id;
  const email = typeof input.email === 'string' ? input.email.trim().toLowerCase() : '';
  const role = input.role;
  if (typeof workspaceId !== 'string' || !/^[\w.+-]+@[\w.-]+\.[A-Za-z]{2,}$/.test(email) || !['admin', 'editor', 'analyst'].includes(String(role))) {
    return Response.json({ error: 'Enter a valid email and workspace role.' }, { status: 400 });
  }

  const admin = getSupabaseAdmin();
  const { data: membership } = await admin
    .from('workspace_members')
    .select('role')
    .eq('workspace_id', workspaceId)
    .eq('user_id', user.id)
    .maybeSingle();
  if (!membership || !['owner', 'admin'].includes(membership.role)) {
    return Response.json({ error: 'Only workspace owners and admins can invite teammates.' }, { status: 403 });
  }

  const secret = randomBytes(32).toString('base64url');
  const tokenHash = createHash('sha256').update(secret).digest('hex');
  const { error: inviteError } = await admin.from('workspace_invites').insert({
    workspace_id: workspaceId,
    email,
    role,
    token_hash: tokenHash,
    invited_by: user.id,
    expires_at: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
  });

  if (inviteError) {
    console.error('Workspace invitation creation failed:', inviteError);
    return Response.json({ error: 'The invitation could not be created. Please try again.' }, { status: 500 });
  }

  const base = process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, '') || request.nextUrl.origin;
  return Response.json({ invite_url: `${base}/invite/accept?token=${encodeURIComponent(secret)}` }, { status: 201 });
}
