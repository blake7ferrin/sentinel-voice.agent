import { getEnv, readFileRelative, requireEnv, vapiRequest } from './vapi-lib.mjs';

function usage() {
  console.log('Usage: node scripts/vapi-deploy-prompt.mjs --assistant-id <id> [--prompt-file docs/vapi-assistant-prompt.md]');
}

function extractCodeBlock(text, headingRegex) {
  const match = text.match(new RegExp(`${headingRegex}[\\s\\S]*?\\n\\\`\\\`\\\`\\n([\\s\\S]*?)\\n\\\`\\\`\\\``, 'm'));
  return match ? match[1].trim() : null;
}

function getPromptFilePath() {
  const argIndex = process.argv.indexOf('--prompt-file');
  if (argIndex !== -1) return process.argv[argIndex + 1];
  return 'docs/vapi-assistant-prompt.md';
}

function getAssistantId() {
  const argIndex = process.argv.indexOf('--assistant-id');
  if (argIndex !== -1) return process.argv[argIndex + 1];
  return getEnv('VAPI_ASSISTANT_ID');
}

async function main() {
  const assistantId = getAssistantId();
  if (!assistantId) {
    usage();
    throw new Error('Missing assistant id. Provide --assistant-id or set VAPI_ASSISTANT_ID.');
  }

  requireEnv('VAPI_API_KEY');

  const promptFile = getPromptFilePath();
  const contents = readFileRelative(promptFile);

  const firstMessage = extractCodeBlock(contents, '## firstMessage');
  const systemMessage = extractCodeBlock(contents, '## System message');

  if (!firstMessage || !systemMessage) {
    throw new Error('Could not find firstMessage or System message code blocks in the prompt file.');
  }

  const assistant = await vapiRequest(`/assistant/${assistantId}`, { method: 'GET' });
  const model = assistant?.model ?? {};

  const updated = {
    firstMessage,
    model: {
      ...model,
      messages: [{ role: 'system', content: systemMessage }],
    },
  };

  const result = await vapiRequest(`/assistant/${assistantId}`, {
    method: 'PATCH',
    body: JSON.stringify(updated),
  });

  console.log('Updated assistant:', result?.id ?? assistantId);
}

main().catch((err) => {
  console.error(err.message);
  process.exit(1);
});
