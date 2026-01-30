# Telephony setup (CallRail + Twilio)

Phone numbers and call handling are configured in **Vapi**, not in this repo's webhook server. You can use **Twilio** numbers in Vapi and keep **CallRail** for tracking by forwarding CallRail to your Vapi number.

## 60-second quickstart

1. Decide: **Twilio-only** in Vapi, or **CallRail + Vapi** forwarding.
2. Set up the number(s) in Vapi and assign your assistant.
3. Place a test call and confirm the assistant answers.

---

## Option 1: Twilio numbers in Vapi (recommended for scale)

Vapi supports Twilio natively. You can import existing Twilio numbers or buy new ones and attach them to your HVAC assistant.

### Steps

1. **Twilio account**  
   Sign up at [Twilio](https://console.twilio.com/) and get a phone number (or use an existing one).

2. **Twilio credentials**  
   In Twilio Console -> **Account** -> **API keys & tokens**, note your **Account SID** and **Auth Token**.

3. **Import the number into Vapi**  
   - In [Vapi Dashboard](https://dashboard.vapi.ai/) go to **Phone Numbers** -> **Import**.  
   - Choose **Twilio**, enter the phone number and your Twilio **Account SID** and **Auth Token**, then import.  
   - Full steps: [Vapi - Import number from Twilio](https://docs.vapi.ai/phone-numbers/import-twilio).

4. **Assign your assistant**  
   On the imported number's page in Vapi, set the **Assistant** to your HVAC Realtime assistant.

5. **Optional: SIP trunking**  
   For more control (e.g. use a Twilio Elastic SIP Trunk with many numbers), see [Vapi - Twilio SIP Integration](https://docs.vapi.ai/advanced/sip/twilio).

### Result

- Inbound: Calls to your Twilio number are answered by your Vapi assistant.
- Outbound: You can place calls via Vapi API/Dashboard using that Twilio number as the caller ID.

---

## Option 2: CallRail + Vapi (keep CallRail tracking)

Vapi does not have a direct CallRail integration. You keep CallRail for tracking/attribution and send the actual call to Vapi by **forwarding** CallRail to your Vapi number.

### How it works

- Caller dials your **CallRail tracking number**.
- CallRail records the call for tracking/attribution.
- CallRail **forwards** the call to a destination number you choose.
- That destination is a number that **Vapi** answers (see below).

So: **CallRail number -> forward to -> Vapi number**. CallRail keeps tracking; Vapi runs the voice agent.

### Steps

1. **Get a number that Vapi will answer**  
   Use either:
   - A **free Vapi number** (Vapi Dashboard -> Phone Numbers -> add a number), or  
   - A **Twilio number** you've imported into Vapi (see Option 1).

2. **Note that number**  
   You need the E.164 format (e.g. `+15551234567`) for the next step.

3. **Configure CallRail to forward to Vapi**  
   - In CallRail, go to the **Numbers** (or **Call Flow** / **Call Routing**) section.  
   - Select the tracking number you want the HVAC agent to answer.  
   - Set the **forward / destination** number to the Vapi number from step 1 (e.g. your Vapi free number or your Twilio number in Vapi).  
   - Save.

4. **Assign your assistant in Vapi**  
   In Vapi Dashboard, make sure that number has your HVAC Realtime assistant assigned.

### Result

- Caller sees your CallRail tracking number.
- CallRail tracks the call; then forwards it to Vapi.
- Vapi answers with your HVAC assistant. CallRail attribution is preserved; the agent runs in Vapi.

### Tips

- **Multiple tracking numbers**: Repeat the same forward destination for each CallRail number you want the agent to handle.  
- **Fallback**: If you want humans to take some calls, use CallRail's call flow (e.g. business hours -> forward to office; after hours -> forward to Vapi).  
- **Twilio + CallRail**: If you use a Twilio number in Vapi as the forward target, you get Twilio reliability and Vapi's Twilio support; CallRail still does tracking before the forward.

---

## Safety and reliability notes

- **Test inbound and outbound**: Place at least one live test call and confirm the assistant answers, transfers, and ends calls cleanly.
- **E.164 formatting**: Use `+1` with 10 digits for US numbers. Inconsistent formats can fail in Vapi or Twilio.
- **Call recording policies**: Ensure you comply with local call recording laws and update greetings if required.

---

## Summary

| Goal                         | Approach                                                                 |
|-----------------------------|---------------------------------------------------------------------------|
| Use Twilio numbers with Vapi | Import Twilio number in Vapi (Account SID + Auth Token). [Docs](https://docs.vapi.ai/phone-numbers/import-twilio). |
| Keep CallRail tracking      | In CallRail, set "forward to" = your Vapi number (free or Twilio).       |
| Use both                    | Use Twilio number in Vapi; in CallRail, forward to that Twilio number.   |

No code or env vars are required in this repo for telephony; everything is set in the Vapi Dashboard and CallRail (and Twilio if you use it).
