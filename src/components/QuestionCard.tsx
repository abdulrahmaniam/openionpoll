'use client';

import { useState, useRef, useEffect } from 'react';
import { Trash2, GripVertical, Plus, X, AlignLeft, ChevronDown, Check } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

interface Option {
  id: string;
  text: string;
}

interface Question {
  id: string;
  type: 'short_text' | 'long_text' | 'multiple_choice';
  title: string;
  description?: string;
  placeholder?: string; // NEW: Custom placeholder text
  required: boolean;
  options?: Option[];
}

interface QuestionCardProps {
  question: Question;
  index: number;
  onUpdate: (id: string, field: keyof Question, value: any) => void;
  onDelete: (id: string) => void;
}

const QUESTION_TYPES = [
  { value: 'short_text', label: 'Short Answer' },
  { value: 'long_text', label: 'Paragraph' },
  { value: 'multiple_choice', label: 'Multiple Choice' },
];

export default function QuestionCard({ question, index, onUpdate, onDelete }: QuestionCardProps) {
  const [isTypeMenuOpen, setIsTypeMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  // Close dropdown when clicking outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setIsTypeMenuOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);
  
  const addOption = () => {
    const newOption = { id: crypto.randomUUID(), text: `Option ${question.options?.length ? question.options.length + 1 : 1}` };
    onUpdate(question.id, 'options', [...(question.options || []), newOption]);
  };

  const updateOption = (optionId: string, text: string) => {
    const updatedOptions = question.options?.map(opt => 
      opt.id === optionId ? { ...opt, text } : opt
    );
    onUpdate(question.id, 'options', updatedOptions);
  };

  const deleteOption = (optionId: string) => {
    const updatedOptions = question.options?.filter(opt => opt.id !== optionId);
    onUpdate(question.id, 'options', updatedOptions);
  };

  const currentTypeLabel = QUESTION_TYPES.find(t => t.value === question.type)?.label || 'Short Answer';

  return (
    // REMOVED overflow-hidden so the dropdown doesn't get clipped
    <div className="group rounded-xl bg-white dark:bg-[#1F2833] border border-gray-200 dark:border-white/5 shadow-sm hover:shadow-md transition-all duration-200">
      
      {/* Top Accent Line (Added rounded-t-xl to match card) */}
      <div className="h-1 w-full bg-brand-primary rounded-t-xl" />

      <div className="p-6">
        
        {/* ROW 1: Title & Delete */}
        <div className="flex items-start gap-4 mb-2">
          <GripVertical className="h-5 w-5 text-gray-300 dark:text-gray-600 mt-1.5 cursor-grab active:cursor-grabbing opacity-0 group-hover:opacity-100 transition-opacity flex-shrink-0" />
          
          <input
            type="text"
            value={question.title}
            onChange={(e) => onUpdate(question.id, 'title', e.target.value)}
            placeholder={`Question ${index + 1}`}
            className="flex-1 text-xl font-medium text-[#0F172A] dark:text-white bg-transparent border-none focus:outline-none focus:ring-0 placeholder-gray-300 dark:placeholder-gray-600"
          />

          <button 
            onClick={() => onDelete(question.id)}
            className="p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-full transition-all opacity-0 group-hover:opacity-100 flex-shrink-0"
          >
            <Trash2 className="h-5 w-5" />
          </button>
        </div>

        {/* ROW 2: Description (Aligned perfectly with title using pl-9) */}
        <div className="flex items-center gap-4 mb-6 pl-9">
          <AlignLeft className="h-4 w-4 text-gray-400 dark:text-gray-500 flex-shrink-0" />
          <input
            type="text"
            value={question.description || ''}
            onChange={(e) => onUpdate(question.id, 'description', e.target.value)}
            placeholder="Description (optional)"
            className="flex-1 text-sm text-gray-500 dark:text-gray-400 bg-transparent border-none focus:outline-none focus:ring-0 placeholder-gray-400 dark:placeholder-gray-600"
          />
        </div>

        {/* Divider */}
        <div className="h-px w-full bg-gray-100 dark:bg-white/5 mb-6" />

        {/* ROW 3: Controls (Aligned perfectly) */}
        <div className="flex items-center justify-between mb-6 pl-9">
          
          {/* CUSTOM ANIMATED DROPDOWN */}
          <div className="relative" ref={menuRef}>
            <button
              type="button"
              onClick={() => setIsTypeMenuOpen(!isTypeMenuOpen)}
              className="flex items-center gap-2 px-3 py-1.5 rounded-lg border border-gray-200 dark:border-white/10 bg-white dark:bg-[#1F2833] text-sm font-medium text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-white/5 transition-colors focus:outline-none focus:ring-2 focus:ring-brand-primary/20"
            >
              {currentTypeLabel}
              <ChevronDown className={`h-4 w-4 transition-transform duration-200 ${isTypeMenuOpen ? 'rotate-180' : ''}`} />
            </button>

            <AnimatePresence>
              {isTypeMenuOpen && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.95, y: -10 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95, y: -10 }}
                  transition={{ duration: 0.15, ease: "easeOut" }}
                  className="absolute top-full left-0 mt-2 w-48 rounded-xl border border-gray-200 dark:border-white/10 bg-white dark:bg-[#1F2833] shadow-xl overflow-hidden z-50"
                >
                  <div className="py-1">
                    {QUESTION_TYPES.map((type) => {
                      const isActive = question.type === type.value;
                      return (
                        <button
                          key={type.value}
                          type="button"
                          onClick={() => {
                            onUpdate(question.id, 'type', type.value);
                            setIsTypeMenuOpen(false);
                          }}
                          className={`w-full flex items-center justify-between px-4 py-2.5 text-sm transition-colors ${
                            isActive 
                              ? 'bg-brand-primary/10 text-brand-primary font-medium' 
                              : 'text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-white/10'
                          }`}
                        >
                          {type.label}
                          {isActive && <Check className="h-4 w-4" />}
                        </button>
                      );
                    })}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Clean Toggle Switch */}
          <label className="flex items-center gap-3 cursor-pointer select-none">
            <span className="text-sm font-medium text-gray-600 dark:text-gray-400">Required</span>
            <div className="relative">
              <input
                type="checkbox"
                checked={question.required}
                onChange={(e) => onUpdate(question.id, 'required', e.target.checked)}
                className="sr-only peer"
              />
              <div className="w-11 h-6 bg-gray-200 dark:bg-gray-700 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-brand-primary"></div>
            </div>
          </label>
        </div>

        {/* ROW 4: Answer Area (Aligned perfectly) */}
        <div className="pl-9 space-y-3">
          
          {/* Placeholder Input for Text Types */}
          {(question.type === 'short_text' || question.type === 'long_text') && (
            <input
              type="text"
              value={question.placeholder || ''}
              onChange={(e) => onUpdate(question.id, 'placeholder', e.target.value)}
              placeholder="Type placeholder text for respondents (e.g., 'Enter your full name')"
              className="w-full text-sm text-gray-600 dark:text-gray-300 bg-gray-50 dark:bg-black/20 border border-gray-200 dark:border-white/10 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-brand-primary/20 focus:border-brand-primary transition-all mb-3"
            />
          )}

          {/* Visual Preview of the Answer Field */}
          {question.type === 'short_text' && (
            <input
              type="text"
              placeholder={question.placeholder || "Short answer text"}
              disabled
              className="w-full border-b border-gray-300 dark:border-white/20 bg-transparent py-2 text-sm text-gray-400 dark:text-gray-500 focus:outline-none cursor-not-allowed italic"
            />
          )}
          
          {question.type === 'long_text' && (
            <div className="w-full border-b border-gray-300 dark:border-white/20 pb-2">
              <p className="text-sm text-gray-400 dark:text-gray-500 cursor-not-allowed italic">
                {question.placeholder || "Long answer text"}
              </p>
            </div>
          )}

          {question.type === 'multiple_choice' && (
            <div className="space-y-3">
              {question.options?.map((option, idx) => (
                <div key={option.id} className="flex items-center gap-3 group/opt">
                  <div className="h-5 w-5 rounded-full border-2 border-gray-300 dark:border-gray-600 flex-shrink-0" />
                  <input
                    type="text"
                    value={option.text}
                    onChange={(e) => updateOption(option.id, e.target.value)}
                    className="flex-1 bg-transparent text-sm text-[#0F172A] dark:text-white focus:outline-none py-1"
                    placeholder={`Option ${idx + 1}`}
                  />
                  <button 
                    onClick={() => deleteOption(option.id)}
                    className="opacity-0 group-hover/opt:opacity-100 p-1 text-gray-400 hover:text-red-500 transition-all"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              ))}
              <button
                onClick={addOption}
                className="flex items-center gap-2 text-sm text-brand-primary hover:text-brand-primary/80 font-medium transition-colors pt-2"
              >
                <Plus className="h-4 w-4" /> Add option
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}