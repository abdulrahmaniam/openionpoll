import { createHash } from 'node:crypto';
import { NextRequest } from 'next/server';
import { getSupabaseAdmin, supabasePublic } from '@/lib/supabase-admin';
import { readBoundedJson } from '@/lib/http';

export async function POST(request: NextRequest) {
  const bearer = request.headers.get('authorization');
  const sessionToken = bearer?.startsWith('Bearer ') ? bearer.slice(7) : null;
  if (!sessionToken) return Response.json({ error: 'Sign in before accepting this invitation.' }, { status: 401 });
  const { data: authData, error: authError } = await supabasePublic.auth.getUser(sessionToken);
  const user = authData.user;
  if (authError || !user?.email) return Response.json({ error: 'Your session is invalid. Sign in again.' }, { status: 401 });

  const parsed = await readBoundedJson(request, 1_000);
  if (!parsed.ok) return Response.json({ error: parsed.reason === 'too_large' ? 'The request is too large.' : 'The request was not valid JSON.' }, { status: parsed.reason === 'too_large' ? 413 : 400 });
  const payload = parsed.value;
  const rawToken = payload && typeof payload === 'object' && 'token' in payload ? payload.token : null;
  if (typeof rawToken !== 'string' || rawToken.length < 32 || rawToken.length > 128) {
    return Response.json({ error: 'This invitation link is invalid.' }, { status: 400 });
  }

  const admin = getSupabaseAdmin();
  const tokenHash = createHash('sha256').update(rawToken).digest('hex');
  const { data: invite, error: lookupError } = await admin
    .from('workspace_invites')
    .select('id, workspace_id, email, role, expires_at, accepted_at')
    .eq('token_hash', tokenHash)
    .maybeSingle();

  if (lookupError || !invite || invite.accepted_at || new Date(invite.expires_at).getTime() <= Date.now()) {
    return Response.json({ error: 'This invitation is expired or has already been used.' }, { status: 410 });
  }
  if (user.email.toLowerCase() !== invite.email) {
    return Response.json({ error: `Sign in with ${invite.email} to accept this invitation.` }, { status: 403 });
  }

  const { error: memberError } = await admin.from('workspace_members').upsert(
    { workspace_id: invite.workspace_id, user_id: user.id, role: invite.role },
    { onConflict: 'workspace_id,user_id', ignoreDuplicates: true }
  );
  if (memberError) {
    console.error('Workspace invitation acceptance failed:', memberError);
    return Response.json({ error: 'The invitation could not be accepted. Please try again.' }, { status: 500 });
  }

  const { error: acceptedError } = await admin
    .from('workspace_invites')
    .update({ accepted_at: new Date().toISOString() })
    .eq('id', invite.id)
    .is('accepted_at', null);
  if (acceptedError) {
    console.error('Workspace invitation update failed:', acceptedError);
    return Response.json({ error: 'You joined the workspace, but the invitation status did not update.' }, { status: 500 });
  }

  return Response.json({ ok: true, workspace_id: invite.workspace_id });
}
