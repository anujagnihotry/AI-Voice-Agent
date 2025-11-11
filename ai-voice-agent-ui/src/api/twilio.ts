import { apiFetch } from './client';

export type PhoneNumberOption = {
  phone_number: string;
  friendly_name?: string | null;
  locality?: string | null;
  region?: string | null;
};

export type PhoneProvisionResponse = {
  sid: string;
  phone_number: string;
  friendly_name?: string | null;
};

export type PhoneSearchRequest = {
  country_code?: string;
  area_code?: string | null;
  contains?: string | null;
  limit?: number;
};

export type PhoneProvisionRequest = {
  country_code?: string;
  area_code?: string | null;
  phone_number?: string | null;
  voice_webhook_url?: string | null;
  status_callback_url?: string | null;
};

export async function searchNumbers(
  accessToken: string,
  payload: PhoneSearchRequest,
): Promise<PhoneNumberOption[]> {
  return apiFetch<PhoneNumberOption[]>('/twilio/search', {
    method: 'POST',
    body: JSON.stringify(payload),
    headers: {
      Authorization: `Bearer ${accessToken}`,
    },
  });
}

export async function provisionNumber(
  accessToken: string,
  payload: PhoneProvisionRequest,
): Promise<PhoneProvisionResponse> {
  return apiFetch<PhoneProvisionResponse>('/twilio/provision', {
    method: 'POST',
    body: JSON.stringify(payload),
    headers: {
      Authorization: `Bearer ${accessToken}`,
    },
  });
}

export async function getAssignedNumber(accessToken: string): Promise<PhoneProvisionResponse | null> {
  return apiFetch<PhoneProvisionResponse | null>('/twilio/number', {
    headers: {
      Authorization: `Bearer ${accessToken}`,
    },
  });
}
