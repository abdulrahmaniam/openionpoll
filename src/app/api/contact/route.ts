import { NextRequest } from 'next/server';
import { getSupabaseAdmin } from '@/lib/supabase-admin';

export const dynamic = 'force-dynamic';
const clean = (value: unknown, max: number) => typeof value === 'string' ? value.replace(/[\u0000-\u001f\u007f]/g, '').trim().slice(0, max) : '';

export async function POST(request: NextRequest) {
  if (Number(request.headers.get('content-length') || 0) > 12_000) return Response.json({ error: 'Message is too large.' }, { status: 413 });
  let body: unknown;
  try { body = await request.json(); } catch { return Response.json({ error: 'Invalid request.' }, { status: 400 }); }
  if (!body || typeof body !== 'object' || Array.isArray(body)) return Response.json({ error: 'Invalid request.' }, { status: 400 });
  const input = body as Record<string, unknown>;
  const name = clean(input.name, 120); const email = clean(input.email, 254).toLowerCase(); const company = clean(input.company, 160); const subject = clean(input.subject, 160); const message = clean(input.message, 4000);
  if (!name || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || !subject || message.length < 10) return Response.json({ error: 'Add a valid email, subject, and message of at least 10 characters.' }, { status: 400 });
  const { error } = await getSupabaseAdmin().from('contact_submissions').insert({ name, email, company: company || null, subject, message });
  if (error) { console.error('Contact submission failed:', error); return Response.json({ error: 'Your message could not be saved. Please try again later.' }, { status: 503 }); }
  return Response.json({ ok: true }, { headers: { 'Cache-Control': 'no-store' } });
}
