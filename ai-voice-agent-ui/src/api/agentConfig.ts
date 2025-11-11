import { apiFetch } from './client';

export type AgentConfig = {
  id: number;
  preferred_voice_id?: string | null;
  preferred_voice_name?: string | null;
  voice_tone?: string | null;
  greeting_message?: string | null;
  knowledge_base?: string | null;
  scripted_prompts?: string[] | null;
  fallback_message?: string | null;
  metadata?: Record<string, unknown> | null;
  created_at: string;
  updated_at: string;
};

export type AgentConfigPayload = {
  preferred_voice_id?: string | null;
  preferred_voice_name?: string | null;
  voice_tone?: string | null;
  greeting_message?: string | null;
  knowledge_base?: string | null;
  scripted_prompts?: string[] | null;
  fallback_message?: string | null;
  metadata?: Record<string, unknown> | null;
};

export type VoiceOption = {
  voice_id: string;
  name: string;
  category?: string | null;
  preview_url?: string | null;
};

export type VoicePreviewResponse = {
  content_type: string;
  audio_base64: string;
};

export async function getAgentConfig(accessToken: string): Promise<AgentConfig | null> {
  return apiFetch<AgentConfig | null>('/agent/config', {
    headers: {
      Authorization: `Bearer ${accessToken}`,
    },
  });
}

export async function createAgentConfig(accessToken: string, payload: AgentConfigPayload): Promise<AgentConfig> {
  return apiFetch<AgentConfig>('/agent/config', {
    method: 'POST',
    body: JSON.stringify(payload),
    headers: {
      Authorization: `Bearer ${accessToken}`,
    },
  });
}

export async function updateAgentConfig(accessToken: string, payload: AgentConfigPayload): Promise<AgentConfig> {
  return apiFetch<AgentConfig>('/agent/config', {
    method: 'PATCH',
    body: JSON.stringify(payload),
    headers: {
      Authorization: `Bearer ${accessToken}`,
    },
  });
}

export async function getVoiceOptions(accessToken: string): Promise<VoiceOption[]> {
  return apiFetch<VoiceOption[]>('/agent/voices', {
    headers: {
      Authorization: `Bearer ${accessToken}`,
    },
  });
}

export async function previewVoiceSample(
  accessToken: string,
  payload: { text: string; voice_id: string },
): Promise<VoicePreviewResponse> {
  return apiFetch<VoicePreviewResponse>('/agent/preview', {
    method: 'POST',
    body: JSON.stringify(payload),
    headers: {
      Authorization: `Bearer ${accessToken}`,
    },
  });
}
