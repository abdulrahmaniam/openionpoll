const API_BASE = process.env.AI_API_BASE_URL || 'https://api.groq.com/openai/v1';

export async function askForJson(system: string, prompt: string): Promise<unknown> {
  const key = process.env.AI_API_KEY || process.env.GROQ_API_KEY;
  if (!key) throw new Error('AI is not configured yet. Add a server-side GROQ_API_KEY to enable it.');

  let endpoint: URL;
  try {
    endpoint = new URL(`${API_BASE.replace(/\/$/, '')}/chat/completions`);
  } catch {
    throw new Error('The configured AI endpoint is invalid.');
  }
  if (endpoint.protocol !== 'https:') throw new Error('The AI endpoint must use HTTPS.');

  const response = await fetch(endpoint, {
    method: 'POST',
    headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      model: process.env.AI_MODEL || process.env.GROQ_MODEL || 'openai/gpt-oss-20b',
      temperature: 0.35,
      max_tokens: 1800,
      response_format: { type: 'json_object' },
      messages: [
        { role: 'system', content: system },
        { role: 'user', content: prompt },
      ],
    }),
    signal: AbortSignal.timeout(45_000),
    cache: 'no-store',
  });

  if (response.status === 429) throw new Error('The AI service is at its current free-tier limit. Please try again later.');
  if (!response.ok) {
    console.error('AI provider request failed with status:', response.status);
    throw new Error('The AI service could not complete this request. Please try again later.');
  }

  const payload = await response.json() as { choices?: Array<{ message?: { content?: string | null } }> };
  const content = payload.choices?.[0]?.message?.content;
  if (!content || content.length > 60_000) throw new Error('The AI service returned an empty or oversized result.');
  try {
    return JSON.parse(content);
  } catch {
    throw new Error('The AI service returned an unreadable result. Please try again.');
  }
}
