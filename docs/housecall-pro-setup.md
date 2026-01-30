# Housecall Pro setup

Use the **Housecall Pro** adapter so the HVAC voice agent creates customers, jobs, and leads directly in Housecall Pro.

## 30-second quickstart

1. Set env vars (`CRM_PROVIDER=housecall_pro`, `CRM_API_KEY=...`).
2. Run the server: `cd server && npm start`.
3. Trigger a booking tool call (e.g. "Schedule a repair for tomorrow afternoon") and confirm the customer/job in Housecall Pro.

## Requirements

- Housecall Pro account on **MAX or XL plan** (API access is only available on these plans).
- An **API key** from Housecall Pro. Generate it in Housecall Pro: **Settings -> Integrations -> API** (or see [Housecall Pro API overview](https://help.housecallpro.com/en/articles/8505035-api-overview)).

## Env vars

In your `.env` (project root or where you run the server):

```env
CRM_PROVIDER=housecall_pro
CRM_API_KEY=your_housecall_pro_api_key
```

You can also use `HOUSECALL_PRO_API_KEY` instead of `CRM_API_KEY` if you prefer. If both are set, `CRM_API_KEY` wins.

You do **not** need `CRM_BASE_URL` for Housecall Pro; the adapter uses `https://api.housecallpro.com/v1`.

## What the adapter does

- **Book appointment** -- Creates a **customer** in Housecall Pro (from name, phone, address), then creates a **job** linked to that customer with the requested service type and preferred date/time.
- **Submit lead** -- Creates a **customer**, then creates a **lead** linked to that customer with service interest and notes.
- **Get service info** -- Returns static FAQ-style text (service area, hours, payment). No API call.

Field names and request bodies are based on the [Housecall Pro Public API](https://docs.housecallpro.com/). If the API schema changes, you may need to adjust `server/adapters/housecallPro.js` (e.g. customer address fields, job `scheduled_start_time` format, or lead payload). Check the latest docs at [docs.housecallpro.com](https://docs.housecallpro.com/).

## Testing

1. Set `CRM_PROVIDER=housecall_pro` and `CRM_API_KEY=...`.
2. Run the server: `cd server && npm start`.
3. Trigger a tool from Vapi (e.g. "I'd like to schedule a repair for tomorrow afternoon"). Check your Housecall Pro account for the new customer and job (or lead).

### Optional: quick API smoke test (no voice)

Use this to validate the API key quickly:

```bash
curl -s -H "Authorization: Bearer $env:CRM_API_KEY" `
  -H "Accept: application/json" `
  https://api.housecallpro.com/v1/customers
```

If you get a 200 with a JSON response, the key is working. If you get 401, verify plan and key.

## Safety and reliability notes

- **Rate limits**: Housecall Pro rate-limits API calls. Avoid hammering tools in rapid succession; consider a backoff/retry if you see 429s.
- **Time zones**: Confirm the intended timezone for `scheduled_start_time` if you set it explicitly in `server/adapters/housecallPro.js`.
- **PII in logs**: Avoid logging raw phone numbers or full addresses in production.
- **Missing data**: Ensure the assistant collects name, phone, and address before booking; missing required fields will fail validation in HCP.

## Troubleshooting

- **401 Unauthorized** -- Check that your API key is correct and that your account is on MAX or XL.
- **429 Rate limit** -- Housecall Pro rate-limits API calls; the adapter does not retry. Reduce call volume or contact Housecall Pro.
- **Missing or wrong fields** -- The adapter maps voice-collected data to HCP's schema. If HCP returns validation errors, compare `server/adapters/housecallPro.js` with the current [Housecall Pro API docs](https://docs.housecallpro.com/) for customers, jobs, and leads.
