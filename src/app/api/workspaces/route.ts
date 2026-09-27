import { randomUUID } from 'node:crypto';
import { NextRequest } from 'next/server';
import { getSupabaseAdmin, supabasePublic } from '@/lib/supabase-admin';
import { readBoundedJson } from '@/lib/http';

async function getAuthenticatedUser(request: NextRequest) {
  const authorization = request.headers.get('authorization');
  const token = authorization?.startsWith('Bearer ') ? authorization.slice(7) : null;
  if (!token) return null;
  const { data, error } = await supabasePublic.auth.getUser(token);
  return error ? null : data.user;
}

export async function POST(request: NextRequest) {
  const user = await getAuthenticatedUser(request);
  if (!user) return Response.json({ error: 'Sign in to create a workspace.' }, { status: 401 });

  const parsed = await readBoundedJson(request, 2_000);
  if (!parsed.ok) return Response.json({ error: parsed.reason === 'too_large' ? 'The request is too large.' : 'The request was not valid JSON.' }, { status: parsed.reason === 'too_large' ? 413 : 400 });
  const payload = parsed.value;

  const name = payload && typeof payload === 'object' && 'name' in payload ? payload.name : null;
  if (typeof name !== 'string' || name.trim().length < 2 || name.trim().length > 120) {
    return Response.json({ error: 'Workspace names must be 2–120 characters.' }, { status: 400 });
  }

  const admin = getSupabaseAdmin();
  const { data: workspace, error: createError } = await admin
    .from('workspaces')
    .insert({ name: name.trim(), slug: `workspace-${user.id}-${randomUUID().slice(0, 8)}`, created_by: user.id })
    .select('id, name, slug')
    .single();

  if (createError || !workspace) {
    console.error('Workspace creation failed:', createError);
    return Response.json({ error: 'The workspace could not be created. Please try again.' }, { status: 500 });
  }

  const { error: memberError } = await admin
    .from('workspace_members')
    .insert({ workspace_id: workspace.id, user_id: user.id, role: 'owner' });

  if (memberError) {
    await admin.from('workspaces').delete().eq('id', workspace.id);
    console.error('Workspace owner setup failed:', memberError);
    return Response.json({ error: 'The workspace could not be set up. Please try again.' }, { status: 500 });
  }

  return Response.json({ workspace }, { status: 201 });
}
