# Vapi Webhook Server (HVAC Voice Agent)

Node/Express server that implements the **Server URL** for your Vapi HVAC assistant. It receives `tool-calls` and `end-of-call-report` webhooks and integrates with your CRM via **adapters**.

## CRM adapters (universal)

Set **CRM_PROVIDER** in `.env`:

- **housecall_pro** — Uses [Housecall Pro API](https://docs.housecallpro.com/). Set `CRM_API_KEY` (or `HOUSECALL_PRO_API_KEY`) to your HCP API key (MAX/XL plan). Creates customers, jobs, and leads in Housecall Pro.
- **generic** (or leave unset) — Calls your REST API at `CRM_BASE_URL`. POSTs to `/appointments` and `/leads`. Set `CRM_BASE_URL` and `CRM_API_KEY` as needed. Use for any other CRM or custom API.

## Setup

1. Copy `.env.example` from the project root to `.env`.
2. Set `CRM_PROVIDER` and auth:
   - Housecall Pro: `CRM_PROVIDER=housecall_pro`, `CRM_API_KEY=your_hcp_api_key`.
   - Generic: `CRM_PROVIDER=generic` (or omit), `CRM_BASE_URL=https://api.your-crm.com`, `CRM_API_KEY=...`.
3. Install and run:

```bash
cd server
npm install
npm start
```

For local testing with Vapi, expose the server with a tunnel (e.g. ngrok) and set your Vapi assistant's Server URL to `https://your-tunnel.ngrok.io/webhook`. See [Vapi webhook testing](https://docs.vapi.ai/cli/webhook).

## Endpoints

- **POST /webhook** — Receives all Vapi webhook events. Responds to:
  - **tool-calls**: Runs `book_appointment`, `check_availability`, `submit_lead`, `request_quote`, `get_service_info` via the active adapter and returns `{ results: [{ toolCallId, result }] }`.
  - **end-of-call-report**: Logs transcript, duration, and outcome; replace with your CRM/analytics integration.
- **GET /health** — Health check.

## Adding another CRM

Add a new file under `server/adapters/` (e.g. `myCrm.js`) that exports `bookAppointment`, `submitLead`, and `getServiceInfo` with the same signatures. In `adapters/index.js`, map a new `CRM_PROVIDER` value to that module.

## Env vars (see project root `.env.example`)

- `PORT` — Server port (default 4242).
- `CRM_PROVIDER` — `housecall_pro` or `generic` (or unset = generic).
- `CRM_BASE_URL` — For generic adapter only: base URL of your API.
- `CRM_API_KEY` — Housecall Pro API key, or generic API key.
- `HOUSECALL_PRO_API_KEY` — Alternative env name for HCP API key.
