import { NextRequest } from 'next/server';
import { getSupabaseAdmin } from '@/lib/supabase-admin';
import { consumePublicRateLimits } from '@/lib/rate-limit';

export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
  const id = request.nextUrl.searchParams.get('id');
  if (!id || !/^[0-9a-f-]{36}$/i.test(id)) return Response.json({ error: 'This poll could not be found.' }, { status: 404 });
  const { data, error } = await getSupabaseAdmin().from('forms')
    .select('id,title,description,questions,response_mode,limit_one_response,status,ai_analysis_enabled')
    .eq('id', id).in('status', ['open', 'closed']).maybeSingle();
  if (error || !data) return Response.json({ error: 'This poll could not be found.' }, { status: 404, headers: { 'Cache-Control': 'no-store' } });
  const rate = await consumePublicRateLimits(request, [{ scope: 'poll-read-ip', context: id, limit: 120 }], 60);
  if (rate === 'limited') return Response.json({ error: 'This poll is being opened too frequently. Wait a minute and try again.' }, { status: 429, headers: { 'Retry-After': '60' } });
  if (rate === 'unavailable') return Response.json({ error: 'This poll is temporarily unavailable. Please try again later.' }, { status: 503 });
  return Response.json({ poll: data }, { headers: { 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' } });
}
