'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/lib/supabase';
import { Plus, FileText, MoreHorizontal, Loader2 } from 'lucide-react';
import { motion, useReducedMotion } from 'framer-motion';
import type { Form, Question } from '@/types/form';
import { EASE_OUT, STAGGER_DELAY } from '@/lib/motion';

export default function DashboardPage() {
  const { user } = useAuth();
  const router = useRouter();
  const prefersReducedMotion = useReducedMotion();

  const [forms, setForms] = useState<Form[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchForms = async () => {
      if (!user) return;

      const { data, error } = await supabase
        .from('forms')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false });

      if (error) console.error('Error fetching forms:', error);
      else setForms((data || []) as Form[]);

      setIsLoading(false);
    };

    fetchForms();
  }, [user]);

  const handleCreateNew = async () => {
    if (!user) return;

    const { data, error } = await supabase
      .from('forms')
      .insert([{ user_id: user.id, title: 'Untitled Form' }])
      .select()
      .single();

    if (error) {
      console.error('Error creating form:', error);
      return;
    }

    router.push(`/dashboard/editor/${data.id}`);
  };

  const totalQuestions = forms.reduce(
    (acc, form) => acc + ((form.questions as Question[] | undefined)?.length || 0),
    0
  );

  return (
    <div className="p-6 md:p-10 max-w-7xl mx-auto">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-surface-light-text dark:text-surface-dark-text">
            Welcome back, {user?.email?.split('@')[0]}
          </h1>
          <p className="text-muted-light dark:text-muted-dark mt-1">
            Here&apos;s what&apos;s happening with your polls today.
          </p>
        </div>

        <button
          onClick={handleCreateNew}
          className="flex items-center gap-2 rounded-full bg-brand-primary px-5 py-2.5 text-sm font-semibold text-surface-dark-text shadow-lg shadow-brand-primary/20 animate-press"
        >
          <Plus className="h-4 w-4" /> Create New Form
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
        <div className="rounded-2xl bg-surface-light-card dark:bg-surface-dark-card p-6 border border-gray-200 dark:border-white/5 shadow-sm">
          <p className="text-sm text-gray-500 dark:text-gray-400">Total Forms</p>
          <p className="text-3xl font-bold text-surface-light-text dark:text-surface-dark-text mt-1">{forms.length}</p>
        </div>
        <div className="rounded-2xl bg-surface-light-card dark:bg-surface-dark-card p-6 border border-gray-200 dark:border-white/5 shadow-sm">
          <p className="text-sm text-gray-500 dark:text-gray-400">Total Questions</p>
          <p className="text-3xl font-bold text-surface-light-text dark:text-surface-dark-text mt-1">
            {totalQuestions}
          </p>
        </div>
        <div className="rounded-2xl bg-surface-light-card dark:bg-surface-dark-card p-6 border border-gray-200 dark:border-white/5 shadow-sm">
          <p className="text-sm text-gray-500 dark:text-gray-400">Active Polls</p>
          <p className="text-3xl font-bold text-brand-primary mt-1">{forms.length}</p>
        </div>
      </div>

      <div className="rounded-2xl bg-surface-light-card dark:bg-surface-dark-card border border-gray-200 dark:border-white/5 shadow-sm overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-200 dark:border-white/5 flex items-center justify-between">
          <h2 className="text-lg font-semibold text-surface-light-text dark:text-surface-dark-text">Recent Forms</h2>
        </div>

        {isLoading ? (
          <div className="p-10 flex justify-center">
            <Loader2 className="h-8 w-8 animate-spin text-brand-primary" />
          </div>
        ) : forms.length === 0 ? (
          <div className="p-10 text-center text-gray-500 dark:text-gray-400">
            No forms yet. Click &quot;Create New Form&quot; to get started!
          </div>
        ) : (
          <div className="divide-y divide-gray-200 dark:divide-white/5">
            {forms.map((form, index) => (
              <motion.div
                key={form.id}
                initial={{ opacity: 0, y: prefersReducedMotion ? 0 : 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  duration: 0.3,
                  ease: EASE_OUT,
                  delay: prefersReducedMotion ? 0 : Math.min(index * STAGGER_DELAY, 0.5),
                }}
              >
                <Link
                  href={`/dashboard/editor/${form.id}`}
                  className="block px-6 py-4 flex items-center justify-between hover:bg-gray-50 dark:hover:bg-white/5 transition-colors"
                >
                  <div className="flex items-center gap-4">
                    <div className="h-10 w-10 rounded-lg bg-brand-primary/10 flex items-center justify-center text-brand-primary">
                      <FileText className="h-5 w-5" />
                    </div>
                    <div>
                      <h3 className="font-medium text-surface-light-text dark:text-surface-dark-text">{form.title}</h3>
                      <p className="text-sm text-gray-500 dark:text-gray-400">
                        {(form.questions as Question[] | undefined)?.length || 0} questions • {new Date(form.created_at).toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                  <span
                    aria-hidden
                    className="p-2 rounded-full hover:bg-gray-200 dark:hover:bg-white/10 text-gray-400"
                  >
                    <MoreHorizontal className="h-5 w-5" />
                  </span>
                </Link>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
