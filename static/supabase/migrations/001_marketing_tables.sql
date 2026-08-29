-- ============================================
-- OpinionPoll Marketing Site — Tables + RLS
-- Run this in your Supabase SQL Editor
-- ============================================

-- Waitlist signups
CREATE TABLE IF NOT EXISTS public.waitlist_signups (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email TEXT NOT NULL,
  company TEXT,
  role TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Contact submissions
CREATE TABLE IF NOT EXISTS public.contact_submissions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  company TEXT,
  subject TEXT NOT NULL,
  message TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Enable Row Level Security
ALTER TABLE public.waitlist_signups ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.contact_submissions ENABLE ROW LEVEL SECURITY;

-- ============================================
-- RLS Policies
-- Anonymous users can only INSERT new records
-- No SELECT, UPDATE, or DELETE for anonymous users
-- ============================================

-- waitlist_signups: anonymous INSERT only
CREATE POLICY "Allow anonymous inserts on waitlist_signups"
  ON public.waitlist_signups
  FOR INSERT
  TO anon
  WITH CHECK (true);

-- contact_submissions: anonymous INSERT only
CREATE POLICY "Allow anonymous inserts on contact_submissions"
  ON public.contact_submissions
  FOR INSERT
  TO anon
  WITH CHECK (true);

-- ============================================
-- Input validation constraints
-- ============================================

-- Email format validation (basic check)
ALTER TABLE public.waitlist_signups
  ADD CONSTRAINT waitlist_email_check
  CHECK (email ~* '^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$');

ALTER TABLE public.contact_submissions
  ADD CONSTRAINT contact_email_check
  CHECK (email ~* '^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$');

-- Message length limit (prevent abuse)
ALTER TABLE public.contact_submissions
  ADD CONSTRAINT contact_message_length_check
  CHECK (char_length(message) <= 2000);

-- Subject must be one of the allowed values
ALTER TABLE public.contact_submissions
  ADD CONSTRAINT contact_subject_check
  CHECK (subject IN ('general', 'enterprise', 'partnership', 'support'));
