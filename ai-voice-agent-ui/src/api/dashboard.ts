import { apiFetch } from './client';

export type StatsOverview = {
  total_calls: number;
  total_minutes: number;
  estimated_cost: number;
  assigned_phone_number?: string | null;
};

export type CallListItem = {
  id: number;
  caller_number?: string | null;
  call_status?: string | null;
  started_at?: string | null;
  duration_seconds?: number | null;
  transcript_preview?: string | null;
};

export type CallDetail = {
  id: number;
  caller_number?: string | null;
  call_status?: string | null;
  started_at?: string | null;
  ended_at?: string | null;
  duration_seconds?: number | null;
  estimated_cost_usd?: number | null;
  transcript?: string | null;
  turns: { speaker: string; content: string; timestamp: string }[];
};

export async function getStatsOverview(accessToken: string): Promise<StatsOverview> {
  return apiFetch<StatsOverview>('/stats/overview', {
    headers: {
      Authorization: `Bearer ${accessToken}`,
    },
  });
}

export async function getCallList(accessToken: string): Promise<CallListItem[]> {
  return apiFetch<CallListItem[]>('/stats/calls', {
    headers: {
      Authorization: `Bearer ${accessToken}`,
    },
  });
}

export async function getCallDetail(accessToken: string, callId: number): Promise<CallDetail> {
  return apiFetch<CallDetail>(`/stats/calls/${callId}`, {
    headers: {
      Authorization: `Bearer ${accessToken}`,
    },
  });
}
