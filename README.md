# AI Voice Agent Platform

This monorepo houses the foundations for an AI-powered voice agent platform that combines a FastAPI backend, a React (Vite) frontend, and a PostgreSQL database. The goal is to enable businesses to provision Twilio phone numbers, configure ElevenLabs voice personas, and orchestrate real-time AI conversations with customers.

## Project Structure

```
/workspace
├── ai_voice_agent_api/      # FastAPI backend with SQLAlchemy models and service scaffolding
│   ├── app/
│   │   ├── api/             # Versioned API routers (ping, auth, business, etc.)
│   │   ├── core/            # Configuration & logging helpers
│   │   ├── db/              # Async SQLAlchemy engine/session setup
│   │   ├── models/          # ORM models (User, Business, AgentConfig, Call, ...)
│   │   ├── schemas/         # Pydantic schemas (to be expanded)
│   │   ├── services/        # Integration service layer (Twilio, ElevenLabs, OpenAI, Google)
│   │   └── main.py          # FastAPI entrypoint with /api routes
│   ├── requirements.txt     # Backend dependencies
│   └── .env.example         # Environment variable template
│
└── ai-voice-agent-ui/       # React + TypeScript frontend (Vite)
    ├── src/
    │   ├── api/             # Typed API client helpers
    │   ├── components/      # Reusable UI elements
    │   ├── pages/           # Router pages (Landing, Auth, Dashboard, etc.)
    │   ├── App.tsx          # Route definitions
    │   └── main.tsx         # React entrypoint
    ├── package.json
    └── .env.example         # Frontend environment template
```

## Getting Started

### Prerequisites

- Node.js ≥ 18
- Python ≥ 3.11 with `pip`
- PostgreSQL instance (local or managed)

### Backend Setup

```bash
cd ai_voice_agent_api
python3 -m virtualenv .venv
source .venv/bin/activate
pip install --upgrade pip
pip install -r requirements.txt
cp .env.example .env  # update values as needed
uvicorn app.main:app --reload --port 8000
```

By default, the API exposes a health endpoint at `GET http://localhost:8000/api/ping` that returns `{"status": "ok"}`.

### Twilio Integration

Configure the following environment variables in `ai_voice_agent_api/.env` to enable automated phone-number provisioning:

- `AI_AGENT_TWILIO__ACCOUNT_SID`
- `AI_AGENT_TWILIO__AUTH_TOKEN`
- `AI_AGENT_TWILIO__VOICE_WEBHOOK_URL` (optional override)
- `AI_AGENT_TWILIO__STATUS_CALLBACK_URL` (optional override)

Authenticated users can then call:

- `POST /api/twilio/search` — preview available local numbers (supports country/area code filters).
- `POST /api/twilio/provision` — purchase and assign a number, automatically wiring the webhook endpoints.
- `GET /api/twilio/number` — retrieve the currently assigned number.
- `POST /api/twilio/voice-webhook` — Twilio will invoke this webhook; it returns a simple greeting powered by the saved agent persona.

### Frontend Setup

```bash
cd ai-voice-agent-ui
cp .env.example .env        # adjust VITE_API_BASE_URL if backend is remote
npm install
npm run dev
```

The frontend is available at `http://localhost:5173` and will display the connection status of the backend by calling `/api/ping`.

## Next Steps

1. **Authentication** – Introduce JWT-based signup/login endpoints and secure routes with middleware.
2. **Business Profile & Agent Config** – Implement forms and APIs to capture business details, voice preferences, and knowledge base configuration.
3. **Twilio & ElevenLabs Integrations** – Provision phone numbers, configure webhooks, and add text-to-speech previews.
4. **Real-time Call Handling** – Stream audio between Twilio Media Streams, STT, LLMs, and ElevenLabs for conversational flows.
5. **Dashboard & Analytics** – Surface call usage metrics, transcripts, and billing summaries.

The current scaffold is designed to support these milestones while keeping the architecture modular and easy to extend.
