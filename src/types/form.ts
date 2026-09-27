export type QuestionType = 'short_text' | 'long_text' | 'multiple_choice' | 'checkbox' | 'dropdown' | 'rating';

export interface QuestionOption {
  id: string;
  text: string;
}

export interface Question {
  id: string;
  type: QuestionType;
  title: string;
  description?: string;
  placeholder?: string;
  required: boolean;
  options?: QuestionOption[];
  min_rating?: number;
  max_rating?: number;
}

export type ResponseMode = 'anonymous' | 'collect_email' | 'verified_email';

export interface Form {
  id: string;
  user_id: string;
  title: string;
  description: string | null;
  response_mode: ResponseMode;
  limit_one_response: boolean;
  workspace_id: string;
  status: 'draft' | 'open' | 'closed';
  ai_analysis_enabled: boolean;
  questions: Question[];
  created_at: string;
}

export type AnswerValue = string | string[];

export type Answers = Record<string, AnswerValue>;

export interface FormResponse {
  id: string;
  form_id: string;
  respondent_email: string | null;
  respondent_user_id?: string | null;
  answers: Answers;
  created_at: string;
}

export const QUESTION_TYPES: { value: QuestionType; label: string }[] = [
  { value: 'short_text', label: 'Short Answer' },
  { value: 'long_text', label: 'Paragraph' },
  { value: 'multiple_choice', label: 'Multiple Choice' },
  { value: 'checkbox', label: 'Checkboxes' },
  { value: 'dropdown', label: 'Dropdown' },
  { value: 'rating', label: 'Rating scale' },
];

export function isQuestionType(value: unknown): value is QuestionType {
  return value === 'short_text' || value === 'long_text' || value === 'multiple_choice' || value === 'checkbox' || value === 'dropdown' || value === 'rating';
}
