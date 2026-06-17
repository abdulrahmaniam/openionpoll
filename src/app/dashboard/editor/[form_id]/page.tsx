'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/lib/supabase';
import ProtectedRoute from '@/components/ProtectedRoute';
import QuestionCard from '@/components/QuestionCard';
import {
  Sparkles, Send, BarChart3, Settings, Home,
  Loader2, Plus, Save, Check, X, Mail, EyeOff
} from 'lucide-react';
import Link from 'next/link';

interface Question {
  id: string;
  type: 'short_text' | 'long_text' | 'multiple_choice';
  title: string;
  description?: string;
  placeholder?: string;
  required: boolean;
  options?: { id: string; text: string }[];
}

export default function EditorPage() {
  const { form_id } = useParams();
  const { user } = useAuth();
  const router = useRouter();

  const [form, setForm] = useState<any>(null);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [formData, setFormData] = useState({ title: '', description: '' });
  const [formSettings, setFormSettings] = useState({ 
  response_mode: 'anonymous', 
  limit_one_response: false 
});

  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [showSaved, setShowSaved] = useState(false);

  // Modal States
  const [isPublishOpen, setIsPublishOpen] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isAiOpen, setIsAiOpen] = useState(false);

  // Fetch Form Data
  useEffect(() => {
    const fetchForm = async () => {
      if (!user || !form_id) return;

      const { data, error } = await supabase
        .from('forms')
        .select('*')
        .eq('id', form_id)
        .eq('user_id', user.id)
        .single();

      if (error) {
        console.error('Error fetching form:', error);
        router.push('/dashboard');
        return;
      }

      setForm(data);
      setFormData({ title: data.title || '', description: data.description || '' });
      setFormSettings({ 
  response_mode: data.response_mode || 'anonymous', 
  limit_one_response: data.limit_one_response || false
});
      setQuestions(data.questions || []);
      setIsLoading(false);
    };

    fetchForm();
  }, [user, form_id, router]);

  // Question Management
  const addQuestion = () => {
    const newQuestion: Question = {
      id: crypto.randomUUID(),
      type: 'short_text',
      title: '',
      description: '',
      placeholder: '',
      required: false,
      options: []
    };
    setQuestions([...questions, newQuestion]);
  };

  const updateQuestion = (id: string, field: keyof Question, value: any) => {
    setQuestions(questions.map(q => q.id === id ? { ...q, [field]: value } : q));
  };

  const deleteQuestion = (id: string) => {
    setQuestions(questions.filter(q => q.id !== id));
  };

  // Save Form (Title, Description, Settings, Questions)
  const saveForm = async () => {
    if (!user || !form_id) return;
    setIsSaving(true);

    const { error } = await supabase
      .from('forms')
      .update({
        title: formData.title,
        description: formData.description,
        response_mode: formSettings.response_mode,
        limit_one_response: formSettings.limit_one_response,
        questions: questions
      })
      .eq('id', form_id)
      .eq('user_id', user.id);

    if (error) {
      console.error('Error saving form:', error);
    } else {
      setShowSaved(true);
      setTimeout(() => setShowSaved(false), 2000);
    }

    setIsSaving(false);
  };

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

        {/* WORKSPACE NAVBAR */}
        <nav className="sticky top-0 z-40 flex items-center justify-between px-4 py-3 bg-white/80 dark:bg-[#1F2833]/80 backdrop-blur-xl border-b border-gray-200 dark:border-white/10">
          <div className="flex items-center gap-4">
            <Link href="/" className="p-2 rounded-full hover:bg-gray-100 dark:hover:bg-white/10 text-gray-500 dark:text-gray-400 transition-colors">
              <Home className="h-5 w-5" />
            </Link>
            <h2 className="text-sm font-medium text-gray-500 dark:text-gray-400 hidden sm:block truncate max-w-[200px]">
              {formData.title || 'Untitled Form'}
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
            <Link href={`/dashboard/responses/${form_id}`} className="p-2 rounded-full hover:bg-gray-100 dark:hover:bg-white/10 text-gray-500 dark:text-gray-400">
              <BarChart3 className="h-5 w-5" />
            </Link>
            <button
              onClick={() => setIsSettingsOpen(true)}
              className="p-2 rounded-full hover:bg-gray-100 dark:hover:bg-white/10 text-gray-500 dark:text-gray-400"
            >
              <Settings className="h-5 w-5" />
            </button>
          </div>
        </nav>

        {/* MAIN CANVAS */}
        <main className="max-w-3xl mx-auto px-4 py-8 space-y-6">
          <div className="rounded-2xl bg-white dark:bg-[#1F2833] border-t-4 border-t-brand-primary border border-gray-200 dark:border-white/5 shadow-sm p-6">
            <input
              type="text"
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              placeholder="Untitled Form"
              className="w-full text-3xl font-bold text-[#0F172A] dark:text-white bg-transparent border-none focus:outline-none focus:ring-0 placeholder-gray-300 dark:placeholder-gray-600 mb-3"
            />
            <textarea
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              placeholder="Form description"
              className="w-full text-sm text-gray-600 dark:text-gray-400 bg-transparent border-none focus:outline-none focus:ring-0 resize-none placeholder-gray-300 dark:placeholder-gray-600"
              rows={2}
            />
          </div>

          {questions.map((q, index) => (
            <QuestionCard
              key={q.id}
              question={q}
              index={index}
              onUpdate={updateQuestion}
              onDelete={deleteQuestion}
            />
          ))}

          <button
            onClick={addQuestion}
            className="w-full rounded-2xl border-2 border-dashed border-gray-300 dark:border-gray-700 p-5 flex items-center justify-center gap-2 text-gray-500 dark:text-gray-400 hover:border-brand-primary hover:text-brand-primary hover:bg-brand-primary/5 dark:hover:bg-brand-primary/10 transition-all"
          >
            <Plus className="h-5 w-5" />
            <span className="font-medium">Add Question</span>
          </button>

          <button
            onClick={saveForm}
            disabled={isSaving}
            className="fixed bottom-8 right-8 flex items-center gap-2 rounded-full bg-[#0F172A] dark:bg-white px-6 py-3 text-sm font-semibold text-white dark:text-[#0B0C10] shadow-xl hover:scale-105 transition-transform disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {showSaved ? (
              <><Check className="h-4 w-4" /> Saved!</>
            ) : (
              <><Save className="h-4 w-4" /> {isSaving ? 'Saving...' : 'Save Changes'}</>
            )}
          </button>
        </main>

        {/* ================= MODALS ================= */}

        {/* 1. PUBLISH MODAL (Fixed: Click outside to close) */}
        {isPublishOpen && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4"
            onClick={() => setIsPublishOpen(false)} // Close on backdrop click
          >
            <div
              className="w-full max-w-md rounded-2xl bg-white dark:bg-[#1F2833] p-6 shadow-2xl border border-gray-200 dark:border-white/10"
              onClick={(e) => e.stopPropagation()} // Prevent closing when clicking inside
            >
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-lg font-bold text-[#0F172A] dark:text-white">Publish Form</h3>
                <button onClick={() => setIsPublishOpen(false)} className="text-gray-400 hover:text-gray-600"><X className="h-5 w-5" /></button>
              </div>
              <p className="text-sm text-gray-500 dark:text-gray-400 mb-6">
                Your form is ready to collect responses. Share the link below.
              </p>
              <div className="flex items-center gap-2 bg-gray-100 dark:bg-black/30 rounded-lg p-3 mb-6">
                <code className="flex-1 text-sm text-gray-600 dark:text-gray-300 truncate">
                  {`${window.location.origin}/view/${form_id}`}
                </code>
                <button
                  onClick={() => navigator.clipboard.writeText(`${window.location.origin}/view/${form_id}`)}
                  className="text-brand-primary text-sm font-medium hover:underline"
                >
                  Copy
                </button>
              </div>
              <div className="flex justify-end">
                <button
                  onClick={() => setIsPublishOpen(false)}
                  className="rounded-full bg-brand-primary px-6 py-2 text-sm font-semibold text-[#0B0C10] hover:opacity-90"
                >
                  Done
                </button>
              </div>
            </div>
          </div>
        )}

        {/* SETTINGS MODAL */}
        {isSettingsOpen && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4"
            onClick={() => setIsSettingsOpen(false)}
          >
            <div
              className="w-full max-w-md rounded-2xl bg-white dark:bg-[#1F2833] p-6 shadow-2xl border border-gray-200 dark:border-white/10"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-lg font-bold text-[#0F172A] dark:text-white">Form Settings</h3>
                <button onClick={() => setIsSettingsOpen(false)} className="text-gray-400 hover:text-gray-600"><X className="h-5 w-5" /></button>
              </div>

              {/* Response Mode - Mutually Exclusive */}
              <div className="mb-6">
                <label className="text-sm font-medium text-[#0F172A] dark:text-white mb-3 block">Response Collection</label>
                <div className="space-y-2">
                  <label className="flex items-center gap-3 p-3 rounded-lg bg-gray-50 dark:bg-black/20 cursor-pointer hover:bg-gray-100 dark:hover:bg-white/5 transition-colors">
                    <input
                      type="radio"
                      name="responseMode"
                      value="anonymous"
                      checked={formSettings.response_mode === 'anonymous'}
                      onChange={(e) => setFormSettings({ ...formSettings, response_mode: e.target.value })}
                      className="h-4 w-4 text-brand-primary border-gray-300 focus:ring-brand-primary"
                    />
                    <div className="flex-1">
                      <p className="text-sm font-medium text-[#0F172A] dark:text-white">Don't collect emails</p>
                      <p className="text-xs text-gray-500">Respondents can submit anonymously</p>
                    </div>
                  </label>

                  <label className="flex items-center gap-3 p-3 rounded-lg bg-gray-50 dark:bg-black/20 cursor-pointer hover:bg-gray-100 dark:hover:bg-white/5 transition-colors">
                    <input
                      type="radio"
                      name="responseMode"
                      value="collect_email"
                      checked={formSettings.response_mode === 'collect_email'}
                      onChange={(e) => setFormSettings({ ...formSettings, response_mode: e.target.value })}
                      className="h-4 w-4 text-brand-primary border-gray-300 focus:ring-brand-primary"
                    />
                    <div className="flex-1">
                      <p className="text-sm font-medium text-[#0F172A] dark:text-white">Collect email addresses</p>
                      <p className="text-xs text-gray-500">Require sign-in to submit</p>
                    </div>
                  </label>

                  <label className="flex items-center gap-3 p-3 rounded-lg bg-gray-50 dark:bg-black/20 cursor-pointer hover:bg-gray-100 dark:hover:bg-white/5 transition-colors opacity-50">
                    <input
                      type="radio"
                      name="responseMode"
                      value="verified_email"
                      disabled
                      className="h-4 w-4 text-brand-primary border-gray-300"
                    />
                    <div className="flex-1">
                      <p className="text-sm font-medium text-[#0F172A] dark:text-white">Collect verified emails</p>
                      <p className="text-xs text-gray-500">Coming Soon ✨</p>
                    </div>
                  </label>
                </div>
              </div>

              {/* Limit One Response Toggle */}
              <div className="mb-6">
                <div className="flex items-center justify-between p-3 rounded-lg bg-gray-50 dark:bg-black/20">
                  <div>
                    <p className="text-sm font-medium text-[#0F172A] dark:text-white">Limit to one response</p>
                    <p className="text-xs text-gray-500">Prevent duplicate submissions</p>
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input
                      type="checkbox"
                      checked={formSettings.limit_one_response || false}
                      onChange={(e) => setFormSettings({ ...formSettings, limit_one_response: e.target.checked })}
                      className="sr-only peer"
                    />
                    <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer dark:bg-gray-700 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-brand-primary"></div>
                  </label>
                </div>
              </div>

              <div className="flex justify-end gap-3">
                <button
                  onClick={() => setIsSettingsOpen(false)}
                  className="px-4 py-2 text-sm text-gray-600 dark:text-gray-400 hover:text-[#0F172A] dark:hover:text-white"
                >
                  Cancel
                </button>
                <button
                  onClick={() => { saveForm(); setIsSettingsOpen(false); }}
                  className="rounded-full bg-brand-primary px-6 py-2 text-sm font-semibold text-[#0B0C10] hover:opacity-90"
                >
                  Save Settings
                </button>
              </div>
            </div>
          </div>
        )}
        {/* 3. AI FORM MODAL (Coming Soon) */}
        {isAiOpen && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4"
            onClick={() => setIsAiOpen(false)}
          >
            <div
              className="w-full max-w-sm rounded-2xl bg-white dark:bg-[#1F2833] p-8 text-center shadow-2xl border border-gray-200 dark:border-white/10"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="h-16 w-16 rounded-full bg-brand-primary/10 flex items-center justify-center mx-auto mb-4">
                <Sparkles className="h-8 w-8 text-brand-primary" />
              </div>
              <h3 className="text-xl font-bold text-[#0F172A] dark:text-white mb-2">AI Form Generation</h3>
              <p className="text-sm text-gray-500 dark:text-gray-400 mb-6">
                Our AI assistant is currently being trained to help you build forms automatically. Coming Soon! ✨
              </p>
              <button
                onClick={() => setIsAiOpen(false)}
                className="w-full rounded-full bg-brand-primary px-6 py-2 text-sm font-semibold text-[#0B0C10] hover:opacity-90"
              >
                Got it
              </button>
            </div>
          </div>
        )}

      </div>
    </ProtectedRoute>
  );
}