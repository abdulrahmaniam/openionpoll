import { NextRequest } from 'next/server';
import { getSupabaseAdmin } from '@/lib/supabase-admin';
import { readBoundedJson } from '@/lib/http';
import { consumePublicRateLimits } from '@/lib/rate-limit';

export const dynamic = 'force-dynamic';
const clean = (value: unknown, max: number) => typeof value === 'string' ? value.replace(/[\u0000-\u001f\u007f]/g, '').trim().slice(0, max) : '';

export async function POST(request: NextRequest) {
  const parsed = await readBoundedJson(request, 12_000);
  if (!parsed.ok) return Response.json({ error: parsed.reason === 'too_large' ? 'Message is too large.' : 'Invalid request.' }, { status: parsed.reason === 'too_large' ? 413 : 400 });
  const body = parsed.value;
  if (!body || typeof body !== 'object' || Array.isArray(body)) return Response.json({ error: 'Invalid request.' }, { status: 400 });
  const input = body as Record<string, unknown>;
  const name = clean(input.name, 120); const email = clean(input.email, 254).toLowerCase(); const company = clean(input.company, 160); const subject = clean(input.subject, 160); const message = clean(input.message, 4000);
  if (!name || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || !subject || message.length < 10) return Response.json({ error: 'Add a valid email, subject, and message of at least 10 characters.' }, { status: 400 });
  const rate = await consumePublicRateLimits(request, [{ scope: 'contact', context: 'contact', limit: 4 }], 60 * 60);
  if (rate === 'limited') return Response.json({ error: 'Too many messages were sent from this connection. Try again later.' }, { status: 429, headers: { 'Retry-After': '3600' } });
  if (rate === 'unavailable') return Response.json({ error: 'Messages are temporarily unavailable. Please try again later.' }, { status: 503 });
  const { error } = await getSupabaseAdmin().from('contact_submissions').insert({ name, email, company: company || null, subject, message });
  if (error) { console.error('Contact submission failed:', error); return Response.json({ error: 'Your message could not be saved. Please try again later.' }, { status: 503 }); }
  return Response.json({ ok: true }, { headers: { 'Cache-Control': 'no-store' } });
}
