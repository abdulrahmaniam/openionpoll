import { NextRequest } from 'next/server';
import type { Form } from '@/types/form';
import { validateAnswers } from '@/lib/validation';
import { getSupabaseAdmin, supabasePublic } from '@/lib/supabase-admin';

export async function POST(request: NextRequest) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ ok: false, error: 'Invalid JSON payload.' }, { status: 400 });
  }

  if (body === null || typeof body !== 'object' || Array.isArray(body)) {
    return Response.json({ ok: false, error: 'Malformed submission payload.' }, { status: 400 });
  }

  const { form_id, answers } = body as { form_id?: unknown; answers?: unknown };

  if (typeof form_id !== 'string' || form_id.length === 0) {
    return Response.json({ ok: false, error: 'Missing form id.' }, { status: 400 });
  }

  const { data: form, error: formError } = await supabasePublic
    .from('forms')
    .select('*')
    .eq('id', form_id)
    .single();

  if (formError || !form) {
    return Response.json({ ok: false, error: 'Form not found or has been removed.' }, { status: 404 });
  }

  const typedForm = form as Form;

  let user: { email?: string } | null = null;
  const authHeader = request.headers.get('authorization');
  const token = authHeader?.startsWith('Bearer ') ? authHeader.slice(7) : null;

  if (token) {
    const { data, error } = await supabasePublic.auth.getUser(token);
    if (!error && data.user) {
      user = data.user;
    }
  }

  if (typedForm.response_mode !== 'anonymous' && !user) {
    return Response.json({ ok: false, error: 'Please sign in to submit this form.' }, { status: 401 });
  }

  const respondent_email =
    typedForm.response_mode === 'anonymous' ? null : (user?.email ?? null);

  const result = validateAnswers(typedForm.questions, answers);
  if (!result.ok) {
    return Response.json({ ok: false, error: result.error ?? 'Invalid submission.' }, { status: 400 });
  }

  if (typedForm.limit_one_response) {
    const supabaseAdmin = getSupabaseAdmin();
    let existing;
    if (respondent_email) {
      const { data } = await supabaseAdmin
        .from('responses')
        .select('id')
        .eq('form_id', form_id)
        .eq('respondent_email', respondent_email)
        .maybeSingle();
      existing = data;
    } else {
      const { data } = await supabaseAdmin
        .from('responses')
        .select('id')
        .eq('form_id', form_id)
        .maybeSingle();
      existing = data;
    }

    if (existing) {
      return Response.json(
        { ok: false, error: 'This form only accepts one response.' },
        { status: 409 }
      );
    }
  }

  const { error: insertError } = await getSupabaseAdmin().from('responses').insert({
    form_id,
    respondent_email,
    answers: result.answers,
  });

  if (insertError) {
    if (insertError.code === 'P0001' && insertError.message.includes('limit_one_response')) {
      return Response.json(
        { ok: false, error: 'This form only accepts one response.' },
        { status: 409 }
      );
    }
    console.error('Response insert error:', insertError);
    return Response.json({ ok: false, error: 'Failed to submit form. Please try again.' }, { status: 500 });
  }

  return Response.json({ ok: true });
}
