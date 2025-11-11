import type { FormEvent } from 'react';
import { useEffect, useMemo, useState } from 'react';

import type { AgentConfigPayload, VoiceOption, VoicePreviewResponse } from '../../api/agentConfig';

export type AgentConfigFormValues = {
  preferred_voice_id: string;
  voice_tone: string;
  greeting_message: string;
  knowledge_base: string;
  scripted_prompts_text: string;
  fallback_message: string;
};

type AgentConfigFormProps = {
  initialValues?: Partial<AgentConfigFormValues>;
  voices: VoiceOption[];
  onSubmit: (payload: AgentConfigPayload) => Promise<void> | void;
  onPreviewVoice?: (voiceId: string, sample: string) => Promise<VoicePreviewResponse | null>;
  onReloadVoices?: () => Promise<void> | void;
  isSubmitting?: boolean;
  isLoadingVoices?: boolean;
  error?: string | null;
  onClearError?: () => void;
};

const DEFAULT_VALUES: AgentConfigFormValues = {
  preferred_voice_id: '',
  voice_tone: 'Friendly',
  greeting_message: 'Hello! Thanks for calling our team. How can I help you today?',
  knowledge_base: '',
  scripted_prompts_text: '',
  fallback_message: "I'm going to grab a teammate to follow up with you shortly. Could I have your name and best contact info?",
};

const TONE_OPTIONS = ['Friendly', 'Professional', 'Empathetic', 'Calm', 'Enthusiastic'];

