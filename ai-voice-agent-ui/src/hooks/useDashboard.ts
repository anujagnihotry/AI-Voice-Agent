import { useCallback, useEffect, useState } from 'react';

import {
  getCallDetail,
  getCallList,
  getStatsOverview,
  type CallDetail,
  type CallListItem,
  type StatsOverview,
} from '../api/dashboard';
import { useAuth } from '../context/AuthContext';

type UseDashboardResult = {
  overview: StatsOverview | null;
  calls: CallListItem[];
  selectedCall: CallDetail | null;
  isLoadingOverview: boolean;
  isLoadingCalls: boolean;
  isLoadingCallDetail: boolean;
  error: string | null;
  refreshOverview: () => Promise<void>;
  refreshCalls: () => Promise<void>;
  loadCallDetail: (callId: number) => Promise<void>;
  clearError: () => void;
};

export function useDashboard(): UseDashboardResult {
  const { tokens } = useAuth();
  const [overview, setOverview] = useState<StatsOverview | null>(null);
  const [calls, setCalls] = useState<CallListItem[]>([]);
  const [selectedCall, setSelectedCall] = useState<CallDetail | null>(null);
  const [isLoadingOverview, setIsLoadingOverview] = useState<boolean>(true);
  const [isLoadingCalls, setIsLoadingCalls] = useState<boolean>(true);
  const [isLoadingCallDetail, setIsLoadingCallDetail] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const refreshOverview = useCallback(async () => {
    if (!tokens?.access_token) {
      setOverview(null);
      setIsLoadingOverview(false);
      return;
    }
    setIsLoadingOverview(true);
    setError(null);
    try {
      const data = await getStatsOverview(tokens.access_token);
      setOverview(data);
    } catch (err) {
      console.warn('Failed to load overview stats', err);
      setError('Unable to load usage statistics.');
    } finally {
      setIsLoadingOverview(false);
    }
  }, [tokens?.access_token]);

  const refreshCalls = useCallback(async () => {
    if (!tokens?.access_token) {
      setCalls([]);
      setIsLoadingCalls(false);
      return;
    }
    setIsLoadingCalls(true);
    setError(null);
    try {
      const data = await getCallList(tokens.access_token);
      setCalls(data);
    } catch (err) {
      console.warn('Failed to load calls', err);
      setError('Unable to load call history.');
    } finally {
      setIsLoadingCalls(false);
    }
  }, [tokens?.access_token]);

  const loadCallDetail = useCallback(
    async (callId: number) => {
      if (!tokens?.access_token) return;
      setIsLoadingCallDetail(true);
      setError(null);
      try {
        const detail = await getCallDetail(tokens.access_token, callId);
        setSelectedCall(detail);
      } catch (err) {
        console.warn('Failed to load call detail', err);
        setError('Unable to load call transcript.');
      } finally {
        setIsLoadingCallDetail(false);
      }
    },
    [tokens?.access_token],
  );

  useEffect(() => {
    void refreshOverview();
    void refreshCalls();
  }, [refreshOverview, refreshCalls]);

  const clearError = useCallback(() => setError(null), []);

  return {
    overview,
    calls,
    selectedCall,
    isLoadingOverview,
    isLoadingCalls,
    isLoadingCallDetail,
    error,
    refreshOverview,
    refreshCalls,
    loadCallDetail,
    clearError,
  };
}
