import type { Answers, Question } from '@/types/form';

export const MAX_ANSWER_LENGTH = 5000;
export const MAX_OPTION_SELECTIONS = 200;
export const MAX_QUESTION_TITLE_LENGTH = 1000;
export const MAX_OPTION_TEXT_LENGTH = 500;

const CONTROL = /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g;

export function sanitizeText(value: string): string {
  return value
    .replace(CONTROL, '')
    .replace(/</g, '\uFF1C')
    .replace(/>/g, '\uFF1E');
}

export function sanitizeQuestionTitle(value: string): string {
  return sanitizeText(value).slice(0, MAX_QUESTION_TITLE_LENGTH).trim();
}

export function sanitizeOptionText(value: string): string {
  return sanitizeText(value).slice(0, MAX_OPTION_TEXT_LENGTH).trim();
}

export interface AnswerValidationResult {
  ok: boolean;
  answers: Answers;
  error?: string;
}

export function validateAnswers(questions: Question[], raw: unknown): AnswerValidationResult {
  if (raw === null || typeof raw !== 'object' || Array.isArray(raw)) {
    return { ok: false, answers: {}, error: 'Malformed submission payload.' };
  }

  const input = raw as Record<string, unknown>;
  const answers: Answers = {};
  const questionIds = new Set(questions.map((question) => question.id));
  if (Object.keys(input).some((questionId) => !questionIds.has(questionId))) {
    return { ok: false, answers: {}, error: 'This poll has changed. Refresh it and try again.' };
  }

  for (const question of questions) {
    const value = input[question.id];

    if (question.required) {
      if (value === undefined || value === null || value === '') {
        return { ok: false, answers: {}, error: 'Please answer all required questions.' };
      }
    } else if (value === undefined || value === null || value === '') {
      continue;
    }

    switch (question.type) {
      case 'short_text':
      case 'long_text': {
        if (typeof value !== 'string') {
          return { ok: false, answers: {}, error: 'Invalid answer format.' };
        }
        const cleaned = sanitizeText(value).slice(0, MAX_ANSWER_LENGTH);
        if (question.required && cleaned.trim() === '') {
          return { ok: false, answers: {}, error: 'Please answer all required questions.' };
        }
        answers[question.id] = cleaned;
        break;
      }
      case 'multiple_choice': {
        if (typeof value !== 'string') {
          return { ok: false, answers: {}, error: 'Invalid answer format.' };
        }
        const option = question.options?.some((o) => o.text === value);
        if (!option) {
          return { ok: false, answers: {}, error: 'Invalid choice submitted.' };
        }
        answers[question.id] = value;
        break;
      }
      case 'dropdown': {
        if (typeof value !== 'string' || !question.options?.some((option) => option.text === value)) {
          return { ok: false, answers: {}, error: 'Choose one of the listed options.' };
        }
        answers[question.id] = value;
        break;
      }
      case 'rating': {
        const rating = typeof value === 'string' ? Number(value) : NaN;
        const minimum = question.min_rating ?? 1;
        const maximum = question.max_rating ?? 5;
        if (!Number.isInteger(rating) || rating < minimum || rating > maximum) {
          return { ok: false, answers: {}, error: 'Choose a valid rating.' };
        }
        answers[question.id] = String(rating);
        break;
      }
      case 'checkbox': {
        if (!Array.isArray(value)) {
          return { ok: false, answers: {}, error: 'Invalid answer format.' };
        }
        if (value.length > MAX_OPTION_SELECTIONS) {
          return { ok: false, answers: {}, error: 'Too many selections.' };
        }
        const validOptions = new Set(question.options?.map((o) => o.text) ?? []);
        const cleaned = value.map((v) => (typeof v === 'string' ? sanitizeText(v) : ''));
        const allowed = cleaned.filter((v) => validOptions.has(v));
        if (question.required && allowed.length === 0) {
          return { ok: false, answers: {}, error: 'Please answer all required questions.' };
        }
        answers[question.id] = allowed;
        break;
      }
      default:
        return { ok: false, answers: {}, error: 'Unknown question type.' };
    }
  }

  return { ok: true, answers };
}

export function validateQuestions(questions: unknown): questions is Question[] {
  if (!Array.isArray(questions)) return false;

  return questions.every((q) => {
    if (q === null || typeof q !== 'object') return false;
    const question = q as Partial<Question>;
    if (typeof question.id !== 'string' || typeof question.title !== 'string') return false;
    if (typeof question.required !== 'boolean') return false;
    if (question.title.length > MAX_QUESTION_TITLE_LENGTH) return false;

    switch (question.type) {
      case 'short_text':
      case 'long_text':
        return true;
      case 'multiple_choice':
      case 'checkbox':
      case 'dropdown':
        if (question.options === undefined || question.options === null) return true;
        if (!Array.isArray(question.options) || question.options.length > 20) return false;
        return question.options.every(
          (o) =>
            o !== null &&
            typeof o === 'object' &&
            typeof (o as { id?: unknown }).id === 'string' &&
            typeof (o as { text?: unknown }).text === 'string' &&
            String((o as { text: string }).text).length <= MAX_OPTION_TEXT_LENGTH
        );
      case 'rating':
        return (
          Number.isInteger(question.min_rating ?? 1) &&
          Number.isInteger(question.max_rating ?? 5) &&
          (question.min_rating ?? 1) >= 0 &&
          (question.max_rating ?? 5) <= 10 &&
          (question.max_rating ?? 5) > (question.min_rating ?? 1)
        );
      default:
        return false;
    }
  });
}
