'use client';
import { useAuth } from '@/contexts/AuthContext';
import { ArrowLeft } from 'lucide-react';
import Link from 'next/link';

export default function SettingsPage() {
  const { user } = useAuth();
  return (
    <div className="p-6 md:p-10 max-w-3xl mx-auto">
      <Link href="/dashboard" className="flex items-center gap-2 text-sm text-gray-500 hover:text-brand-primary mb-6">
        <ArrowLeft className="h-4 w-4" /> Back to Dashboard
      </Link>
      <h1 className="text-2xl font-bold text-surface-light-text dark:text-surface-dark-text mb-6">Account Settings</h1>
      
      <div className="rounded-2xl bg-surface-light-card dark:bg-surface-dark-card border border-gray-200 dark:border-white/5 p-6">
        <h2 className="text-lg font-semibold text-surface-light-text dark:text-surface-dark-text mb-4">Profile Information</h2>
        <div className="space-y-4">
          <div>
            <label className="text-xs font-medium text-gray-500 uppercase">Email Address</label>
            <p className="text-surface-light-text dark:text-surface-dark-text mt-1">{user?.email}</p>
          </div>
          <div>
            <label className="text-xs font-medium text-gray-500 uppercase">User ID</label>
            <p className="text-xs font-mono text-gray-400 mt-1 break-all">{user?.id}</p>
          </div>
        </div>
      </div>
    </div>
  );
}