import { getEnv } from './vapi-lib.mjs';

function usage() {
  console.log('Usage: node scripts/smoke-test.mjs');
}

function deriveHealthUrl(webhookUrl) {
  if (webhookUrl.endsWith('/webhook')) {
    return webhookUrl.replace(/\/webhook\/?$/, '/health');
  }
  return `${webhookUrl.replace(/\/$/, '')}/health`;
}

async function main() {
  const webhookUrl = getEnv('VAPI_SERVER_URL');
  if (!webhookUrl) {
    usage();
    throw new Error('Missing VAPI_SERVER_URL in env.');
  }

  const healthUrl = getEnv('VAPI_HEALTH_URL', deriveHealthUrl(webhookUrl));

  const healthRes = await fetch(healthUrl);
  if (!healthRes.ok) {
    throw new Error(`Health check failed: ${healthRes.status} ${healthRes.statusText}`);
  }
  console.log('Health check OK:', healthUrl);

  const payload = {
    message: {
      type: 'tool-calls',
      toolCallList: [
        {
          id: 'smoke-1',
          name: 'get_service_info',
          arguments: { topic: 'hours' },
        },
      ],
    },
  };

  const toolRes = await fetch(webhookUrl, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });

  if (!toolRes.ok) {
    const text = await toolRes.text();
    throw new Error(`Tool call failed: ${toolRes.status} ${toolRes.statusText} - ${text}`);
  }

  const result = await toolRes.json().catch(() => ({}));
  console.log('Tool call OK:', JSON.stringify(result));
}

main().catch((err) => {
  console.error(err.message);
  process.exit(1);
});
