import { useEffect, useState } from 'react';

import type { AgentConfigPayload } from '../api/agentConfig';
import type { BusinessPayload } from '../api/business';
import { AgentConfigForm } from '../components/forms/AgentConfigForm';
import { BusinessInfoForm } from '../components/forms/BusinessInfoForm';
import { useAgentConfig } from '../hooks/useAgentConfig';
import { useBusinessProfile } from '../hooks/useBusinessProfile';
import { useTelephony } from '../hooks/useTelephony';
import { configToFormValues } from '../utils/agent';
import { profileToFormValues } from '../utils/business';

export function SettingsPage() {
  const { profile, isLoading, isSaving, error, saveProfile, clearError } = useBusinessProfile();
  const {
    config,
    isLoading: isAgentLoading,
    isSaving: isAgentSaving,
    error: agentError,
    saveConfig,
    voiceOptions,
    loadVoiceOptions,
    isLoadingVoices,
    previewVoice,
    clearError: clearAgentError,
  } = useAgentConfig();
  const {
    assignedNumber,
    availableNumbers,
    isLoading: isTelephonyLoading,
    isSearching,
    isProvisioning,
    error: telephonyError,
    searchAvailableNumbers,
    provision,
    refreshAssignedNumber,
    clearError: clearTelephonyError,
  } = useTelephony();

  const [businessStatus, setBusinessStatus] = useState<string | null>(null);
  const [agentStatus, setAgentStatus] = useState<string | null>(null);
  const [searchCountryCode, setSearchCountryCode] = useState<string>('US');
  const [searchAreaCode, setSearchAreaCode] = useState<string>('');
  const [searchContains, setSearchContains] = useState<string>('');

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
      setBusinessStatus('Business information updated successfully.');
    }
  };

  const handleAgentSubmit = async (payload: AgentConfigPayload) => {
    setAgentStatus(null);

    if (agentError) {
      clearAgentError();
    }

    const result = await saveConfig(payload);
    if (result) {
      setAgentStatus('Agent persona updated successfully.');
    }
  };

  const businessInitialValues = profile ? profileToFormValues(profile) : undefined;
  const agentInitialValues = config ? configToFormValues(config) : undefined;

  const handleSearchNumbers = async () => {
    clearTelephonyError();
    await searchAvailableNumbers({
      country_code: searchCountryCode,
      area_code: searchAreaCode ? searchAreaCode : undefined,
      contains: searchContains ? searchContains : undefined,
      limit: 5,
    });
  };

  const handleProvisionNumber = async (phoneNumber: string | null) => {
    clearTelephonyError();
    const result = await provision({
      country_code: searchCountryCode,
      phone_number: phoneNumber ?? undefined,
      area_code: searchAreaCode ? searchAreaCode : undefined,
    });
    if (result) {
      setAgentStatus('Twilio phone number assigned successfully.');
      await refreshAssignedNumber();
    }
  };

  return (
    <div className="page-shell">
      <header className="page-header">
        <div>
          <h1>Platform settings</h1>
          <p>Manage your business profile, fine-tune the AI agent’s persona, and control integrations from one place.</p>
        </div>
      </header>

      <section className="page-content page-content--narrow">
        <div className="settings-grid">
          <div className="settings-card">
            <h2>Business profile</h2>
            <p className="settings-description">
              Keep your address, availability, and booking preferences accurate so callers always receive up-to-date information.
            </p>

            {isLoading ? (
              <div className="empty-state">
                <h2>Loading business details…</h2>
              </div>
            ) : (
              <>
                {businessStatus && <p className="status-banner status-banner--success">{businessStatus}</p>}
                {error && <p className="status-banner status-banner--error">{error}</p>}

                <BusinessInfoForm
                  initialValues={businessInitialValues}
                  onSubmit={handleBusinessSubmit}
                  isSubmitting={isSaving}
                  submitLabel={profile ? 'Save changes' : 'Create business profile'}
                />
              </>
            )}
          </div>

            <div className="settings-card">
              <h2>Agent voice & persona</h2>
              <p className="settings-description">
                Adjust the AI receptionist’s tone, greeting, and knowledge. Update these settings any time your services or team change.
              </p>

              {isAgentLoading ? (
                <div className="empty-state">
                  <h2>Loading agent configuration…</h2>
                </div>
              ) : (
                <>
                  {agentStatus && <p className="status-banner status-banner--success">{agentStatus}</p>}
                  {agentError && <p className="status-banner status-banner--error">{agentError}</p>}

                  <AgentConfigForm
                    initialValues={agentInitialValues}
                    voices={voiceOptions}
                    onSubmit={handleAgentSubmit}
                    onPreviewVoice={previewVoice}
                    onReloadVoices={loadVoiceOptions}
                    isSubmitting={isAgentSaving}
                    isLoadingVoices={isLoadingVoices}
                    error={agentError}
                    onClearError={clearAgentError}
                  />
                </>
              )}
            </div>

            <div className="settings-card">
              <h2>Integrations & billing</h2>
              <p className="settings-description">
                Connect Twilio, Google Calendar, and configure billing thresholds to stay on top of usage. Integration controls
                are under active development.
              </p>

              <div className="telephony-card">
                <div className="telephony-header">
                  <h3>Twilio phone number</h3>
                  <button
                    type="button"
                    className="secondary"
                    onClick={() => void refreshAssignedNumber()}
                    disabled={isTelephonyLoading}
                  >
                    Refresh
                  </button>
                </div>

                {isTelephonyLoading ? (
                  <p>Checking assigned number…</p>
                ) : assignedNumber ? (
                  <div className="telephony-assigned">
                    <strong>{assignedNumber.phone_number}</strong>
                    {assignedNumber.friendly_name && <span>{assignedNumber.friendly_name}</span>}
                  </div>
                ) : (
                  <p className="telephony-empty">No Twilio number assigned yet.</p>
                )}

                <div className="telephony-search">
                  <div className="telephony-fields">
                    <label>
                      <span>Country code</span>
                      <input
                        value={searchCountryCode}
                        onInput={(event) => setSearchCountryCode((event.target as HTMLInputElement).value.toUpperCase())}
                        maxLength={2}
                      />
                    </label>
                    <label>
                      <span>Area code</span>
                      <input
                        value={searchAreaCode}
                        onInput={(event) => setSearchAreaCode((event.target as HTMLInputElement).value)}
                        placeholder="212"
                      />
                    </label>
                    <label>
                      <span>Contains</span>
                      <input
                        value={searchContains}
                        onInput={(event) => setSearchContains((event.target as HTMLInputElement).value)}
                        placeholder="555"
                      />
                    </label>
                  </div>

                  <div className="telephony-actions">
                    <button type="button" onClick={handleSearchNumbers} disabled={isSearching}>
                      {isSearching ? 'Searching…' : 'Search numbers'}
                    </button>
                    <button
                      type="button"
                      className="secondary"
                      onClick={() => handleProvisionNumber(null)}
                      disabled={isProvisioning}
                    >
                      {isProvisioning ? 'Provisioning…' : 'Auto-provision'}
                    </button>
                  </div>
                </div>

                {telephonyError && <p className="form-error">{telephonyError}</p>}

                {availableNumbers.length > 0 && (
                  <div className="telephony-results">
                    <h4>Available numbers</h4>
                    <ul>
                      {availableNumbers.map((number) => (
                        <li key={number.phone_number}>
                          <div>
                            <strong>{number.phone_number}</strong>
                            <span>
                              {number.locality ? `${number.locality}, ` : ''}
                              {number.region ?? ''}
                            </span>
                          </div>
                          <button
                            type="button"
                            onClick={() => handleProvisionNumber(number.phone_number)}
                            disabled={isProvisioning}
                          >
                            {isProvisioning ? 'Assigning…' : 'Assign number'}
                          </button>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            </div>
        </div>
      </section>
    </div>
  );
}
