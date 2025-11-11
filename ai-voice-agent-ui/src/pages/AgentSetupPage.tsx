import { useEffect, useState } from 'react';

import type { AgentConfigPayload } from '../api/agentConfig';
import type { BusinessPayload } from '../api/business';
import { AgentConfigForm } from '../components/forms/AgentConfigForm';
import { BusinessInfoForm } from '../components/forms/BusinessInfoForm';
import { useAuth } from '../context/AuthContext';
import { useAgentConfig } from '../hooks/useAgentConfig';
import { useBusinessProfile } from '../hooks/useBusinessProfile';
import { configToFormValues } from '../utils/agent';
import { profileToFormValues } from '../utils/business';

export function AgentSetupPage() {
  const { user } = useAuth();
  const { profile, isLoading, isSaving, error, saveProfile, clearError } = useBusinessProfile();
  const {
    config,
    isLoading: isConfigLoading,
    isSaving: isConfigSaving,
    error: configError,
    saveConfig,
    voiceOptions,
    loadVoiceOptions,
    isLoadingVoices,
    previewVoice,
    clearError: clearConfigError,
  } = useAgentConfig();

  const [businessStatus, setBusinessStatus] = useState<string | null>(null);
  const [configStatus, setConfigStatus] = useState<string | null>(null);

  useEffect(() => {
    void loadVoiceOptions();
  }, [loadVoiceOptions]);

  const handleBusinessSubmit = async (values: BusinessPayload) => {
    setBusinessStatus(null);
    if (error) {
      clearError();
    }

    const result = await saveProfile(values);
    if (result) {
      setBusinessStatus('Business profile saved successfully.');
    }
  };

  const handleAgentConfigSubmit = async (payload: AgentConfigPayload) => {
    setConfigStatus(null);
    if (configError) {
      clearConfigError();
    }

    const result = await saveConfig(payload);
    if (result) {
      setConfigStatus('Agent persona saved successfully.');
    }
  };

  const businessInitialValues = profile ? profileToFormValues(profile) : undefined;
  const agentInitialValues = config ? configToFormValues(config) : undefined;

  return (
    <div className="page-shell">
      <header className="page-header">
        <div>
          <h1>Agent setup wizard</h1>
          <p>
            Configure your business profile, choose an AI voice, and connect scheduling tools. Let’s start with the core
            business details so every call feels personal.
          </p>
        </div>
      </header>

      <section className="page-content page-content--narrow">
        <div className="setup-progress">
          <span className="chip chip--active">Step 1 · Business</span>
          <span className="chip">Step 2 · Voice & Script</span>
          <span className="chip">Step 3 · Phone & Integrations</span>
        </div>

        <div className="setup-context">
          <h2>Hello{user?.full_name ? `, ${user.full_name.split(' ')[0]}` : ''} 👋</h2>
          <p>
            We use this information to personalize the agent’s greetings, answer FAQs, and surface availability when
            callers try to book an appointment.
          </p>
        </div>

        {isLoading ? (
          <div className="empty-state">
            <h2>Loading your business profile…</h2>
          </div>
        ) : (
          <div className="setup-section">
            {businessStatus && <p className="status-banner status-banner--success">{businessStatus}</p>}
            {error && <p className="status-banner status-banner--error">{error}</p>}

            <BusinessInfoForm
              initialValues={businessInitialValues}
              onSubmit={handleBusinessSubmit}
              isSubmitting={isSaving}
              submitLabel={profile ? 'Update business profile' : 'Save and continue'}
            />
          </div>
        )}

        <div className="setup-subheader">
          <h3>Step 2 · Voice & persona</h3>
          <p>Tailor the agent’s sound, greeting, and knowledge so every call feels on-brand.</p>
        </div>

        {isConfigLoading ? (
          <div className="empty-state">
            <h2>Loading agent configuration…</h2>
          </div>
        ) : (
          <div className="setup-section">
            {configStatus && <p className="status-banner status-banner--success">{configStatus}</p>}
            {configError && <p className="status-banner status-banner--error">{configError}</p>}

            <AgentConfigForm
              initialValues={agentInitialValues}
              voices={voiceOptions}
              onSubmit={handleAgentConfigSubmit}
              onPreviewVoice={previewVoice}
              onReloadVoices={loadVoiceOptions}
              isSubmitting={isConfigSaving}
              isLoadingVoices={isLoadingVoices}
              error={configError}
              onClearError={clearConfigError}
            />
          </div>
        )}
      </section>
    </div>
  );
}
