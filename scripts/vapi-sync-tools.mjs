import { buildToolSpecs } from './vapi-tools.mjs';
import { getEnv, requireEnv, vapiRequest } from './vapi-lib.mjs';

function usage() {
  console.log('Usage: node scripts/vapi-sync-tools.mjs [--assistant-id <id>] [--replace-tool-ids]');
}

function getAssistantId() {
  const argIndex = process.argv.indexOf('--assistant-id');
  if (argIndex !== -1) return process.argv[argIndex + 1];
  return getEnv('VAPI_ASSISTANT_ID');
}

function hasFlag(flag) {
  return process.argv.includes(flag);
}

async function listTools() {
  const data = await vapiRequest('/tool', { method: 'GET' });
  if (Array.isArray(data)) return data;
  return data?.tools ?? data?.data ?? [];
}

async function main() {
  requireEnv('VAPI_API_KEY');
  const serverUrl = getEnv('VAPI_TOOL_SERVER_URL', getEnv('VAPI_SERVER_URL'));
  const toolSpecs = buildToolSpecs({ serverUrl });

  const existing = await listTools();
  const createdOrUpdated = [];

  for (const spec of toolSpecs) {
    const name = spec.function?.name;
    const match = existing.find((tool) => tool?.function?.name === name && tool?.type === 'function');
    if (match?.id) {
      const updated = await vapiRequest(`/tool/${match.id}`, {
        method: 'PATCH',
        body: JSON.stringify(spec),
      });
      createdOrUpdated.push(updated);
      console.log(`Updated tool: ${name} (${match.id})`);
    } else {
      const created = await vapiRequest('/tool', {
        method: 'POST',
        body: JSON.stringify(spec),
      });
      createdOrUpdated.push(created);
      console.log(`Created tool: ${name} (${created?.id ?? 'unknown id'})`);
    }
  }

  const assistantId = getAssistantId();
  if (assistantId) {
    const replace = hasFlag('--replace-tool-ids');
    const assistant = await vapiRequest(`/assistant/${assistantId}`, { method: 'GET' });
    const model = assistant?.model ?? {};
    const existingIds = Array.isArray(model.toolIds) ? model.toolIds : [];
    const newIds = createdOrUpdated.map((t) => t?.id).filter(Boolean);
    const toolIds = replace ? newIds : Array.from(new Set([...existingIds, ...newIds]));

    await vapiRequest(`/assistant/${assistantId}`, {
      method: 'PATCH',
      body: JSON.stringify({ model: { ...model, toolIds } }),
    });
    console.log(`Assistant updated with ${toolIds.length} tool ids.`);
  } else {
    console.log('No assistant id provided. Tools created/updated only.');
  }
}

main().catch((err) => {
  usage();
  console.error(err.message);
  process.exit(1);
});
