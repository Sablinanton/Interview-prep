export interface Topic {
  id: number;
  title: string;
  description: string | null;
  created_at: string;
  questions_count: number;
}

export interface CreateTopicPayload {
  title: string;
  description?: string | null;
}

export interface UpdateTopicPayload {
  title?: string;
  description?: string | null;
}
