'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/lib/supabase';
import ProtectedRoute from '@/components/ProtectedRoute';
import { 
  Sparkles, Send, Settings, Home, 
  Loader2, X, Mail, EyeOff, 
  Users, Clock, ChevronLeft, ChevronRight, FileText
} from 'lucide-react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';

interface Question {
  id: string;
  type: 'short_text' | 'long_text' | 'multiple_choice' | 'checkbox';
  title: string;
  options?: { id: string; text: string }[];
}

interface Form {
  id: string;
  title: string;
  response_mode: 'anonymous' | 'collect_email' | 'verified_email';
  questions: Question[];
}

interface Response {
  id: string;
  respondent_email: string | null;
  answers: Record<string, any>;
  created_at: string;
}

export default function ResponsesPage() {
  const { form_id } = useParams();
  const { user } = useAuth();
  const router = useRouter();
  
  const [form, setForm] = useState<Form | null>(null);
  const [responses, setResponses] = useState<Response[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  
  // UI States
  const [activeTab, setActiveTab] = useState<'individual' | 'summary'>('summary');
  const [currentIndex, setCurrentIndex] = useState(0);
  
  // Modal States
  const [isPublishOpen, setIsPublishOpen] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isAiOpen, setIsAiOpen] = useState(false);

  // Fetch Data
  useEffect(() => {
    const fetchData = async () => {
      if (!user || !form_id) return;

      // Fetch Form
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
      setForm(formData);

      // Fetch Responses
      const { data: responseData, error: resError } = await supabase
        .from('responses')
        .select('*')
        .eq('form_id', form_id)
        .order('created_at', { ascending: false });

      if (!resError && responseData) {
        setResponses(responseData);
      }

      setIsLoading(false);
    };

    fetchData();
  }, [user, form_id, router]);

  if (isLoading) {
    return (
      <div className="flex h-screen items-center justify-center bg-[#F8FAFC] dark:bg-[#0B0C10]">
        <Loader2 className="h-8 w-8 animate-spin text-brand-primary" />
      </div>
    );
  }

  if (!form) return null;

  return (
    <ProtectedRoute>
      <div className="min-h-screen bg-[#F8FAFC] dark:bg-[#0B0C10] pb-20">
        
        {/* ================= WORKSPACE NAVBAR (State 3) ================= */}
        <nav className="sticky top-0 z-40 flex items-center justify-between px-4 py-3 bg-white/80 dark:bg-[#1F2833]/80 backdrop-blur-xl border-b border-gray-200 dark:border-white/10">
          <div className="flex items-center gap-4">
            <Link href={`/dashboard/editor/${form_id}`} className="p-2 rounded-full hover:bg-gray-100 dark:hover:bg-white/10 text-gray-500 dark:text-gray-400 transition-colors">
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
              className="flex items-center gap-2 rounded-full bg-brand-primary px-4 py-2 text-sm font-semibold text-[#0B0C10] hover:opacity-90 transition-opacity"
            >
              <Send className="h-4 w-4" /> Publish
            </button>
            <button 
              onClick={() => setIsSettingsOpen(true)}
              className="p-2 rounded-full hover:bg-gray-100 dark:hover:bg-white/10 text-gray-500 dark:text-gray-400"
            >
              <Settings className="h-5 w-5" />
            </button>
          </div>
        </nav>

        {/* ================= MAIN CONTENT ================= */}
        <main className="max-w-4xl mx-auto px-4 py-8">
          
          {/* Stats Header */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
            <div className="rounded-2xl bg-white dark:bg-[#1F2833] border border-gray-200 dark:border-white/5 p-6 shadow-sm">
              <div className="flex items-center gap-3 mb-2">
                <Users className="h-5 w-5 text-brand-primary" />
                <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Total Responses</p>
              </div>
              <p className="text-3xl font-bold text-[#0F172A] dark:text-white">{responses.length}</p>
            </div>
            <div className="rounded-2xl bg-white dark:bg-[#1F2833] border border-gray-200 dark:border-white/5 p-6 shadow-sm">
              <div className="flex items-center gap-3 mb-2">
                <Clock className="h-5 w-5 text-brand-primary" />
                <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Last Submitted</p>
              </div>
              <p className="text-lg font-semibold text-[#0F172A] dark:text-white truncate">
                {responses.length > 0 
                  ? new Date(responses[0].created_at).toLocaleDateString() 
                  : 'No data yet'}
              </p>
            </div>
            <div className="rounded-2xl bg-white dark:bg-[#1F2833] border border-gray-200 dark:border-white/5 p-6 shadow-sm">
              <div className="flex items-center gap-3 mb-2">
                <FileText className="h-5 w-5 text-brand-primary" />
                <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Questions</p>
              </div>
              <p className="text-3xl font-bold text-[#0F172A] dark:text-white">{form.questions.length}</p>
            </div>
          </div>

          {/* Empty State */}
          {responses.length === 0 ? (
            <div className="rounded-2xl bg-white dark:bg-[#1F2833] border border-gray-200 dark:border-white/5 p-12 text-center">
              <div className="h-16 w-16 rounded-full bg-brand-primary/10 flex items-center justify-center mx-auto mb-4">
                <Users className="h-8 w-8 text-brand-primary" />
              </div>
              <h3 className="text-xl font-bold text-[#0F172A] dark:text-white mb-2">No responses yet</h3>
              <p className="text-gray-500 dark:text-gray-400 mb-6">Share your form link to start collecting data.</p>
              <button 
                onClick={() => setIsPublishOpen(true)}
                className="rounded-full bg-brand-primary px-6 py-2 text-sm font-semibold text-[#0B0C10] hover:opacity-90"
              >
                Get Link
              </button>
            </div>
          ) : (
            <>
              {/* Tabs */}
              <div className="flex gap-2 mb-6 border-b border-gray-200 dark:border-white/10 pb-2">
                <button
                  onClick={() => setActiveTab('summary')}
                  className={`px-4 py-2 text-sm font-medium rounded-t-lg transition-colors ${
                    activeTab === 'summary' 
                      ? 'text-brand-primary border-b-2 border-brand-primary' 
                      : 'text-gray-500 dark:text-gray-400 hover:text-[#0F172A] dark:hover:text-white'
                  }`}
                >
                  Question Summary
                </button>
                <button
                  onClick={() => setActiveTab('individual')}
                  className={`px-4 py-2 text-sm font-medium rounded-t-lg transition-colors ${
                    activeTab === 'individual' 
                      ? 'text-brand-primary border-b-2 border-brand-primary' 
                      : 'text-gray-500 dark:text-gray-400 hover:text-[#0F172A] dark:hover:text-white'
                  }`}
                >
                  Individual Responses
                </button>
              </div>

              {/* SUMMARY VIEW */}
              {activeTab === 'summary' && (
                <div className="space-y-6">
                  {form.questions.map((q, qIndex) => {
                    // Aggregate answers for this specific question
                    const answersForQ = responses
                      .map(r => r.answers[q.id])
                      .filter(a => a !== undefined && a !== null && a !== '');

                    return (
                      <div key={q.id} className="rounded-xl bg-white dark:bg-[#1F2833] border border-gray-200 dark:border-white/5 shadow-sm p-6">
                        <h3 className="text-lg font-medium text-[#0F172A] dark:text-white mb-1">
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
                              <div key={idx} className="p-3 rounded-lg bg-gray-50 dark:bg-black/20 text-sm text-[#0F172A] dark:text-gray-200">
                                {Array.isArray(ans) ? ans.join(', ') : ans}
                              </div>
                            ))
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}

              {/* INDIVIDUAL VIEW */}
              {activeTab === 'individual' && (
                <div className="rounded-xl bg-white dark:bg-[#1F2833] border border-gray-200 dark:border-white/5 shadow-sm p-6">
                  <div className="flex items-center justify-between mb-6 pb-4 border-b border-gray-100 dark:border-white/5">
                    <div>
                      <p className="text-xs text-gray-500 dark:text-gray-400 uppercase tracking-wide mb-1">
                        Response {currentIndex + 1} of {responses.length}
                      </p>
                      <h3 className="text-lg font-bold text-[#0F172A] dark:text-white">
                        {responses[currentIndex].respondent_email || 'Anonymous User'}
                      </h3>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => setCurrentIndex(Math.max(0, currentIndex - 1))}
                        disabled={currentIndex === 0}
                        className="p-2 rounded-full hover:bg-gray-100 dark:hover:bg-white/10 disabled:opacity-30 disabled:cursor-not-allowed text-gray-600 dark:text-gray-300"
                      >
                        <ChevronLeft className="h-5 w-5" />
                      </button>
                      <button
                        onClick={() => setCurrentIndex(Math.min(responses.length - 1, currentIndex + 1))}
                        disabled={currentIndex === responses.length - 1}
                        className="p-2 rounded-full hover:bg-gray-100 dark:hover:bg-white/10 disabled:opacity-30 disabled:cursor-not-allowed text-gray-600 dark:text-gray-300"
                      >
                        <ChevronRight className="h-5 w-5" />
                      </button>
                    </div>
                  </div>

                  <div className="space-y-6">
                    {form.questions.map((q, qIndex) => {
                      const answer = responses[currentIndex].answers[q.id];
                      return (
                        <div key={q.id} className="border-b border-gray-100 dark:border-white/5 last:border-0 pb-4 last:pb-0">
                          <p className="text-sm font-medium text-gray-500 dark:text-gray-400 mb-2">
                            {qIndex + 1}. {q.title}
                          </p>
                          <p className="text-[#0F172A] dark:text-white text-base">
                            {answer ? (Array.isArray(answer) ? answer.join(', ') : answer) : <span className="text-gray-400 italic">No answer</span>}
                          </p>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </>
          )}
        </main>

        {/* ================= MODALS (Same as Editor) ================= */}
        
        {/* Publish Modal */}
        {isPublishOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4" onClick={() => setIsPublishOpen(false)}>
            <div className="w-full max-w-md rounded-2xl bg-white dark:bg-[#1F2833] p-6 shadow-2xl border border-gray-200 dark:border-white/10" onClick={(e) => e.stopPropagation()}>
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-lg font-bold text-[#0F172A] dark:text-white">Publish Form</h3>
                <button onClick={() => setIsPublishOpen(false)} className="text-gray-400 hover:text-gray-600"><X className="h-5 w-5" /></button>
              </div>
              <div className="flex items-center gap-2 bg-gray-100 dark:bg-black/30 rounded-lg p-3 mb-6">
                <code className="flex-1 text-sm text-gray-600 dark:text-gray-300 truncate">{`${window.location.origin}/view/${form_id}`}</code>
                <button onClick={() => navigator.clipboard.writeText(`${window.location.origin}/view/${form_id}`)} className="text-brand-primary text-sm font-medium hover:underline">Copy</button>
              </div>
              <div className="flex justify-end">
                <button onClick={() => setIsPublishOpen(false)} className="rounded-full bg-brand-primary px-6 py-2 text-sm font-semibold text-[#0B0C10] hover:opacity-90">Done</button>
              </div>
            </div>
          </div>
        )}

        {/* Settings Modal */}
        {isSettingsOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4" onClick={() => setIsSettingsOpen(false)}>
            <div className="w-full max-w-md rounded-2xl bg-white dark:bg-[#1F2833] p-6 shadow-2xl border border-gray-200 dark:border-white/10" onClick={(e) => e.stopPropagation()}>
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-lg font-bold text-[#0F172A] dark:text-white">Form Settings</h3>
                <button onClick={() => setIsSettingsOpen(false)} className="text-gray-400 hover:text-gray-600"><X className="h-5 w-5" /></button>
              </div>
              <div className="space-y-4">
                <div className="flex items-center justify-between p-3 rounded-lg bg-gray-50 dark:bg-black/20">
                  <div className="flex items-center gap-3">
                    <Mail className="h-5 w-5 text-gray-500" />
                    <div>
                      <p className="text-sm font-medium text-[#0F172A] dark:text-white">Response Mode</p>
                      <p className="text-xs text-gray-500">{form.response_mode === 'anonymous' ? 'Anonymous' : 'Collect Emails'}</p>
                    </div>
                  </div>
                </div>
              </div>
              <div className="flex justify-end mt-6">
                <button onClick={() => setIsSettingsOpen(false)} className="rounded-full bg-brand-primary px-6 py-2 text-sm font-semibold text-[#0B0C10] hover:opacity-90">Close</button>
              </div>
            </div>
          </div>
        )}

        {/* AI Modal */}
        {isAiOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4" onClick={() => setIsAiOpen(false)}>
            <div className="w-full max-w-sm rounded-2xl bg-white dark:bg-[#1F2833] p-8 text-center shadow-2xl border border-gray-200 dark:border-white/10" onClick={(e) => e.stopPropagation()}>
              <div className="h-16 w-16 rounded-full bg-brand-primary/10 flex items-center justify-center mx-auto mb-4">
                <Sparkles className="h-8 w-8 text-brand-primary" />
              </div>
              <h3 className="text-xl font-bold text-[#0F172A] dark:text-white mb-2">AI Form Generation</h3>
              <p className="text-sm text-gray-500 dark:text-gray-400 mb-6">Coming Soon! ✨</p>
              <button onClick={() => setIsAiOpen(false)} className="w-full rounded-full bg-brand-primary px-6 py-2 text-sm font-semibold text-[#0B0C10] hover:opacity-90">Got it</button>
            </div>
          </div>
        )}

      </div>
    </ProtectedRoute>
  );
}