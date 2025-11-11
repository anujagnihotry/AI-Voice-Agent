import { useCallback, useEffect, useState } from 'react';

import {
  createAgentConfig,
  getAgentConfig,
  getVoiceOptions,
  previewVoiceSample,
  updateAgentConfig,
  type AgentConfig,
  type AgentConfigPayload,
  type VoiceOption,
  type VoicePreviewResponse,
} from '../api/agentConfig';
import { useAuth } from '../context/AuthContext';

type UseAgentConfigResult = {
  config: AgentConfig | null;
  isLoading: boolean;
  isSaving: boolean;
  error: string | null;
  voiceOptions: VoiceOption[];
  isLoadingVoices: boolean;
  saveConfig: (payload: AgentConfigPayload) => Promise<AgentConfig | null>;
  refreshConfig: () => Promise<void>;
  loadVoiceOptions: () => Promise<void>;
  previewVoice: (voiceId: string, text: string) => Promise<VoicePreviewResponse | null>;
  clearError: () => void;
};

export function useAgentConfig(): UseAgentConfigResult {
  const { tokens } = useAuth();
  const [config, setConfig] = useState<AgentConfig | null>(null);
  const [voiceOptions, setVoiceOptions] = useState<VoiceOption[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isSaving, setIsSaving] = useState<boolean>(false);
  const [isLoadingVoices, setIsLoadingVoices] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const refreshConfig = useCallback(async () => {
    if (!tokens?.access_token) {
      setConfig(null);
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      const result = await getAgentConfig(tokens.access_token);
      setConfig(result);
    } catch (err) {
      console.warn('Failed to load agent config', err);
      setError('Unable to load agent configuration.');
    } finally {
      setIsLoading(false);
    }
  }, [tokens?.access_token]);

  useEffect(() => {
    void refreshConfig();
  }, [refreshConfig]);

  const saveConfig = useCallback(
    async (payload: AgentConfigPayload) => {
      if (!tokens?.access_token) {
        setError('Missing authentication token. Please sign in again.');
        return null;
      }

      setIsSaving(true);
      setError(null);

      try {
        const result = config
          ? await updateAgentConfig(tokens.access_token, payload)
          : await createAgentConfig(tokens.access_token, payload);
        setConfig(result);
        return result;
      } catch (err) {
        console.error('Failed to persist agent config', err);
        setError('Could not save agent configuration.');
        return null;
      } finally {
        setIsSaving(false);
      }
    },
    [config, tokens?.access_token],
  );

  const loadVoiceOptions = useCallback(async () => {
    if (!tokens?.access_token) return;
    setIsLoadingVoices(true);
    try {
      const options = await getVoiceOptions(tokens.access_token);
      setVoiceOptions(options);
    } catch (err) {
      console.warn('Failed to load voice options', err);
      setError('Unable to load voice options at this time.');
    } finally {
      setIsLoadingVoices(false);
    }
  }, [tokens?.access_token]);

  const previewVoice = useCallback(
    async (voiceId: string, text: string) => {
      if (!tokens?.access_token) {
        setError('Missing authentication token. Please sign in again.');
        return null;
      }
      try {
        return await previewVoiceSample(tokens.access_token, { text, voice_id: voiceId });
      } catch (err) {
        console.warn('Voice preview failed', err);
        setError('Unable to generate voice preview. Please try another voice.');
        return null;
      }
    },
    [tokens?.access_token],
  );

  const clearError = useCallback(() => setError(null), []);

  return {
    config,
    isLoading,
    isSaving,
    error,
    voiceOptions,
    isLoadingVoices,
    saveConfig,
    refreshConfig,
    loadVoiceOptions,
    previewVoice,
    clearError,
  };
}
