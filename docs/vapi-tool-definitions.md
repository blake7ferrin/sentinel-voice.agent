# Vapi HVAC Assistant -- Tool Definitions

Use these when creating **custom function tools** in Vapi (Dashboard -> Tools, or API). Point each tool's **Server URL** at your webhook (e.g. `https://your-domain.com/webhook`). The server in this repo expects these names and parameters.

---

## 1. book_appointment (or check_availability)

- **Name (function identifier):** `book_appointment` or `check_availability`
- **Description:** Book an HVAC service appointment or check availability. Use when the caller wants to schedule repair, maintenance, or installation.
- **Parameters (JSON Schema):**

| Parameter            | Type   | Required | Description                                       |
|---------------------|--------|----------|---------------------------------------------------|
| serviceType         | string | yes      | e.g. repair, maintenance, installation, emergency |
| preferredDate       | string | no       | Preferred date (e.g. 2025-02-01 or "tomorrow")    |
| preferredTimeWindow | string | no       | e.g. morning, afternoon, 2-4 PM                   |
| address             | string | yes      | Full service address                              |
| customerName        | string | yes      | Caller's name                                     |
| customerPhone       | string | yes      | Caller's phone (E.164 preferred)                  |

Notes:
- Keep `preferredDate` and `preferredTimeWindow` human-friendly; the server will map or store as needed.
- Normalize phone numbers to E.164 (e.g. `+15551234567`) to reduce downstream errors.

---

## 2. submit_lead (or request_quote)

- **Name (function identifier):** `submit_lead` or `request_quote`
- **Description:** Submit a lead or quote request. Use when the caller wants a quote, estimate, or callback without booking yet.
- **Parameters (JSON Schema):**

| Parameter        | Type   | Required | Description                 |
|-----------------|--------|----------|-----------------------------|
| name            | string | yes      | Caller's name               |
| phone           | string | yes      | Caller's phone              |
| email           | string | no       | Caller's email              |
| serviceInterest | string | no       | e.g. new AC, furnace repair |
| address         | string | no       | Service address             |
| notes           | string | no       | Additional notes            |

Notes:
- If address is unknown, include it in `notes` and ask for a callback.

---

## 3. get_service_info (optional)

- **Name (function identifier):** `get_service_info`
- **Description:** Return service area, hours, payment options, or other FAQ info. Use when the caller asks about coverage, hours, or payment.
- **Parameters (JSON Schema):**

| Parameter | Type   | Required | Description                       |
|----------|--------|----------|-----------------------------------|
| topic    | string | no       | e.g. serviceArea, hours, payment  |

---

## Default tools (add in assistant)

- **transferCall** -- Destinations: `emergency` (number from `TRANSFER_EMERGENCY`), `office` / `scheduling` (from `TRANSFER_OFFICE` / `TRANSFER_SCHEDULING`).
- **endCall** -- So the assistant can end the call politely when the user is done.

---

## Server response for tool-calls

Your Server URL must respond to `tool-calls` with:

```json
{
  "results": [
    { "toolCallId": "<id from request>", "result": "<short, speakable message>" }
  ]
}
```

Keep `result` short and natural for the agent to speak (e.g. "You're booked for Tuesday 2-4 PM. We'll send a confirmation text.").
