'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/lib/supabase';
import PublishModal from '@/components/modals/PublishModal';
import SettingsModal from '@/components/modals/SettingsModal';
import AiModal from '@/components/modals/AiModal';
import {
  Sparkles, Send, Settings, Home,
  Loader2,
  Users, Clock, ChevronLeft, ChevronRight, FileText,
} from 'lucide-react';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import type { Form, FormResponse } from '@/types/form';
import { cn } from '@/lib/cn';
import { EASE_OUT } from '@/lib/motion';

type Tab = 'summary' | 'individual';

export default function ResponsesPage() {
  const { form_id } = useParams();
  const { user } = useAuth();
  const router = useRouter();
  const prefersReducedMotion = useReducedMotion();

  const [form, setForm] = useState<Form | null>(null);
  const [responses, setResponses] = useState<FormResponse[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const [activeTab, setActiveTab] = useState<Tab>('summary');
  const [currentIndex, setCurrentIndex] = useState(0);

  const [isPublishOpen, setIsPublishOpen] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isAiOpen, setIsAiOpen] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      if (!user || !form_id) return;

      const { data: formData, error: formError } = await supabase
        .from('forms')
        .select('*')
        .eq('id', form_id)
        .eq('user_id', user.id)
        .single();

      if (formError || !formData) {
        router.push('/dashboard');
        return;
      }
      setForm(formData as Form);

      const { data: responseData, error: resError } = await supabase
        .from('responses')
        .select('*')
        .eq('form_id', form_id)
        .order('created_at', { ascending: false });

      if (!resError && responseData) {
        setResponses(responseData as FormResponse[]);
      }

      setIsLoading(false);
    };

    fetchData();
  }, [user, form_id, router]);

  const panelTransition = {
    initial: { opacity: 0, y: prefersReducedMotion ? 0 : 6 },
    animate: { opacity: 1, y: 0 },
    exit: { opacity: 0, y: prefersReducedMotion ? 0 : -6 },
    transition: { duration: 0.25, ease: EASE_OUT },
  };

  if (isLoading) {
    return (
      <div className="flex h-screen items-center justify-center bg-surface-light-bg dark:bg-surface-dark-bg">
        <Loader2 className="h-8 w-8 animate-spin text-brand-primary" />
      </div>
    );
  }

  if (!form) return null;

  return (
    <div className="min-h-screen bg-surface-light-bg dark:bg-surface-dark-bg pb-20">
      <nav className="sticky top-0 z-40 flex items-center justify-between px-4 py-3 bg-white/80 dark:bg-surface-dark-card/80 backdrop-blur-xl border-b border-gray-200 dark:border-white/10">
        <div className="flex items-center gap-4">
          <Link
            href={`/dashboard/editor/${form_id}`}
            aria-label="Back to editor"
            className="p-2 rounded-full hover:bg-gray-100 dark:hover:bg-white/10 text-gray-500 dark:text-gray-400 transition-colors"
          >
            <Home className="h-5 w-5" />
          </Link>
          <h2 className="text-sm font-medium text-gray-500 dark:text-gray-400 hidden sm:block truncate max-w-[200px]">
            Responses: {form.title}
          </h2>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setIsAiOpen(true)}
            className="flex items-center gap-2 rounded-full px-4 py-2 text-sm font-medium text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-white/10 transition-colors"
          >
            <Sparkles className="h-4 w-4 text-brand-primary" /> AI Form
          </button>
          <button
            onClick={() => setIsPublishOpen(true)}
            className="flex items-center gap-2 rounded-full bg-brand-primary px-4 py-2 text-sm font-semibold text-surface-dark-text hover:opacity-90 transition-opacity animate-press"
          >
            <Send className="h-4 w-4" /> Publish
          </button>
          <button
            onClick={() => setIsSettingsOpen(true)}
            aria-label="Form settings"
            className="p-2 rounded-full hover:bg-gray-100 dark:hover:bg-white/10 text-gray-500 dark:text-gray-400 transition-colors"
          >
            <Settings className="h-5 w-5" />
          </button>
        </div>
      </nav>

      <main className="max-w-4xl mx-auto px-4 py-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
          <div className="rounded-2xl bg-surface-light-card dark:bg-surface-dark-card border border-gray-200 dark:border-white/5 p-6 shadow-sm">
            <div className="flex items-center gap-3 mb-2">
              <Users className="h-5 w-5 text-brand-primary" />
              <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Total Responses</p>
            </div>
            <p className="text-3xl font-bold text-surface-light-text dark:text-surface-dark-text">{responses.length}</p>
          </div>
          <div className="rounded-2xl bg-surface-light-card dark:bg-surface-dark-card border border-gray-200 dark:border-white/5 p-6 shadow-sm">
            <div className="flex items-center gap-3 mb-2">
              <Clock className="h-5 w-5 text-brand-primary" />
              <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Last Submitted</p>
            </div>
            <p className="text-lg font-semibold text-surface-light-text dark:text-surface-dark-text truncate">
              {responses.length > 0
                ? new Date(responses[0].created_at).toLocaleDateString()
                : 'No data yet'}
            </p>
          </div>
          <div className="rounded-2xl bg-surface-light-card dark:bg-surface-dark-card border border-gray-200 dark:border-white/5 p-6 shadow-sm">
            <div className="flex items-center gap-3 mb-2">
              <FileText className="h-5 w-5 text-brand-primary" />
              <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Questions</p>
            </div>
            <p className="text-3xl font-bold text-surface-light-text dark:text-surface-dark-text">{form.questions.length}</p>
          </div>
        </div>

        {responses.length === 0 ? (
          <div className="rounded-2xl bg-surface-light-card dark:bg-surface-dark-card border border-gray-200 dark:border-white/5 p-12 text-center">
            <div className="h-16 w-16 rounded-full bg-brand-primary/10 flex items-center justify-center mx-auto mb-4">
              <Users className="h-8 w-8 text-brand-primary" />
            </div>
            <h3 className="text-xl font-bold text-surface-light-text dark:text-surface-dark-text mb-2">No responses yet</h3>
            <p className="text-gray-500 dark:text-gray-400 mb-6">Share your form link to start collecting data.</p>
            <button
              onClick={() => setIsPublishOpen(true)}
              className="rounded-full bg-brand-primary px-6 py-2 text-sm font-semibold text-surface-dark-text hover:opacity-90 transition-opacity animate-press"
            >
              Get Link
            </button>
          </div>
        ) : (
          <>
            <div className="flex gap-2 mb-6 border-b border-gray-200 dark:border-white/10 pb-2" role="tablist">
              {(['summary', 'individual'] as Tab[]).map((tab) => (
                <button
                  key={tab}
                  role="tab"
                  aria-selected={activeTab === tab}
                  onClick={() => setActiveTab(tab)}
                  className={cn(
                    'px-4 py-2 text-sm font-medium rounded-t-lg transition-colors',
                    activeTab === tab
                      ? 'text-brand-primary border-b-2 border-brand-primary'
                      : 'text-gray-500 dark:text-gray-400 hover:text-surface-light-text dark:hover:text-white'
                  )}
                >
                  {tab === 'summary' ? 'Question Summary' : 'Individual Responses'}
                </button>
              ))}
            </div>

            <AnimatePresence mode="wait">
              {activeTab === 'summary' ? (
                <motion.div key="summary" {...panelTransition}>
                  <div className="space-y-6">
                    {form.questions.map((q, qIndex) => {
                      const answersForQ = responses
                        .map((r) => r.answers[q.id])
                        .filter((a) => a !== undefined && a !== null && a !== '');

                      return (
                        <div
                          key={q.id}
                          className="rounded-xl bg-surface-light-card dark:bg-surface-dark-card border border-gray-200 dark:border-white/5 shadow-sm p-6"
                        >
                          <h3 className="text-lg font-medium text-surface-light-text dark:text-surface-dark-text mb-1">
                            {qIndex + 1}. {q.title}
                          </h3>
                          <p className="text-xs text-gray-500 dark:text-gray-400 mb-4 uppercase tracking-wide">
                            {answersForQ.length} responses
                          </p>

                          <div className="space-y-2 max-h-60 overflow-y-auto pr-2">
                            {answersForQ.length === 0 ? (
                              <p className="text-sm text-gray-400 italic">No answers yet.</p>
                            ) : (
                              answersForQ.map((ans, idx) => (
                                <div
                                  key={idx}
                                  className="p-3 rounded-lg bg-gray-50 dark:bg-black/20 text-sm text-surface-light-text dark:text-gray-200"
                                >
                                  {Array.isArray(ans) ? ans.join(', ') : ans}
                                </div>
                              ))
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </motion.div>
              ) : (
                <motion.div key="individual" {...panelTransition}>
                  <div className="rounded-xl bg-surface-light-card dark:bg-surface-dark-card border border-gray-200 dark:border-white/5 shadow-sm p-6">
                    <div className="flex items-center justify-between mb-6 pb-4 border-b border-gray-100 dark:border-white/5">
                      <div>
                        <p className="text-xs text-gray-500 dark:text-gray-400 uppercase tracking-wide mb-1">
                          Response {currentIndex + 1} of {responses.length}
                        </p>
                        <h3 className="text-lg font-bold text-surface-light-text dark:text-surface-dark-text">
                          {responses[currentIndex].respondent_email || 'Anonymous User'}
                        </h3>
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => setCurrentIndex(Math.max(0, currentIndex - 1))}
                          disabled={currentIndex === 0}
                          aria-label="Previous response"
                          className="p-2 rounded-full hover:bg-gray-100 dark:hover:bg-white/10 disabled:opacity-30 disabled:cursor-not-allowed text-gray-600 dark:text-gray-300 transition-colors"
                        >
                          <ChevronLeft className="h-5 w-5" />
                        </button>
                        <button
                          onClick={() => setCurrentIndex(Math.min(responses.length - 1, currentIndex + 1))}
                          disabled={currentIndex === responses.length - 1}
                          aria-label="Next response"
                          className="p-2 rounded-full hover:bg-gray-100 dark:hover:bg-white/10 disabled:opacity-30 disabled:cursor-not-allowed text-gray-600 dark:text-gray-300 transition-colors"
                        >
                          <ChevronRight className="h-5 w-5" />
                        </button>
                      </div>
                    </div>

                    <AnimatePresence mode="wait">
                      <motion.div
                        key={currentIndex}
                        initial={{ opacity: 0, y: prefersReducedMotion ? 0 : 6 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: prefersReducedMotion ? 0 : -6 }}
                        transition={{ duration: 0.2, ease: EASE_OUT }}
                        className="space-y-6"
                      >
                        {form.questions.map((q, qIndex) => {
                          const answer = responses[currentIndex].answers[q.id];
                          return (
                            <div
                              key={q.id}
                              className="border-b border-gray-100 dark:border-white/5 last:border-0 pb-4 last:pb-0"
                            >
                              <p className="text-sm font-medium text-gray-500 dark:text-gray-400 mb-2">
                                {qIndex + 1}. {q.title}
                              </p>
                              <p className="text-surface-light-text dark:text-surface-dark-text text-base">
                                {answer
                                  ? Array.isArray(answer)
                                    ? answer.join(', ')
                                    : answer
                                  : (
                                    <span className="text-gray-400 italic">No answer</span>
                                  )}
                              </p>
                            </div>
                          );
                        })}
                      </motion.div>
                    </AnimatePresence>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </>
        )}
      </main>

      <PublishModal open={isPublishOpen} onClose={() => setIsPublishOpen(false)} formId={String(form_id)} />
      <SettingsModal
        open={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
        settings={{
          response_mode: form.response_mode,
          limit_one_response: form.limit_one_response,
        }}
        readOnly
      />
      <AiModal open={isAiOpen} onClose={() => setIsAiOpen(false)} />
    </div>
  );
}
