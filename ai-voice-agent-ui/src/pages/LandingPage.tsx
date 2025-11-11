import { Link } from 'react-router-dom';

import { PingStatus } from '../components/PingStatus';

export function LandingPage() {
  return (
    <div className="app-shell">
      <header className="app-header">
        <h1>Build AI Voice Agents in Minutes</h1>
        <p>
          Provision a Twilio number, craft a lifelike ElevenLabs voice, and let an AI assistant handle your customer
          calls—booking, answering questions, and syncing with your business tools.
        </p>
      </header>

      <main className="app-content">
        <section className="hero-card">
          <h2>Your AI-powered receptionist, available 24/7</h2>
          <p>
            Sign up to configure your business profile, customize the voice persona, and monitor performance from a
            unified dashboard. The platform is designed for fast onboarding so you can launch with confidence.
          </p>

          <div className="cta-actions">
            <Link to="/signup">
              <button type="button">Create your agent</button>
            </Link>
            <Link to="/login">
              <button type="button" className="secondary">
                Sign in
              </button>
            </Link>
          </div>

          <PingStatus />

          <div className="feature-grid">
            <article className="feature-card">
              <h3>Guided Agent Setup</h3>
              <p>Collect business info, scripts, and integrations with a step-by-step wizard tailored for voice agents.</p>
            </article>
            <article className="feature-card">
              <h3>Real-time AI Calls</h3>
              <p>Connect callers to an ElevenLabs-powered AI voice that understands your business context instantly.</p>
            </article>
            <article className="feature-card">
              <h3>Actionable Insights</h3>
              <p>Review call analytics, transcripts, bookings, and billing details from a modern operator dashboard.</p>
            </article>
          </div>
        </section>
      </main>
    </div>
  );
}
