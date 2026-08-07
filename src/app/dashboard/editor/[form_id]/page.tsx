'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/lib/supabase';
import ProtectedRoute from '@/components/ProtectedRoute';
import QuestionCard from '@/components/QuestionCard';
import PublishModal from '@/components/modals/PublishModal';
import SettingsModal, { type FormSettings } from '@/components/modals/SettingsModal';
import AiModal from '@/components/modals/AiModal';
import { Sparkles, Send, BarChart3, Settings, Home, Loader2, Plus, Save, Check } from 'lucide-react';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import type { Question, Form } from '@/types/form';
import { validateQuestions } from '@/lib/validation';
import { EASE_OUT, STAGGER_DELAY } from '@/lib/motion';

export default function EditorPage() {
  const { form_id } = useParams();
  const { user } = useAuth();
  const router = useRouter();
  const prefersReducedMotion = useReducedMotion();

  const [form, setForm] = useState<Form | null>(null);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [formData, setFormData] = useState({ title: '', description: '' });
  const [formSettings, setFormSettings] = useState<FormSettings>({
    response_mode: 'anonymous',
    limit_one_response: false,
  });

  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [showSaved, setShowSaved] = useState(false);

  const [isPublishOpen, setIsPublishOpen] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isAiOpen, setIsAiOpen] = useState(false);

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

      setForm(data as Form);
      setFormData({ title: data.title || '', description: data.description || '' });
      setFormSettings({
        response_mode: data.response_mode || 'anonymous',
        limit_one_response: data.limit_one_response || false,
      });
      setQuestions(data.questions || []);
      setIsLoading(false);
    };

    fetchForm();
  }, [user, form_id, router]);

  const addQuestion = () => {
    const newQuestion: Question = {
      id: crypto.randomUUID(),
      type: 'short_text',
      title: '',
      description: '',
      placeholder: '',
      required: false,
      options: [],
    };
    setQuestions([...questions, newQuestion]);
  };

  const updateQuestion = (id: string, field: keyof Question, value: unknown) => {
    setQuestions(questions.map((q) => (q.id === id ? ({ ...q, [field]: value } as Question) : q)));
  };

  const deleteQuestion = (id: string) => {
    setQuestions(questions.filter((q) => q.id !== id));
  };

  const persistForm = async (overrides?: { settings?: FormSettings }) => {
    if (!user || !form_id) return;

    const settings = overrides?.settings ?? formSettings;
    if (!validateQuestions(questions)) {
      console.error('Form contains invalid questions; not saving.');
      return;
    }

    setIsSaving(true);
    const { error } = await supabase
      .from('forms')
      .update({
        title: formData.title,
        description: formData.description,
        response_mode: settings.response_mode,
        limit_one_response: settings.limit_one_response,
        questions,
      })
      .eq('id', form_id)
      .eq('user_id', user.id);

    if (error) {
      console.error('Error saving form:', error);
    } else {
      setShowSaved(true);
      window.setTimeout(() => setShowSaved(false), 2000);
    }
    setIsSaving(false);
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
    <ProtectedRoute>
      <div className="min-h-screen bg-surface-light-bg dark:bg-surface-dark-bg pb-20">
        <nav className="sticky top-0 z-40 flex items-center justify-between px-4 py-3 bg-white/80 dark:bg-surface-dark-card/80 backdrop-blur-xl border-b border-gray-200 dark:border-white/10">
          <div className="flex items-center gap-4">
            <Link
              href="/"
              aria-label="Go home"
              className="p-2 rounded-full hover:bg-gray-100 dark:hover:bg-white/10 text-gray-500 dark:text-gray-400 transition-colors"
            >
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
              className="flex items-center gap-2 rounded-full bg-brand-primary px-4 py-2 text-sm font-semibold text-surface-dark-text hover:opacity-90 transition-opacity animate-press"
            >
              <Send className="h-4 w-4" /> Publish
            </button>
            <Link
              href={`/dashboard/responses/${form_id}`}
              aria-label="View responses"
              className="p-2 rounded-full hover:bg-gray-100 dark:hover:bg-white/10 text-gray-500 dark:text-gray-400 transition-colors"
            >
              <BarChart3 className="h-5 w-5" />
            </Link>
            <button
              onClick={() => setIsSettingsOpen(true)}
              aria-label="Form settings"
              className="p-2 rounded-full hover:bg-gray-100 dark:hover:bg-white/10 text-gray-500 dark:text-gray-400 transition-colors"
            >
              <Settings className="h-5 w-5" />
            </button>
          </div>
        </nav>

        <main className="max-w-3xl mx-auto px-4 py-8 space-y-6">
          <div className="rounded-2xl bg-surface-light-card dark:bg-surface-dark-card border-t-4 border-t-brand-primary border border-gray-200 dark:border-white/5 shadow-sm p-6">
            <input
              type="text"
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              placeholder="Untitled Form"
              className="w-full text-3xl font-bold text-surface-light-text dark:text-surface-dark-text bg-transparent border-none focus:outline-none focus:ring-0 placeholder-gray-300 dark:placeholder-gray-600 mb-3"
            />
            <textarea
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              placeholder="Form description"
              className="w-full text-sm text-muted-light dark:text-muted-dark bg-transparent border-none focus:outline-none focus:ring-0 resize-none placeholder-gray-300 dark:placeholder-gray-600"
              rows={2}
            />
          </div>

          <AnimatePresence initial={false}>
            {questions.map((q, index) => (
              <motion.div
                key={q.id}
                initial={{ opacity: 0, y: prefersReducedMotion ? 0 : 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: prefersReducedMotion ? 0 : -8, scale: prefersReducedMotion ? 1 : 0.98 }}
                transition={{
                  duration: 0.3,
                  ease: EASE_OUT,
                  delay: prefersReducedMotion ? 0 : Math.min(index * STAGGER_DELAY, 0.4),
                }}
              >
                <QuestionCard
                  question={q}
                  index={index}
                  onUpdate={updateQuestion}
                  onDelete={deleteQuestion}
                />
              </motion.div>
            ))}
          </AnimatePresence>

          <button
            onClick={addQuestion}
            className="w-full rounded-2xl border-2 border-dashed border-gray-300 dark:border-gray-700 p-5 flex items-center justify-center gap-2 text-gray-500 dark:text-gray-400 hover:border-brand-primary hover:text-brand-primary hover:bg-brand-primary/5 dark:hover:bg-brand-primary/10 transition-colors animate-press"
          >
            <Plus className="h-5 w-5" />
            <span className="font-medium">Add Question</span>
          </button>

          <button
            onClick={() => persistForm()}
            disabled={isSaving}
            className="fixed bottom-8 right-8 flex items-center gap-2 rounded-full bg-surface-light-text dark:bg-white px-6 py-3 text-sm font-semibold text-white dark:text-surface-dark-text shadow-xl animate-press disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {showSaved ? (
              <>
                <Check className="h-4 w-4" /> Saved!
              </>
            ) : (
              <>
                <Save className="h-4 w-4" /> {isSaving ? 'Saving...' : 'Save Changes'}
              </>
            )}
          </button>
        </main>

        <PublishModal open={isPublishOpen} onClose={() => setIsPublishOpen(false)} formId={String(form_id)} />
        <SettingsModal
          open={isSettingsOpen}
          onClose={() => setIsSettingsOpen(false)}
          settings={formSettings}
          onSave={(settings) => {
            setFormSettings(settings);
            persistForm({ settings });
          }}
        />
        <AiModal open={isAiOpen} onClose={() => setIsAiOpen(false)} />
      </div>
    </ProtectedRoute>
  );
}
