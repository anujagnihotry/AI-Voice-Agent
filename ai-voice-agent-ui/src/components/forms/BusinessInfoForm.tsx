import type { FormEvent } from 'react';
import { useEffect, useMemo, useState } from 'react';

import type { BusinessPayload } from '../../api/business';

export type BusinessInfoFormValues = BusinessPayload;

type BusinessInfoFormProps = {
  initialValues?: Partial<BusinessInfoFormValues>;
  onSubmit: (values: BusinessInfoFormValues) => Promise<void> | void;
  isSubmitting?: boolean;
  submitLabel?: string;
};

const defaultValues: BusinessInfoFormValues = {
  name: '',
  business_type: '',
  location: '',
  working_hours: '',
  booking_duration: '',
  availability_info: '',
  contact_email: '',
  calendar_integration: '',
  additional_notes: '',
};

const CALENDAR_OPTIONS = [
  { label: 'Select integration…', value: '' },
  { label: 'Google Calendar', value: 'Google Calendar' },
  { label: 'Microsoft Outlook', value: 'Microsoft Outlook' },
  { label: 'Calendly', value: 'Calendly' },
  { label: 'Other', value: 'Other' },
];

export function BusinessInfoForm({
  initialValues,
  onSubmit,
  isSubmitting = false,
  submitLabel = 'Save business profile',
}: BusinessInfoFormProps) {
  const mergedInitialValues = useMemo(
    () => ({
      ...defaultValues,
      ...initialValues,
    }),
    [initialValues],
  );

  const [values, setValues] = useState<BusinessInfoFormValues>(mergedInitialValues);
  const [formError, setFormError] = useState<string | null>(null);

  useEffect(() => {
    setValues(mergedInitialValues);
  }, [mergedInitialValues]);

  const handleChange = (event: FormEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const target = event.currentTarget;
    const { name, value } = target;
    setValues((prev) => ({
      ...prev,
      [name]: value,
    }));
    if (formError) setFormError(null);
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!values.name.trim()) {
      setFormError('Business name is required.');
      return;
    }

    const payload: BusinessInfoFormValues = {
      ...values,
      name: values.name.trim(),
      business_type: values.business_type?.trim() || null,
      location: values.location?.trim() || null,
      working_hours: values.working_hours?.trim() || null,
      booking_duration: values.booking_duration?.trim() || null,
      availability_info: values.availability_info?.trim() || null,
      contact_email: values.contact_email?.trim() || null,
      calendar_integration: values.calendar_integration?.trim() || null,
      additional_notes: values.additional_notes?.trim() || null,
    };

    await onSubmit(payload);
  };

  return (
    <form className="form-card" onSubmit={handleSubmit}>
      <div className="form-card__header">
        <h2>Business information</h2>
        <p>
          Tell us about your business so the AI agent can answer calls accurately and handle scheduling with the right
          context.
        </p>
      </div>

      <div className="form-grid">
        <label className="form-field">
          <span>Business name *</span>
          <input
            name="name"
            type="text"
            placeholder="Blossom Skin Spa"
            value={values.name}
            onInput={handleChange}
            required
          />
        </label>

        <label className="form-field">
          <span>Business type</span>
          <input
            name="business_type"
            type="text"
            placeholder="Beauty and Wellness"
            value={values.business_type ?? ''}
            onInput={handleChange}
          />
        </label>

        <label className="form-field">
          <span>Location</span>
          <input
            name="location"
            type="text"
            placeholder="New York City"
            value={values.location ?? ''}
            onInput={handleChange}
          />
        </label>

        <label className="form-field">
          <span>Working hours</span>
          <input
            name="working_hours"
            type="text"
            placeholder="Mon–Sat, 9am–6pm"
            value={values.working_hours ?? ''}
            onInput={handleChange}
          />
        </label>

        <label className="form-field">
          <span>Appointment length</span>
          <input
            name="booking_duration"
            type="text"
            placeholder="30 minutes"
            value={values.booking_duration ?? ''}
            onInput={handleChange}
          />
        </label>

        <label className="form-field">
          <span>Preferred calendar</span>
          <select name="calendar_integration" value={values.calendar_integration ?? ''} onInput={handleChange}>
            {CALENDAR_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </label>

        <label className="form-field form-field--full">
          <span>Availability details</span>
          <textarea
            name="availability_info"
            placeholder="Available 9am–5pm, every hour. Closed on federal holidays."
            rows={3}
            value={values.availability_info ?? ''}
            onInput={handleChange}
          />
        </label>

        <label className="form-field">
          <span>Customer-facing email</span>
          <input
            name="contact_email"
            type="email"
            placeholder="hello@blossomspa.com"
            value={values.contact_email ?? ''}
            onInput={handleChange}
          />
        </label>

        <label className="form-field form-field--full">
          <span>Additional notes for the agent</span>
          <textarea
            name="additional_notes"
            placeholder="We have 3 estheticians: Alice, Bob, and Carol. Offer seasonal discounts in spring."
            rows={4}
            value={values.additional_notes ?? ''}
            onInput={handleChange}
          />
        </label>
      </div>

      {(formError) && <p className="form-error">{formError}</p>}

      <div className="form-card__actions">
        <button type="submit" disabled={isSubmitting}>
          {isSubmitting ? 'Saving…' : submitLabel}
        </button>
      </div>
    </form>
  );
}
