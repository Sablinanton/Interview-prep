export type QuestionStatus = 'new' | 'learning' | 'reviewed';

export const QUESTION_STATUSES: QuestionStatus[] = ['new', 'learning', 'reviewed'];

export const QUESTION_STATUS_LABELS: Record<QuestionStatus, string> = {
  new: 'Новый',
  learning: 'В изучении',
  reviewed: 'Повторен',
};

export interface Question {
  id: number;
  title: string;
  note: string | null;
  status: QuestionStatus;
  topic_id: number;
  created_at: string;
  updated_at: string;
}

export interface QuestionsQueryParams {
  topic_id?: number;
  status?: QuestionStatus;
  search?: string;
  limit?: number;
  offset?: number;
}

export interface CreateQuestionPayload {
  title: string;
  note?: string | null;
  status?: QuestionStatus;
  topic_id: number;
}

export interface UpdateQuestionPayload {
  title?: string;
  note?: string | null;
  status?: QuestionStatus;
}
