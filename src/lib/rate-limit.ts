import { createHmac } from 'node:crypto';
import type { NextRequest } from 'next/server';
import { getSupabaseAdmin } from '@/lib/supabase-admin';

export type RateLimitResult = 'allowed' | 'limited' | 'unavailable';
export type RateLimitRule = { scope: string; context: string; limit: number };

function trustedClientIp(request: NextRequest): string | null {
  const direct = request.headers.get('x-real-ip')?.trim();
  const forwarded = request.headers.get('x-forwarded-for')?.split(',').at(-1)?.trim();
  const candidate = direct || forwarded;
  if (!candidate || candidate.length > 64 || !/^[0-9a-fA-F:.]+$/.test(candidate)) return null;
  return candidate.toLowerCase();
}

export async function consumePublicRateLimits(
  request: NextRequest,
  rules: RateLimitRule[],
  windowSeconds: number,
): Promise<RateLimitResult> {
  const ip = trustedClientIp(request);
  const secret = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!ip) return process.env.NODE_ENV === 'production' ? 'unavailable' : 'allowed';
  if (!secret) return 'unavailable';

  const keyHashes = rules.map(({ scope, context }) => createHmac('sha256', secret).update(`${scope}:${context}:${ip}`).digest('hex'));
  try {
    const { data, error } = await getSupabaseAdmin().rpc('consume_public_rate_limits', {
      p_key_hashes: keyHashes,
      p_limits: rules.map(({ limit }) => limit),
      p_window_seconds: windowSeconds,
    });
    if (error || typeof data !== 'boolean') {
      console.error('Public rate-limit check failed:', error?.code ?? 'unexpected result');
      return 'unavailable';
    }
    return data ? 'allowed' : 'limited';
  } catch (error) {
    console.error('Public rate-limit check failed:', error instanceof Error ? error.message : 'unknown error');
    return 'unavailable';
  }
}
