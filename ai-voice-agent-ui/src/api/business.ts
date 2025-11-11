import { apiFetch } from './client';

export type BusinessProfile = {
  id: number;
  name: string;
  business_type?: string | null;
  location?: string | null;
  working_hours?: string | null;
  booking_duration?: string | null;
  availability_info?: string | null;
  contact_email?: string | null;
  calendar_integration?: string | null;
  additional_notes?: string | null;
  created_at: string;
  updated_at: string;
};

export type BusinessPayload = {
  name: string;
  business_type?: string | null;
  location?: string | null;
  working_hours?: string | null;
  booking_duration?: string | null;
  availability_info?: string | null;
  contact_email?: string | null;
  calendar_integration?: string | null;
  additional_notes?: string | null;
};

export async function getBusinessProfile(accessToken: string): Promise<BusinessProfile | null> {
  return apiFetch<BusinessProfile | null>('/business/me', {
    headers: {
      Authorization: `Bearer ${accessToken}`,
    },
  });
}

export async function createBusinessProfile(accessToken: string, payload: BusinessPayload): Promise<BusinessProfile> {
  return apiFetch<BusinessProfile>('/business', {
    method: 'POST',
    body: JSON.stringify(payload),
    headers: {
      Authorization: `Bearer ${accessToken}`,
    },
  });
}

export async function updateBusinessProfile(
  accessToken: string,
  payload: Partial<BusinessPayload>,
): Promise<BusinessProfile> {
  return apiFetch<BusinessProfile>('/business', {
    method: 'PATCH',
    body: JSON.stringify(payload),
    headers: {
      Authorization: `Bearer ${accessToken}`,
    },
  });
}
