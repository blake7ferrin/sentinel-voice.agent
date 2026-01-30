# HVAC Voice Agent (Vapi + OpenAI Realtime)

Production-style HVAC voice agent built with [Vapi](https://vapi.ai) and the **OpenAI Realtime API**. The agent answers calls 24/7, schedules service, captures leads, handles emergencies, and transfers to your team when needed. The webhook server supports **Housecall Pro** and a **generic** REST API so you can plug in your own CRM later.

## What's in this repo

- **docs/vapi-assistant-prompt.md** -- System prompt and first message for the Vapi assistant (paste into Dashboard or use via API).
- **docs/vapi-tool-definitions.md** -- Tool definitions for Vapi (book appointment, submit lead, get service info).
- **docs/housecall-pro-setup.md** -- Housecall Pro setup (API key, env vars).
- **docs/telephony-setup.md** -- Telephony: CallRail (forward to Vapi) and Twilio (import numbers into Vapi).
- **.env.example** -- Env vars for Vapi, Server URL, CRM provider (Housecall Pro or generic), and transfer numbers.
- **server/** -- Node/Express webhook server with **CRM adapters**: Housecall Pro and generic REST API.
- **scripts/** -- Optional automation scripts (deploy prompt, sync tools, validate env, smoke tests).

## Quick start

1. **Vapi account**  
   Sign up at [vapi.ai](https://vapi.ai) and get an API key.

2. **Create the assistant in Vapi**  
   - Model: **OpenAI Realtime** -- `gpt-realtime-2025-08-28`.  
   - Voice: `marin` or `cedar`.  
   - Copy the **system message** and **firstMessage** from [docs/vapi-assistant-prompt.md](docs/vapi-assistant-prompt.md) (replace placeholders).  
   - Add tools: **transferCall** (emergency, office), **endCall**, and your custom tools (book appointment, submit lead). See [docs/vapi-tool-definitions.md](docs/vapi-tool-definitions.md).  
   - Set the assistant's **Server URL** to your webhook URL (e.g. `https://your-domain.com/webhook` or ngrok for local testing).

3. **Backend**  
   - Copy `.env.example` to `.env`.
   - **Housecall Pro**: Set `CRM_PROVIDER=housecall_pro` and `CRM_API_KEY` to your Housecall Pro API key (MAX/XL plan). See [docs/housecall-pro-setup.md](docs/housecall-pro-setup.md).
   - **Generic**: Set `CRM_PROVIDER=generic` (or leave unset), `CRM_BASE_URL`, and `CRM_API_KEY` to your own API.
   - In **server/**, run `npm install` and `npm start`. Expose via ngrok or your host and use that URL as the Server URL in Vapi.

4. **Phone number / telephony**  
   - **Twilio**: Import a Twilio number into Vapi (Dashboard -> Phone Numbers -> Import; Account SID + Auth Token). See [docs/telephony-setup.md](docs/telephony-setup.md).
   - **CallRail**: Keep CallRail for tracking; in CallRail set "forward to" to your Vapi number (free or Twilio). See [docs/telephony-setup.md](docs/telephony-setup.md).

## Automation scripts (optional)

These scripts use the Vapi API and your repo files to reduce manual steps.

1. **Validate env vars**
   - `node scripts/validate-env.mjs`

2. **Deploy prompt to Vapi**
   - `node scripts/vapi-deploy-prompt.mjs --assistant-id <id>`

3. **Sync tools to Vapi**
   - `node scripts/vapi-sync-tools.mjs --assistant-id <id>`

4. **Smoke test your server**
   - `node scripts/smoke-test.mjs`

Env vars used by scripts:
- `VAPI_API_KEY` (required for Vapi API scripts)
- `VAPI_ASSISTANT_ID` (optional if you pass `--assistant-id`)
- `VAPI_SERVER_URL` (tool server URL, used by sync + smoke test)
- `VAPI_TOOL_SERVER_URL` (optional override for tool server URL)
- `VAPI_API_BASE_URL` (optional override, default `https://api.vapi.ai`)

## CRM adapters (universal)

The server picks a CRM adapter from **CRM_PROVIDER**:

| Provider         | Use case |
|-----------------|----------|
| `housecall_pro` | Housecall Pro (customers, jobs, leads via [Housecall Pro API](https://docs.housecallpro.com/)). |
| `generic`       | Your own REST API at `CRM_BASE_URL` (POST `/appointments`, POST `/leads`). Leave `CRM_PROVIDER` unset for this. |

Custom tools (book appointment, submit lead, get service info) work the same in Vapi; the server translates them to Housecall Pro or your API depending on the adapter.

## Custom tools (Server URL)

The webhook server expects these tool names from Vapi (see [docs/vapi-tool-definitions.md](docs/vapi-tool-definitions.md)):

- **book_appointment** / **check_availability** -- `serviceType`, `preferredDate`, `preferredTimeWindow`, `address`, `customerName`, `customerPhone`.
- **submit_lead** / **request_quote** -- `name`, `phone`, `email`, `serviceInterest`, `address`, `notes`.
- **get_service_info** (optional) -- `topic` (e.g. `serviceArea`, `hours`, `payment`).

## Telephony (CallRail + Twilio)

- **Twilio**: Vapi supports importing Twilio numbers (Dashboard -> Phone Numbers -> Import). Use Twilio for scale and international numbers. [Vapi - Import from Twilio](https://docs.vapi.ai/phone-numbers/import-twilio).
- **CallRail**: Vapi has no direct CallRail integration. Forward CallRail calls to your Vapi number (free or Twilio) so CallRail keeps tracking and Vapi answers. Full steps: [docs/telephony-setup.md](docs/telephony-setup.md).

## Docs

- [Vapi OpenAI Realtime](https://docs.vapi.ai/openai-realtime)
- [Vapi Server URL / webhooks](https://docs.vapi.ai/server-url)
- [Vapi Custom Tools](https://docs.vapi.ai/tools/custom-tools)
- [Vapi - Import from Twilio](https://docs.vapi.ai/phone-numbers/import-twilio)
- [Housecall Pro API](https://docs.housecallpro.com/)
