/**
 * Vapi webhook server for HVAC voice agent.
 * Receives tool-calls and end-of-call-report; integrates with CRM via adapters.
 *
 * Set CRM_PROVIDER to "housecall_pro" for Housecall Pro, or "generic" (or leave unset) for generic REST API.
 * Set VAPI_SERVER_URL to https://your-domain.com/webhook (or use ngrok for local testing).
 */

import express from 'express';
import { getAdapter } from './adapters/index.js';

const app = express();
app.use(express.json({ limit: '1mb' }));

const PORT = process.env.PORT ?? 4242;

let adapter;
getAdapter()
  .then((a) => {
    adapter = a;
    console.log('CRM adapter loaded:', process.env.CRM_PROVIDER ?? 'generic');
    app.listen(PORT, () => {
      console.log(`Vapi webhook server listening on port ${PORT}. Webhook URL: http://localhost:${PORT}/webhook`);
    });
  })
  .catch((err) => {
    console.error('Failed to load CRM adapter:', err);
    process.exit(1);
  });

function getToolHandlers() {
  if (!adapter) throw new Error('Adapter not yet loaded');
  return {
    book_appointment: adapter.bookAppointment,
    check_availability: adapter.bookAppointment,
    submit_lead: adapter.submitLead,
    request_quote: adapter.submitLead,
    get_service_info: adapter.getServiceInfo,
  };
}

// --- Webhook endpoint ---

app.post('/webhook', async (req, res) => {
  const body = req.body;
  const message = body?.message;
  const type = message?.type;

  if (!type) {
    return res.status(400).json({ error: 'Missing message.type' });
  }

  if (type === 'tool-calls') {
    if (!adapter) {
      return res.status(503).json({ error: 'Adapter not ready' });
    }
    const toolHandlers = getToolHandlers();
    const toolCallList = message.toolCallList ?? [];
    const results = [];

    for (const tc of toolCallList) {
      const id = tc.id;
      const name = tc.name ?? tc.function?.name;
      const params = tc.arguments ?? tc.parameters ?? tc.function?.arguments ?? {};

      const handler = toolHandlers[name];
      let resultText;
      try {
        resultText = handler
          ? await Promise.resolve(handler(params))
          : `I couldn't complete that action. I can transfer you to someone who can help.`;
      } catch (err) {
        console.error(`Tool ${name} error:`, err);
        resultText = `Something went wrong on our end. I can transfer you to the office to complete this.`;
      }
      results.push({ toolCallId: id, result: resultText });
    }

    return res.status(200).json({ results });
  }

  if (type === 'end-of-call-report') {
    const artifact = body?.message?.artifact ?? body?.artifact;
    const call = body?.message?.call ?? body?.call;
    const endedReason = body?.message?.endedReason ?? body?.endedReason;

    // TODO: send to your CRM/analytics (e.g. log, or POST to your API)
    const report = {
      callId: call?.id,
      endedReason,
      transcript: artifact?.transcript,
      duration: call?.endedAt && call?.startedAt ? (new Date(call.endedAt) - new Date(call.startedAt)) / 1000 : null,
      messages: artifact?.messages,
    };
    console.log('End-of-call-report:', JSON.stringify(report, null, 2));

    return res.status(200).send();
  }

  // Other events: status-update, hang, transcript, etc. — no response required
  res.status(200).send();
});

app.get('/health', (req, res) => {
  res.status(200).json({ ok: true });
});
