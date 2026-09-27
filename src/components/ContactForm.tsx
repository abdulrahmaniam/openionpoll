'use client';

import { FormEvent, useState } from 'react';

export function ContactForm() {
  const [status, setStatus] = useState('');
  const [busy, setBusy] = useState(false);
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setBusy(true); setStatus('');
    const form = event.currentTarget;
    const values = Object.fromEntries(new FormData(form).entries());
    try {
      const response = await fetch('/api/contact', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(values) });
      const payload = await response.json() as { error?: string };
      if (!response.ok) throw new Error(payload.error || 'Your message could not be sent.');
      form.reset(); setStatus('Thanks. Your message has been received.');
    } catch (error) { setStatus(error instanceof Error ? error.message : 'Your message could not be sent.'); }
    finally { setBusy(false); }
  }
  return <form onSubmit={submit} className="mt-8 space-y-5"><label className="block"><span className="field-label">Name</span><input className="field" name="name" maxLength={120} autoComplete="name" required /></label><label className="block"><span className="field-label">Work email</span><input className="field" type="email" name="email" maxLength={254} autoComplete="email" required /></label><label className="block"><span className="field-label">Organization <span className="font-normal text-[var(--muted)]">(optional)</span></span><input className="field" name="company" maxLength={160} autoComplete="organization" /></label><label className="block"><span className="field-label">Subject</span><input className="field" name="subject" maxLength={160} required /></label><label className="block"><span className="field-label">Message</span><textarea className="field min-h-36 resize-y" name="message" maxLength={4000} required /></label><button disabled={busy} className="button-primary">{busy ? 'Sending…' : 'Send message'}</button><p role="status" aria-live="polite" className="text-sm text-[var(--muted)]">{status}</p></form>;
}
