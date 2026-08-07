'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/contexts/AuthContext';
import Modal from '@/components/Modal';
import { Loader2, AlertCircle, CheckCircle2, Home } from 'lucide-react';
import { motion, useReducedMotion } from 'framer-motion';
import type { Form, Answers } from '@/types/form';
import { EASE_OUT, DURATION_MODAL } from '@/lib/motion';

export default function PublicFormViewer() {
  const { form_id } = useParams();
  const router = useRouter();
  const { user, isLoading: authLoading } = useAuth();
  const prefersReducedMotion = useReducedMotion();

  const [form, setForm] = useState<Form | null>(null);
  const [answers, setAnswers] = useState<Answers>({});
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchForm = async () => {
      if (!form_id) return;

      const { data, error } = await supabase
        .from('forms')
        .select('*')
        .eq('id', form_id)
        .single();

      if (error || !data) {
        setError('Form not found or has been removed.');
        setIsLoading(false);
        return;
      }

      setForm(data as Form);
      setIsLoading(false);
    };

    fetchForm();
  }, [form_id]);

  const handleAnswerChange = (questionId: string, value: string) => {
    setAnswers((prev) => ({ ...prev, [questionId]: value }));
  };

  const handleCheckboxChange = (questionId: string, optionText: string, isChecked: boolean) => {
    setAnswers((prev) => {
      const currentArray = Array.isArray(prev[questionId]) ? (prev[questionId] as string[]) : [];
      if (isChecked) {
        return { ...prev, [questionId]: [...currentArray, optionText] };
      }
      return { ...prev, [questionId]: currentArray.filter((item) => item !== optionText) };
    });
  };

  const handleSubmit = async () => {
    if (!form) return;

    const missingRequired = form.questions.filter((q) => {
      if (!q.required) return false;
      const answer = answers[q.id];
      if (Array.isArray(answer)) return answer.length === 0;
      return !answer || answer === '';
    });

    if (missingRequired.length > 0) {
      setError('Please answer all required questions.');
      return;
    }

    if (form.response_mode !== 'anonymous' && !user) {
      setError('Please sign in to submit this form.');
      return;
    }

    setIsSubmitting(true);
    setError(null);

    const { data: sessionData } = await supabase.auth.getSession();
    const accessToken = sessionData.session?.access_token;

    const response = await fetch('/api/responses', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...(accessToken ? { Authorization: `Bearer ${accessToken}` } : {}),
      },
      body: JSON.stringify({ form_id: form.id, answers }),
    });

    const payload = (await response.json().catch(() => null)) as { error?: string } | null;

    if (!response.ok) {
      if (response.status === 401) {
        setError('Please sign in to submit this form.');
      } else if (response.status === 409) {
        setError(payload?.error || 'This form only accepts one response.');
      } else {
        setError(payload?.error || 'Failed to submit form. Please try again.');
      }
      setIsSubmitting(false);
      return;
    }

    setIsSubmitting(false);
    setIsSubmitted(true);
  };

  const handleSignIn = async () => {
    await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: `${window.location.origin}/view/${form_id}`,
      },
    });
  };

  const shouldShowAuthModal = !authLoading && !isLoading && form?.response_mode !== 'anonymous' && !user;

  if (isLoading || authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-surface-light-bg dark:bg-surface-dark-bg">
        <Loader2 className="h-8 w-8 animate-spin text-brand-primary" />
      </div>
    );
  }

  if (error && !form) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-surface-light-bg dark:bg-surface-dark-bg p-4">
        <div className="max-w-md w-full bg-surface-light-card dark:bg-surface-dark-card rounded-2xl p-8 text-center border border-gray-200 dark:border-white/10">
          <AlertCircle className="h-12 w-12 text-red-500 mx-auto mb-4" />
          <h2 className="text-xl font-bold text-surface-light-text dark:text-surface-dark-text mb-2">
            Form Not Found
          </h2>
          <p className="text-gray-600 dark:text-gray-400 mb-6">{error}</p>
          <button
            onClick={() => router.push('/')}
            className="flex items-center justify-center gap-2 w-full rounded-full bg-brand-primary px-6 py-3 text-sm font-semibold text-surface-dark-text hover:opacity-90 transition-opacity animate-press"
          >
            <Home className="h-4 w-4" /> Go to Home
          </button>
        </div>
      </div>
    );
  }

  if (!form) return null;

  if (isSubmitted) {
    return (
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: prefersReducedMotion ? 0.15 : 0.3, ease: EASE_OUT }}
        className="min-h-screen flex items-center justify-center bg-surface-light-bg dark:bg-surface-dark-bg p-4"
      >
        <motion.div
          initial={{ opacity: 0, scale: prefersReducedMotion ? 1 : 0.97 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: prefersReducedMotion ? 0.15 : DURATION_MODAL, ease: EASE_OUT, delay: 0.05 }}
          className="max-w-md w-full bg-surface-light-card dark:bg-surface-dark-card rounded-2xl p-8 text-center border border-gray-200 dark:border-white/10 shadow-xl"
        >
          <CheckCircle2 className="h-16 w-16 text-brand-primary mx-auto mb-6" />
          <h2 className="text-2xl font-bold text-surface-light-text dark:text-surface-dark-text mb-3">
            Congratulations!
          </h2>
          <p className="text-gray-600 dark:text-gray-400 mb-8">
            Your form has been successfully submitted. Thank you for your response!
          </p>
          <button
            onClick={() => router.push('/')}
            className="flex items-center justify-center gap-2 w-full rounded-full bg-brand-primary px-6 py-3 text-sm font-semibold text-surface-dark-text hover:opacity-90 transition-opacity animate-press"
          >
            <Home className="h-4 w-4" /> Go to Home Page
          </button>
        </motion.div>
      </motion.div>
    );
  }

  return (
    <div className="min-h-screen bg-surface-light-bg dark:bg-surface-dark-bg py-12 px-4">
      <Modal open={shouldShowAuthModal} onClose={() => {}} hideClose title="Sign in to continue">
        <div className="text-center">
          <div className="h-12 w-12 rounded-full bg-brand-primary/10 flex items-center justify-center mx-auto mb-4">
            <AlertCircle className="h-6 w-6 text-brand-primary" />
          </div>
          <p className="text-gray-600 dark:text-gray-400 mb-6">
            To fill out this form, your identity will remain secure. Please sign in with your Google account.
          </p>
          <button
            onClick={handleSignIn}
            className="w-full rounded-full bg-brand-primary px-6 py-3 text-sm font-semibold text-surface-dark-text hover:opacity-90 transition-opacity animate-press"
          >
            Sign In with Google
          </button>
        </div>
      </Modal>

      <div className={`max-w-3xl mx-auto ${shouldShowAuthModal ? 'blur-sm pointer-events-none select-none' : ''}`}>
        <div className="rounded-2xl bg-surface-light-card dark:bg-surface-dark-card border-t-4 border-t-brand-primary border border-gray-200 dark:border-white/5 shadow-sm p-8 mb-6">
          <h1 className="text-3xl font-bold text-surface-light-text dark:text-surface-dark-text mb-3">
            {form.title}
          </h1>
          {form.description && (
            <p className="text-gray-600 dark:text-gray-400">
              {form.description}
            </p>
          )}
        </div>

        <div className="space-y-6">
          {form.questions.map((question, index) => (
            <div
              key={question.id}
              className="rounded-xl bg-surface-light-card dark:bg-surface-dark-card border border-gray-200 dark:border-white/5 shadow-sm p-6"
            >
              <div className="mb-4">
                <h3 className="text-lg font-medium text-surface-light-text dark:text-surface-dark-text">
                  {index + 1}. {question.title}
                  {question.required && (
                    <span className="text-brand-primary ml-1" aria-hidden>*</span>
                  )}
                </h3>
                {question.description && (
                  <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                    {question.description}
                  </p>
                )}
              </div>

              {question.type === 'short_text' && (
                <input
                  type="text"
                  value={typeof answers[question.id] === 'string' ? answers[question.id] : ''}
                  onChange={(e) => handleAnswerChange(question.id, e.target.value)}
                  placeholder={question.placeholder || 'Your answer'}
                  className="w-full border-b border-gray-300 dark:border-white/20 bg-transparent py-2 text-surface-light-text dark:text-surface-dark-text focus:outline-none focus:border-brand-primary transition-colors"
                />
              )}

              {question.type === 'long_text' && (
                <textarea
                  value={typeof answers[question.id] === 'string' ? answers[question.id] : ''}
                  onChange={(e) => handleAnswerChange(question.id, e.target.value)}
                  placeholder={question.placeholder || 'Your answer'}
                  rows={4}
                  className="w-full border-b border-gray-300 dark:border-white/20 bg-transparent py-2 text-surface-light-text dark:text-surface-dark-text focus:outline-none focus:border-brand-primary transition-colors resize-none"
                />
              )}

              {question.type === 'multiple_choice' && (
                <div className="space-y-3">
                  {question.options?.map((option) => (
                    <label
                      key={option.id}
                      className="flex items-center gap-3 p-3 rounded-lg hover:bg-gray-50 dark:hover:bg-white/5 cursor-pointer transition-colors"
                    >
                      <input
                        type="radio"
                        name={question.id}
                        value={option.text}
                        checked={answers[question.id] === option.text}
                        onChange={(e) => handleAnswerChange(question.id, e.target.value)}
                        className="h-4 w-4 text-brand-primary border-gray-300 focus:ring-brand-primary"
                      />
                      <span className="text-surface-light-text dark:text-surface-dark-text">
                        {option.text}
                      </span>
                    </label>
                  ))}
                </div>
              )}

              {question.type === 'checkbox' && (
                <div className="space-y-3">
                  {question.options?.map((option) => {
                    const selected = Array.isArray(answers[question.id]) ? (answers[question.id] as string[]) : [];
                    const isChecked = selected.includes(option.text);
                    return (
                      <label
                        key={option.id}
                        className="flex items-center gap-3 p-3 rounded-lg hover:bg-gray-50 dark:hover:bg-white/5 cursor-pointer transition-colors"
                      >
                        <input
                          type="checkbox"
                          value={option.text}
                          checked={isChecked}
                          onChange={(e) => handleCheckboxChange(question.id, option.text, e.target.checked)}
                          className="h-4 w-4 rounded border-gray-300 text-brand-primary focus:ring-brand-primary"
                        />
                        <span className="text-surface-light-text dark:text-surface-dark-text">
                          {option.text}
                        </span>
                      </label>
                    );
                  })}
                </div>
              )}
            </div>
          ))}
        </div>

        {error && (
          <div
            role="alert"
            className="mt-6 p-4 rounded-xl bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 flex items-center gap-3"
          >
            <AlertCircle className="h-5 w-5 text-red-500 flex-shrink-0" />
            <p className="text-sm text-red-600 dark:text-red-400">{error}</p>
          </div>
        )}

        <div className="mt-8 flex justify-end">
          <button
            onClick={handleSubmit}
            disabled={isSubmitting}
            className="flex items-center gap-2 rounded-full bg-brand-primary px-8 py-3 text-base font-semibold text-surface-dark-text shadow-lg shadow-brand-primary/25 hover:opacity-90 transition-opacity disabled:opacity-50 disabled:cursor-not-allowed animate-press"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="h-5 w-5 animate-spin" /> Submitting...
              </>
            ) : (
              'Submit Form'
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
