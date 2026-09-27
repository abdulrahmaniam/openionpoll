import { NextRequest } from 'next/server';
import type { Form } from '@/types/form';
import { validateAnswers } from '@/lib/validation';
import { getSupabaseAdmin, supabasePublic } from '@/lib/supabase-admin';
import { consumePublicRateLimits } from '@/lib/rate-limit';
import { readBoundedJson } from '@/lib/http';

export const dynamic = 'force-dynamic';
const MAX_SUBMISSION_BYTES = 64 * 1024;

export async function POST(request: NextRequest) {
  const parsed = await readBoundedJson(request, MAX_SUBMISSION_BYTES);
  if (!parsed.ok) return Response.json({ ok: false, error: parsed.reason === 'too_large' ? 'This response is too large.' : 'Invalid JSON payload.' }, { status: parsed.reason === 'too_large' ? 413 : 400 });
  const body = parsed.value;

  if (body === null || typeof body !== 'object' || Array.isArray(body)) {
    return Response.json({ ok: false, error: 'Malformed submission payload.' }, { status: 400 });
  }

  const { form_id, answers } = body as { form_id?: unknown; answers?: unknown };
  if (typeof form_id !== 'string' || !/^[0-9a-f-]{36}$/i.test(form_id)) {
    return Response.json({ ok: false, error: 'A valid poll id is required.' }, { status: 400 });
  }

  const { data: form, error: formError } = await getSupabaseAdmin()
    .from('forms')
    .select('id,user_id,title,description,questions,response_mode,limit_one_response,status,ai_analysis_enabled,workspace_id,created_at')
    .eq('id', form_id)
    .maybeSingle();

  if (formError || !form) {
    return Response.json({ ok: false, error: 'This poll could not be found.' }, { status: 404 });
  }

  const typedForm = form as Form;
  if (typedForm.status !== 'open') {
    return Response.json({ ok: false, error: 'This poll is no longer accepting responses.' }, { status: 410 });
  }

  let user: { id: string; email?: string } | null = null;
  const authHeader = request.headers.get('authorization');
  const token = authHeader?.startsWith('Bearer ') ? authHeader.slice(7) : null;
  if (token) {
    const { data, error } = await supabasePublic.auth.getUser(token);
    if (!error && data.user) user = data.user;
  }

  if ((typedForm.response_mode !== 'anonymous' || typedForm.limit_one_response) && !user) {
    return Response.json({ ok: false, error: 'Sign in is required to respond to this poll.' }, { status: 401 });
  }

  const respondent_email = typedForm.response_mode === 'collect_email' ? (user?.email ?? null) : null;
  const result = validateAnswers(typedForm.questions, answers);
  if (!result.ok) {
    return Response.json({ ok: false, error: result.error ?? 'This response is invalid.' }, { status: 400 });
  }

  const rate = await consumePublicRateLimits(request, [
    { scope: 'responses-ip', context: form_id, limit: 120 },
    { scope: 'responses-poll', context: form_id, limit: 1200 },
  ], 60);
  if (rate === 'limited') return Response.json({ ok: false, error: 'Too many responses are being submitted right now. Please wait a minute and try again.' }, { status: 429, headers: { 'Retry-After': '60' } });
  if (rate === 'unavailable') return Response.json({ ok: false, error: 'Responses are temporarily unavailable. Please try again later.' }, { status: 503 });

  const { error: insertError } = await getSupabaseAdmin().from('responses').insert({
    form_id,
    respondent_email,
    respondent_user_id: typedForm.limit_one_response ? user?.id ?? null : null,
    answers: result.answers,
  });

  if (insertError) {
    if (insertError.code === 'P0001' && insertError.message.includes('poll_not_open')) {
      return Response.json({ ok: false, error: 'This poll is no longer accepting responses.' }, { status: 410 });
    }
    if (insertError.code === 'P0001' && insertError.message.includes('limit_one_response')) {
      return Response.json({ ok: false, error: 'You have already responded to this poll.' }, { status: 409 });
    }
    if (insertError.code === 'P0001' && insertError.message.includes('limit_one_response_auth_required')) {
      return Response.json({ ok: false, error: 'Sign in is required to respond to this poll.' }, { status: 401 });
    }
    console.error('Poll response insert failed:', insertError);
    return Response.json({ ok: false, error: 'Your response could not be saved. Please try again.' }, { status: 500 });
  }

  return Response.json({ ok: true }, { headers: { 'Cache-Control': 'no-store' } });
}
