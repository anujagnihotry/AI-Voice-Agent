import { useMemo, useState } from 'react';

import { useDashboard } from '../hooks/useDashboard';

function formatDuration(seconds: number | null | undefined): string {
  if (!seconds || seconds <= 0) return '—';
  const minutes = Math.floor(seconds / 60);
  const remainingSeconds = seconds % 60;
  if (minutes === 0) {
    return `${remainingSeconds}s`;
  }
  return `${minutes}m ${remainingSeconds.toString().padStart(2, '0')}s`;
}

function formatTimestamp(timestamp: string | null | undefined): string {
  if (!timestamp) return '—';
  try {
    const date = new Date(timestamp);
    return date.toLocaleString();
  } catch {
    return timestamp;
  }
}

export function DashboardPage() {
  const {
    overview,
    calls,
    selectedCall,
    isLoadingOverview,
    isLoadingCalls,
    isLoadingCallDetail,
    error,
    loadCallDetail,
    refreshCalls,
    refreshOverview,
    clearError,
  } = useDashboard();

  const [activeCallId, setActiveCallId] = useState<number | null>(null);

  const costDisplay = useMemo(() => {
    if (!overview) return '$0.00';
    return `$${overview.estimated_cost.toFixed(2)}`;
  }, [overview]);

  const handleSelectCall = async (callId: number) => {
    if (activeCallId === callId) {
      setActiveCallId(null);
      return;
    }
    setActiveCallId(callId);
    await loadCallDetail(callId);
  };

  return (
    <div className="page-shell">
      <header className="page-header">
        <div>
          <h1>Dashboard overview</h1>
          <p>Track call performance, monitor agent usage, and review transcripts.</p>
        </div>
        <div className="dashboard-actions">
          <button type="button" className="secondary" onClick={() => { void refreshOverview(); void refreshCalls(); }}>
            Refresh data
          </button>
        </div>
      </header>

      <section className="page-content page-content--narrow">
        {error && (
          <div className="status-banner status-banner--error">
            <span>{error}</span>
            <button type="button" className="secondary" onClick={clearError}>
              Dismiss
            </button>
          </div>
        )}

        <div className="stats-grid">
          <div className="stats-card">
            <span>Total calls</span>
            <strong>{isLoadingOverview ? '—' : overview?.total_calls ?? 0}</strong>
          </div>
          <div className="stats-card">
            <span>Total minutes</span>
            <strong>{isLoadingOverview ? '—' : overview?.total_minutes ?? 0}</strong>
          </div>
          <div className="stats-card">
            <span>Estimated cost</span>
            <strong>{isLoadingOverview ? '—' : costDisplay}</strong>
          </div>
          <div className="stats-card">
            <span>Assigned number</span>
            <strong>{isLoadingOverview ? '—' : overview?.assigned_phone_number ?? 'Not assigned'}</strong>
          </div>
        </div>

        <div className="dashboard-grid">
          <div className="call-list">
            <div className="call-list__header">
              <h2>Recent calls</h2>
              <span>{isLoadingCalls ? 'Loading…' : `${calls.length} records`}</span>
            </div>

            {calls.length === 0 && !isLoadingCalls ? (
              <div className="call-list__empty">
                <p>No calls recorded yet. Once your AI assistant handles calls, they will appear here.</p>
              </div>
            ) : (
              <ul>
                {calls.map((call) => (
                  <li
                    key={call.id}
                    className={call.id === activeCallId ? 'call-list__item call-list__item--active' : 'call-list__item'}
                    onClick={() => void handleSelectCall(call.id)}
                  >
                    <div className="call-list__meta">
                      <strong>{call.caller_number ?? 'Unknown caller'}</strong>
                      <span>{formatTimestamp(call.started_at)}</span>
                    </div>
                    <div className="call-list__details">
                      <span>{call.call_status ?? 'in-progress'}</span>
                      <span>{formatDuration(call.duration_seconds)}</span>
                    </div>
                    {call.transcript_preview && <p>{call.transcript_preview}</p>}
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="call-detail">
            <div className="call-detail__header">
              <h2>Call transcript</h2>
              {isLoadingCallDetail && <span>Loading…</span>}
            </div>
            {activeCallId === null || !selectedCall ? (
              <div className="call-detail__placeholder">
                <p>Select a call to inspect its transcript and conversation history.</p>
              </div>
            ) : (
              <div className="call-detail__body">
                <dl>
                  <div>
                    <dt>Caller</dt>
                    <dd>{selectedCall.caller_number ?? 'Unknown'}</dd>
                  </div>
                  <div>
                    <dt>Status</dt>
                    <dd>{selectedCall.call_status ?? '—'}</dd>
                  </div>
                  <div>
                    <dt>Duration</dt>
                    <dd>{formatDuration(selectedCall.duration_seconds)}</dd>
                  </div>
                  <div>
                    <dt>Cost</dt>
                    <dd>
                      {selectedCall.estimated_cost_usd !== null && selectedCall.estimated_cost_usd !== undefined
                        ? `$${selectedCall.estimated_cost_usd.toFixed(2)}`
                        : '—'}
                    </dd>
                  </div>
                </dl>

                <div className="call-detail__turns">
                  <h3>Conversation</h3>
                  <ul>
                    {selectedCall.turns.map((turn, index) => (
                      <li key={`${turn.timestamp}-${index}`}>
                        <span className="call-detail__speaker">{turn.speaker.toUpperCase()}</span>
                        <span>{turn.content}</span>
                        {turn.timestamp && <time>{formatTimestamp(turn.timestamp)}</time>}
                      </li>
                    ))}
                  </ul>
                </div>

                {selectedCall.transcript && (
                  <div className="call-detail__transcript">
                    <h3>Full transcript</h3>
                    <pre>{selectedCall.transcript}</pre>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
