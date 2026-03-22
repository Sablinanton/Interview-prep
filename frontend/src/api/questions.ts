import { apiClient } from './client';

import type {
  CreateQuestionPayload,
  Question,
  QuestionsQueryParams,
  UpdateQuestionPayload,
} from '../types/question';

const cleanParams = (params: QuestionsQueryParams) =>
  Object.fromEntries(
    Object.entries(params).filter(
      ([, value]) => value !== undefined && value !== null && value !== '',
    ),
  );

const normalizeQuestionPayload = (payload: CreateQuestionPayload | UpdateQuestionPayload) => ({
  ...payload,
  title: payload.title?.trim(),
  note: payload.note !== undefined ? payload.note?.trim() || null : payload.note,
});

export const getQuestions = async (params: QuestionsQueryParams) => {
  const response = await apiClient.get<Question[]>('/questions', {
    params: cleanParams(params),
  });
  return response.data;
};

export const getQuestionById = async (questionId: number) => {
  const response = await apiClient.get<Question>(`/questions/${questionId}`);
  return response.data;
};

export const createQuestion = async (payload: CreateQuestionPayload) => {
  const response = await apiClient.post<Question>('/questions', normalizeQuestionPayload(payload));
  return response.data;
};

export const updateQuestion = async (questionId: number, payload: UpdateQuestionPayload) => {
  const response = await apiClient.patch<Question>(
    `/questions/${questionId}`,
    normalizeQuestionPayload(payload),
  );
  return response.data;
};

export const deleteQuestion = async (questionId: number) => {
  await apiClient.delete(`/questions/${questionId}`);
};
