'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/contexts/AuthContext';
import { Loader2, AlertCircle, CheckCircle2, Home } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

interface Question {
  id: string;
  type: 'short_text' | 'long_text' | 'multiple_choice' | 'checkbox';
  title: string;
  description?: string;
  placeholder?: string;
  required: boolean;
  options?: { id: string; text: string }[];
}

interface Form {
  id: string;
  title: string;
  description: string;
  response_mode: 'anonymous' | 'collect_email' | 'verified_email';
  limit_one_response: boolean;
  questions: Question[];
}

export default function PublicFormViewer() {
  const { form_id } = useParams();
  const router = useRouter();
  const { user, isLoading: authLoading } = useAuth();
  
  const [form, setForm] = useState<Form | null>(null);
  const [answers, setAnswers] = useState<Record<string, any>>({});
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Fetch Form Data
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

      setForm(data);
      setIsLoading(false);
    };

    fetchForm();
  }, [form_id]);

  // Handle Answer Changes
  const handleAnswerChange = (questionId: string, value: any) => {
    setAnswers(prev => ({ ...prev, [questionId]: value }));
  };

  // Handle Checkbox Changes (Multi-select)
  const handleCheckboxChange = (questionId: string, optionText: string, isChecked: boolean) => {
    setAnswers(prev => {
      const currentArray = prev[questionId] || [];
      if (isChecked) {
        return { ...prev, [questionId]: [...currentArray, optionText] };
      } else {
        return { ...prev, [questionId]: currentArray.filter((item: string) => item !== optionText) };
      }
    });
  };

  // Handle Form Submission
  const handleSubmit = async () => {
    if (!form) return;

    // Validate required questions
    const missingRequired = form.questions.filter(q => {
      if (!q.required) return false;
      const answer = answers[q.id];
      if (Array.isArray(answer)) return answer.length === 0;
      return !answer || answer === '';
    });

    if (missingRequired.length > 0) {
      setError('Please answer all required questions.');
      return;
    }

    // Check if email collection is enabled and user is not logged in
    if (form.response_mode !== 'anonymous' && !user) {
      setError('Please sign in to submit this form.');
      return;
    }

    setIsSubmitting(true);
    setError(null);

    const responsePayload = {
      form_id: form.id,
      respondent_email: user?.email || null,
      answers: answers,
    };

    const { error } = await supabase
      .from('responses')
      .insert([responsePayload]);

    if (error) {
      console.error('Submission error:', error);
      setError('Failed to submit form. Please try again.');
      setIsSubmitting(false);
      return;
    }

    setIsSubmitting(false);
    setIsSubmitted(true);
  };

  // Handle Google Sign In
  const handleSignIn = async () => {
    await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: `${window.location.origin}/view/${form_id}`,
      },
    });
  };

  // Determine if auth modal should show
  const shouldShowAuthModal = !authLoading && !isLoading && form?.response_mode !== 'anonymous' && !user;

  if (isLoading || authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F8FAFC] dark:bg-[#0B0C10]">
        <Loader2 className="h-8 w-8 animate-spin text-brand-primary" />
      </div>
    );
  }

  if (error && !form) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F8FAFC] dark:bg-[#0B0C10] p-4">
        <div className="max-w-md w-full bg-white dark:bg-[#1F2833] rounded-2xl p-8 text-center border border-gray-200 dark:border-white/10">
          <AlertCircle className="h-12 w-12 text-red-500 mx-auto mb-4" />
          <h2 className="text-xl font-bold text-[#0F172A] dark:text-white mb-2">
            Form Not Found
          </h2>
          <p className="text-gray-600 dark:text-gray-400 mb-6">{error}</p>
          <button
            onClick={() => router.push('/')}
            className="flex items-center justify-center gap-2 w-full rounded-full bg-brand-primary px-6 py-3 text-sm font-semibold text-[#0B0C10] hover:opacity-90 transition-opacity"
          >
            <Home className="h-4 w-4" /> Go to Home
          </button>
        </div>
      </div>
    );
  }

  if (!form) return null;

  // Success State
  if (isSubmitted) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F8FAFC] dark:bg-[#0B0C10] p-4">
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="max-w-md w-full bg-white dark:bg-[#1F2833] rounded-2xl p-8 text-center border border-gray-200 dark:border-white/10 shadow-xl"
        >
          <CheckCircle2 className="h-16 w-16 text-brand-primary mx-auto mb-6" />
          <h2 className="text-2xl font-bold text-[#0F172A] dark:text-white mb-3">
            Congratulations!
          </h2>
          <p className="text-gray-600 dark:text-gray-400 mb-8">
            Your form has been successfully submitted. Thank you for your response!
          </p>
          <button
            onClick={() => router.push('/')}
            className="flex items-center justify-center gap-2 w-full rounded-full bg-brand-primary px-6 py-3 text-sm font-semibold text-[#0B0C10] hover:opacity-90 transition-opacity"
          >
            <Home className="h-4 w-4" /> Go to Home Page
          </button>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F8FAFC] dark:bg-[#0B0C10] py-12 px-4">
      
      {/* Auth Modal (only shows if email collection enabled AND user not logged in) */}
      <AnimatePresence>
        {shouldShowAuthModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4"
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="max-w-md w-full bg-white dark:bg-[#1F2833] rounded-2xl p-8 text-center border border-gray-200 dark:border-white/10 shadow-2xl"
            >
              <div className="h-12 w-12 rounded-full bg-brand-primary/10 flex items-center justify-center mx-auto mb-4">
                <AlertCircle className="h-6 w-6 text-brand-primary" />
              </div>
              <h2 className="text-xl font-bold text-[#0F172A] dark:text-white mb-2">
                Sign in to continue
              </h2>
              <p className="text-gray-600 dark:text-gray-400 mb-6">
                To fill out this form, your identity will remain secure. Please sign in with your Google account.
              </p>
              <button
                onClick={handleSignIn}
                className="w-full rounded-full bg-brand-primary px-6 py-3 text-sm font-semibold text-[#0B0C10] hover:opacity-90 transition-opacity"
              >
                Sign In with Google
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Form Content (blurred if auth required) */}
      <div className={`max-w-3xl mx-auto ${shouldShowAuthModal ? 'blur-sm pointer-events-none select-none' : ''}`}>
        
        {/* Form Header */}
        <div className="rounded-2xl bg-white dark:bg-[#1F2833] border-t-4 border-t-brand-primary border border-gray-200 dark:border-white/5 shadow-sm p-8 mb-6">
          <h1 className="text-3xl font-bold text-[#0F172A] dark:text-white mb-3">
            {form.title}
          </h1>
          {form.description && (
            <p className="text-gray-600 dark:text-gray-400">
              {form.description}
            </p>
          )}
        </div>

        {/* Questions */}
        <div className="space-y-6">
          {form.questions.map((question, index) => (
            <div
              key={question.id}
              className="rounded-xl bg-white dark:bg-[#1F2833] border border-gray-200 dark:border-white/5 shadow-sm p-6"
            >
              {/* Question Title & Required Flag */}
              <div className="mb-4">
                <h3 className="text-lg font-medium text-[#0F172A] dark:text-white">
                  {index + 1}. {question.title}
                  {question.required && (
                    <span className="text-brand-primary ml-1">*</span>
                  )}
                </h3>
                {question.description && (
                  <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                    {question.description}
                  </p>
                )}
              </div>

              {/* Input Field */}
              {question.type === 'short_text' && (
                <input
                  type="text"
                  value={answers[question.id] || ''}
                  onChange={(e) => handleAnswerChange(question.id, e.target.value)}
                  placeholder={question.placeholder || 'Your answer'}
                  className="w-full border-b border-gray-300 dark:border-white/20 bg-transparent py-2 text-[#0F172A] dark:text-white focus:outline-none focus:border-brand-primary transition-colors"
                />
              )}

              {question.type === 'long_text' && (
                <textarea
                  value={answers[question.id] || ''}
                  onChange={(e) => handleAnswerChange(question.id, e.target.value)}
                  placeholder={question.placeholder || 'Your answer'}
                  rows={4}
                  className="w-full border-b border-gray-300 dark:border-white/20 bg-transparent py-2 text-[#0F172A] dark:text-white focus:outline-none focus:border-brand-primary transition-colors resize-none"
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
                      <span className="text-[#0F172A] dark:text-white">
                        {option.text}
                      </span>
                    </label>
                  ))}
                </div>
              )}

              {question.type === 'checkbox' && (
                <div className="space-y-3">
                  {question.options?.map((option) => {
                    const isChecked = (answers[question.id] || []).includes(option.text);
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
                        <span className="text-[#0F172A] dark:text-white">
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

        {/* Error Message */}
        {error && (
          <div className="mt-6 p-4 rounded-xl bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 flex items-center gap-3">
            <AlertCircle className="h-5 w-5 text-red-500 flex-shrink-0" />
            <p className="text-sm text-red-600 dark:text-red-400">{error}</p>
          </div>
        )}

        {/* Submit Button */}
        <div className="mt-8 flex justify-end">
          <button
            onClick={handleSubmit}
            disabled={isSubmitting}
            className="flex items-center gap-2 rounded-full bg-brand-primary px-8 py-3 text-base font-semibold text-[#0B0C10] shadow-lg shadow-brand-primary/25 hover:opacity-90 transition-opacity disabled:opacity-50 disabled:cursor-not-allowed"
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