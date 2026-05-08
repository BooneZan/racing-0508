const meta = import.meta as ImportMeta & { env?: Record<string, string | undefined> };

export const API_BASE = meta.env?.VITE_API_BASE_URL || 'http://localhost:8080';

export interface ContentDto {
  id: string;
  kind: string;
  title: string;
  subtitle?: string | null;
  body?: string | null;
  category?: string | null;
  source?: string | null;
  status?: string | null;
  seriesId?: string | null;
  imageUrl?: string | null;
  tags: string[];
  data: unknown;
  sortOrder: number;
  createdAt?: string;
  updatedAt?: string;
}

export interface ContentUpsertRequest {
  id?: string;
  kind: string;
  title: string;
  subtitle?: string;
  body?: string;
  category?: string;
  source?: string;
  status?: string;
  seriesId?: string;
  imageUrl?: string;
  tags?: string[];
  data?: unknown;
  sortOrder?: number;
}

export interface FeedbackDto {
  id: string;
  title: string;
  detail: string;
  category: string;
  module: string;
  status: string;
  votes: number;
  comments: number;
  author: string;
  tags: string[];
  officialReply?: string | null;
  createdAt?: string;
  updatedAt?: string;
}

export interface InteractionDto {
  id: string;
  userId: string;
  action: string;
  targetType: string;
  targetId: string;
  label?: string | null;
  meta?: string | null;
  createdAt?: string;
}

export interface CommentDto {
  id: string;
  targetType: string;
  targetId: string;
  userId: string;
  userName: string;
  avatar?: string | null;
  role?: string | null;
  text: string;
  likes: number;
  createdAt?: string;
}

export interface ProfileDto {
  id: string;
  name: string;
  handle: string;
  avatar?: string | null;
  bio?: string | null;
  team?: string | null;
  level?: string | null;
  bestLap?: string | null;
  focusEntityId?: string | null;
  favoriteGames: string[];
  rig: string[];
  updatedAt?: string;
}

export interface NotificationDto {
  id: string;
  userId: string;
  title: string;
  message: string;
  type: string;
  read: boolean;
  createdAt?: string;
}

export interface NotificationPayload {
  unreadCount: number;
  items: NotificationDto[];
}

export interface ExternalProviders {
  strategy: string;
  providers: Array<{
    name: string;
    role: string;
    baseUrl: string;
    free: boolean;
    requiresKey: boolean;
  }>;
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`${API_BASE}${path}`, {
    ...init,
    headers: {
      'Content-Type': 'application/json',
      'X-User-Id': 'demo-user',
      ...(init?.headers || {}),
    },
  });

  if (!response.ok) {
    const text = await response.text();
    throw new Error(text || `Request failed: ${response.status}`);
  }

  if (response.status === 204) return undefined as T;
  return response.json() as Promise<T>;
}

function query(params: Record<string, string | number | undefined>) {
  const search = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== '') search.set(key, String(value));
  });
  const value = search.toString();
  return value ? `?${value}` : '';
}

export const adminApi = {
  health: () => request<{ status: string; service: string; time: string }>('/api/health'),
  content: (kind?: string, status?: string) => request<ContentDto[]>(`/api/content${query({ kind, status })}`),
  createContent: (payload: ContentUpsertRequest) => request<ContentDto>('/api/content', {
    method: 'POST',
    body: JSON.stringify(payload),
  }),
  updateContent: (id: string, payload: ContentUpsertRequest) => request<ContentDto>(`/api/content/${encodeURIComponent(id)}`, {
    method: 'PUT',
    body: JSON.stringify(payload),
  }),
  deleteContent: (id: string) => request<void>(`/api/content/${encodeURIComponent(id)}`, {
    method: 'DELETE',
  }),
  feedback: (status?: string) => request<FeedbackDto[]>(`/api/feedback${query({ status })}`),
  updateFeedback: (id: string, payload: { status?: string; officialReply?: string }) => request<FeedbackDto>(`/api/feedback/${encodeURIComponent(id)}`, {
    method: 'PATCH',
    body: JSON.stringify(payload),
  }),
  posts: () => request<ContentDto[]>('/api/community/posts'),
  postComments: (id: string) => request<CommentDto[]>(`/api/community/posts/${encodeURIComponent(id)}/comments`),
  reports: () => request<InteractionDto[]>('/api/community/reports'),
  profile: () => request<ProfileDto>('/api/me/profile'),
  updateProfile: (payload: Partial<ProfileDto>) => request<ProfileDto>('/api/me/profile', {
    method: 'PUT',
    body: JSON.stringify(payload),
  }),
  notifications: () => request<NotificationPayload>('/api/me/notifications'),
  createNotification: (payload: Pick<NotificationDto, 'title' | 'message' | 'type'>) => request<NotificationDto>('/api/me/notifications', {
    method: 'POST',
    body: JSON.stringify(payload),
  }),
  markNotificationRead: (id: string) => request<{ message: string }>(`/api/me/notifications/${encodeURIComponent(id)}/read`, {
    method: 'PATCH',
  }),
  markAllNotificationsRead: () => request<{ message: string }>('/api/me/notifications/read-all', {
    method: 'PATCH',
  }),
  externalProviders: () => request<ExternalProviders>('/api/external/f1/providers'),
  jolpica: (path: string) => request<unknown>(`/api/external/f1/jolpica/${path}`),
  openF1: (endpoint: string, params?: Record<string, string>) => request<unknown>(`/api/external/f1/openf1/${endpoint}${query(params || {})}`),
  syncCurrentF1: (season = 'current') => request<{ season: string; imported: number; message: string; syncedAt: string }>(`/api/app/admin/sync/f1/current${query({ season })}`, {
    method: 'POST',
  }),
  syncLatestNews: (limit = 20) => request<{ synced: number; message: string; syncedAt: string }>(`/api/app/admin/sync/news/latest${query({ limit })}`, {
    method: 'POST',
  }),
};
