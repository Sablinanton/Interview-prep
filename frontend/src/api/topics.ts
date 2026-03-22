import { apiClient } from './client';

import type { CreateTopicPayload, Topic, UpdateTopicPayload } from '../types/topic';

const normalizeTopicPayload = (payload: CreateTopicPayload | UpdateTopicPayload) => ({
  ...payload,
  description:
    payload.description !== undefined ? payload.description?.trim() || null : payload.description,
});

export const getTopics = async () => {
  const response = await apiClient.get<Topic[]>('/topics');
  return response.data;
};

export const getTopicById = async (topicId: number) => {
  const response = await apiClient.get<Topic>(`/topics/${topicId}`);
  return response.data;
};

export const createTopic = async (payload: CreateTopicPayload) => {
  const response = await apiClient.post<Topic>('/topics', normalizeTopicPayload(payload));
  return response.data;
};

export const updateTopic = async (topicId: number, payload: UpdateTopicPayload) => {
  const response = await apiClient.patch<Topic>(`/topics/${topicId}`, normalizeTopicPayload(payload));
  return response.data;
};

export const deleteTopic = async (topicId: number) => {
  await apiClient.delete(`/topics/${topicId}`);
};
