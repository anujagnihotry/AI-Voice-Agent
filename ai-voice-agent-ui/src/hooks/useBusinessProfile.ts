import { useCallback, useEffect, useState } from 'react';

import {
  createBusinessProfile,
  getBusinessProfile,
  updateBusinessProfile,
  type BusinessPayload,
  type BusinessProfile,
} from '../api/business';
import { useAuth } from '../context/AuthContext';

type UseBusinessProfileResult = {
  profile: BusinessProfile | null;
  isLoading: boolean;
  isSaving: boolean;
  error: string | null;
  saveProfile: (payload: BusinessPayload) => Promise<BusinessProfile | null>;
  refreshProfile: () => Promise<void>;
  clearError: () => void;
};

export function useBusinessProfile(): UseBusinessProfileResult {
  const { tokens } = useAuth();
  const [profile, setProfile] = useState<BusinessProfile | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isSaving, setIsSaving] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const refreshProfile = useCallback(async () => {
    if (!tokens?.access_token) {
      setProfile(null);
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      const result = await getBusinessProfile(tokens.access_token);
      setProfile(result);
    } catch (err) {
      console.warn('Failed to fetch business profile', err);
      setError('Unable to load business profile.');
    } finally {
      setIsLoading(false);
    }
  }, [tokens?.access_token]);

  useEffect(() => {
    void refreshProfile();
  }, [refreshProfile]);

  const saveProfile = useCallback(
    async (payload: BusinessPayload) => {
      if (!tokens?.access_token) {
        setError('Missing authentication token. Please sign in again.');
        return null;
      }

      setIsSaving(true);
      setError(null);

      try {
        const result = profile
          ? await updateBusinessProfile(tokens.access_token, payload)
          : await createBusinessProfile(tokens.access_token, payload);

        setProfile(result);
        return result;
      } catch (err) {
        console.error('Failed to save business profile', err);
        setError('Could not save business profile.');
        return null;
      } finally {
        setIsSaving(false);
      }
    },
    [profile, tokens?.access_token],
  );

  const clearError = useCallback(() => setError(null), []);

  return {
    profile,
    isLoading,
    isSaving,
    error,
    saveProfile,
    refreshProfile,
    clearError,
  };
}
