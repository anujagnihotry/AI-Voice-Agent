import type { BusinessPayload, BusinessProfile } from '../api/business';

export function profileToFormValues(profile: BusinessProfile): BusinessPayload {
  return {
    name: profile.name,
    business_type: profile.business_type ?? '',
    location: profile.location ?? '',
    working_hours: profile.working_hours ?? '',
    booking_duration: profile.booking_duration ?? '',
    availability_info: profile.availability_info ?? '',
    contact_email: profile.contact_email ?? '',
    calendar_integration: profile.calendar_integration ?? '',
    additional_notes: profile.additional_notes ?? '',
  };
}
