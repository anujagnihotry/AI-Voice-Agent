import { useCallback, useEffect, useState } from 'react';

import {
  getAssignedNumber,
  provisionNumber,
  searchNumbers,
  type PhoneNumberOption,
  type PhoneProvisionRequest,
  type PhoneProvisionResponse,
  type PhoneSearchRequest,
} from '../api/twilio';
import { useAuth } from '../context/AuthContext';

type UseTelephonyResult = {
  assignedNumber: PhoneProvisionResponse | null;
  availableNumbers: PhoneNumberOption[];
  isLoading: boolean;
  isSearching: boolean;
  isProvisioning: boolean;
  error: string | null;
  searchAvailableNumbers: (params: PhoneSearchRequest) => Promise<void>;
  provision: (params: PhoneProvisionRequest) => Promise<PhoneProvisionResponse | null>;
  refreshAssignedNumber: () => Promise<void>;
  clearError: () => void;
};

export function useTelephony(): UseTelephonyResult {
  const { tokens } = useAuth();
  const [assignedNumber, setAssignedNumber] = useState<PhoneProvisionResponse | null>(null);
  const [availableNumbers, setAvailableNumbers] = useState<PhoneNumberOption[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isSearching, setIsSearching] = useState<boolean>(false);
  const [isProvisioning, setIsProvisioning] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const refreshAssignedNumber = useCallback(async () => {
    if (!tokens?.access_token) {
      setAssignedNumber(null);
      setIsLoading(false);
      return;
    }
    setIsLoading(true);
    setError(null);
    try {
      const number = await getAssignedNumber(tokens.access_token);
      setAssignedNumber(number);
    } catch (err) {
      console.warn('Failed to load assigned number', err);
      setError('Unable to fetch assigned number.');
    } finally {
      setIsLoading(false);
    }
  }, [tokens?.access_token]);

  useEffect(() => {
    void refreshAssignedNumber();
  }, [refreshAssignedNumber]);

  const searchAvailableNumbers = useCallback(
    async (params: PhoneSearchRequest) => {
      if (!tokens?.access_token) return;
      setIsSearching(true);
      setError(null);
      try {
        const results = await searchNumbers(tokens.access_token, params);
        setAvailableNumbers(results);
      } catch (err) {
        console.warn('Failed to search numbers', err);
        setError('Unable to search for phone numbers.');
      } finally {
        setIsSearching(false);
      }
    },
    [tokens?.access_token],
  );

  const provision = useCallback(
    async (params: PhoneProvisionRequest) => {
      if (!tokens?.access_token) {
        setError('Missing authentication token.');
        return null;
      }
      setIsProvisioning(true);
      setError(null);
      try {
        const result = await provisionNumber(tokens.access_token, params);
        setAssignedNumber(result);
        return result;
      } catch (err) {
        console.warn('Failed to provision number', err);
        setError('Unable to provision phone number. Please check Twilio credentials and balance.');
        return null;
      } finally {
        setIsProvisioning(false);
      }
    },
    [tokens?.access_token],
  );

  const clearError = useCallback(() => setError(null), []);

  return {
    assignedNumber,
    availableNumbers,
    isLoading,
    isSearching,
    isProvisioning,
    error,
    searchAvailableNumbers,
    provision,
    refreshAssignedNumber,
    clearError,
  };
}