export function AgentConfigForm({
  initialValues,
  voices,
  onSubmit,
  onPreviewVoice,
  onReloadVoices,
  isSubmitting = false,
  isLoadingVoices = false,
  error,
  onClearError,
}: AgentConfigFormProps) {
  const [values, setValues] = useState<AgentConfigFormValues>({ ...DEFAULT_VALUES, ...initialValues });
  const [formError, setFormError] = useState<string | null>(null);
  const [previewSrc, setPreviewSrc] = useState<string | null>(null);
  const [isPreviewing, setIsPreviewing] = useState<boolean>(false);
  const [previewError, setPreviewError] = useState<string | null>(null);

  useEffect(() => {
    if (initialValues) {
      setValues((prev) => ({ ...prev, ...initialValues }));
    }
  }, [initialValues]);

  const selectedVoice = useMemo(
    () => voices.find((voice) => voice.voice_id === values.preferred_voice_id) ?? null,
    [values.preferred_voice_id, voices],
  );

  const handleChange = (
    event: FormEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>,
  ) => {
    const target = event.currentTarget;
    const { name, value } = target;
    setValues((prev) => ({
      ...prev,
      [name]: value,
    }));
    if (formError) setFormError(null);
    if (error) onClearError?.();
    if (name === 'preferred_voice_id') {
      setPreviewSrc(null);
      setPreviewError(null);
    }
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!values.preferred_voice_id) {
      setFormError('Please select an ElevenLabs voice for your agent.');
      return;
    }

    const prompts = values.scripted_prompts_text
      .split('\n')
      .map((item) => item.trim())
      .filter(Boolean);

    const payload: AgentConfigPayload = {
      preferred_voice_id: values.preferred_voice_id,
      preferred_voice_name: selectedVoice?.name ?? null,
      voice_tone: values.voice_tone || null,
      greeting_message: values.greeting_message?.trim() || null,
      knowledge_base: values.knowledge_base?.trim() || null,
      scripted_prompts: prompts.length ? prompts : null,
      fallback_message: values.fallback_message?.trim() || null,
    };

    await onSubmit(payload);
  };

  const handlePreview = async () => {
    if (!onPreviewVoice) return;
    if (!values.preferred_voice_id) {
      setPreviewError('Select a voice before generating a preview.');
      return;
    }
    const sample = values.greeting_message?.trim() || 'Hello! Thanks for calling. How can I assist you today?';
    setPreviewError(null);
    setPreviewSrc(null);
    setIsPreviewing(true);
    try {
      const result = await onPreviewVoice(values.preferred_voice_id, sample);
      if (result) {
        setPreviewSrc(`data:${result.content_type};base64,${result.audio_base64}`);
      }
    } catch {
      setPreviewError('Unable to generate preview audio at the moment.');
    } finally {
      setIsPreviewing(false);
    }
  };

  return (
    <form className="form-card" onSubmit={handleSubmit}>
      <div className="form-card__header">
        <h2>Voice & persona configuration</h2>
        <p>
          Choose the voice, tone, and core scripts that define how your AI agent sounds. This information guides both the
          ElevenLabs voice synthesis and the conversational AI prompt.
        </p>
      </div>

      <div className="form-grid">
        <label className="form-field">
          <span>Voice selection *</span>
          <div className="voice-select">
            <select
              name="preferred_voice_id"
              value={values.preferred_voice_id}
              onInput={handleChange}
              disabled={isLoadingVoices}
              required
            >
              <option value="">{isLoadingVoices ? 'Loading voices…' : 'Choose a voice'}</option>
              {voices.map((voice) => (
                <option key={voice.voice_id} value={voice.voice_id}>
                  {voice.name}
                  {voice.category ? ` · ${voice.category}` : ''}
                </option>
              ))}
            </select>
            {onReloadVoices && (
              <button type="button" className="secondary" onClick={onReloadVoices} disabled={isLoadingVoices}>
                Refresh list
              </button>
            )}
          </div>
          {selectedVoice?.preview_url && (
            <small>
              Vendor preview:{' '}
              <a href={selectedVoice.preview_url} target="_blank" rel="noreferrer">
                open in new tab
              </a>
            </small>
          )}
        </label>

        <label className="form-field">
          <span>Voice tone</span>
          <select name="voice_tone" value={values.voice_tone} onInput={handleChange}>
            {TONE_OPTIONS.map((tone) => (
              <option key={tone} value={tone}>
                {tone}
              </option>
            ))}
            <option value="Custom">Custom</option>
          </select>
        </label>

        <label className="form-field form-field--full">
          <span>Greeting script *</span>
          <textarea
            name="greeting_message"
            rows={3}
            value={values.greeting_message}
            onInput={handleChange}
            placeholder="Hello! Thanks for calling Blossom Skin Spa. How can I help you today?"
            required
          />
        </label>

        <label className="form-field form-field--full">
          <span>Business knowledge base</span>
          <textarea
            name="knowledge_base"
            rows={6}
            value={values.knowledge_base}
            onInput={handleChange}
            placeholder="Describe your services, pricing, staff names, FAQs, and policies. This context informs the AI responses."
          />
        </label>

        <label className="form-field form-field--full">
          <span>Sample Q&A or prompts</span>
          <textarea
            name="scripted_prompts_text"
            rows={4}
            value={values.scripted_prompts_text}
            onInput={handleChange}
            placeholder={'Q: Do you offer same-day appointments?\nA: Yes, we hold two same-day slots at 2pm and 4pm.'}
          />
          <small>Separate each entry with a new line. These guide the AI for tricky questions.</small>
        </label>

        <label className="form-field form-field--full">
          <span>Fallback / transfer message</span>
          <textarea
            name="fallback_message"
            rows={3}
            value={values.fallback_message}
            onInput={handleChange}
            placeholder="If I can't resolve something, here's how I'll gracefully hand it off."
          />
        </label>
      </div>

      {(formError || error) && <p className="form-error">{formError ?? error}</p>}

      <div className="voice-preview">
        <button type="button" className="secondary" onClick={handlePreview} disabled={!onPreviewVoice || isPreviewing}>
          {isPreviewing ? 'Generating preview…' : 'Preview greeting'}
        </button>
        {previewError && <span className="voice-preview__error">{previewError}</span>}
        {previewSrc && (
          <audio className="voice-preview__player" src={previewSrc} controls preload="none">
            Your browser does not support the audio element.
          </audio>
        )}
      </div>

      <div className="form-card__actions">
        <button type="submit" disabled={isSubmitting}>
          {isSubmitting ? 'Saving…' : 'Save agent persona'}
        </button>
      </div>
    </form>
  );
}
