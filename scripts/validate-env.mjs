import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

function usage() {
  console.log('Usage: node scripts/validate-env.mjs [--env-file .env]');
}

function getEnvFile() {
  const argIndex = process.argv.indexOf('--env-file');
  if (argIndex !== -1) return process.argv[argIndex + 1];
  return '.env';
}

function parseEnv(contents) {
  const out = {};
  const lines = contents.split(/\r?\n/);
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const eq = trimmed.indexOf('=');
    if (eq === -1) continue;
    const key = trimmed.slice(0, eq).trim();
    let value = trimmed.slice(eq + 1).trim();
    if ((value.startsWith('"') && value.endsWith('"')) || (value.startsWith("'") && value.endsWith("'"))) {
      value = value.slice(1, -1);
    }
    out[key] = value;
  }
  return out;
}

function isE164(value) {
  return /^\+[1-9]\d{7,14}$/.test(value || '');
}

function main() {
  const envFile = getEnvFile();
  const root = path.dirname(fileURLToPath(import.meta.url));
  const fullPath = path.resolve(root, '..', envFile);

  if (!fs.existsSync(fullPath)) {
    usage();
    throw new Error(`Env file not found: ${fullPath}`);
  }

  const env = parseEnv(fs.readFileSync(fullPath, 'utf8'));
  const errors = [];
  const warnings = [];

  if (!env.VAPI_API_KEY) warnings.push('VAPI_API_KEY is missing (required for Vapi API scripts).');
  if (!env.VAPI_SERVER_URL) warnings.push('VAPI_SERVER_URL is missing (needed for tools and smoke tests).');

  const provider = (env.CRM_PROVIDER || 'generic').toLowerCase();
  if (provider === 'housecall_pro') {
    if (!env.CRM_API_KEY && !env.HOUSECALL_PRO_API_KEY) {
      errors.push('CRM_API_KEY or HOUSECALL_PRO_API_KEY is required for housecall_pro.');
    }
  } else if (provider === 'generic') {
    if (!env.CRM_BASE_URL) errors.push('CRM_BASE_URL is required for generic CRM provider.');
    if (!env.CRM_API_KEY) errors.push('CRM_API_KEY is required for generic CRM provider.');
  }

  const transferVars = ['TRANSFER_EMERGENCY', 'TRANSFER_OFFICE', 'TRANSFER_SCHEDULING'];
  for (const key of transferVars) {
    if (!env[key]) {
      warnings.push(`${key} is missing (transferCall destinations).`);
    } else if (!isE164(env[key])) {
      warnings.push(`${key} is not E.164 format (example: +15551234567).`);
    }
  }

  if (errors.length) {
    console.error('Env validation errors:');
    for (const err of errors) console.error(`- ${err}`);
  }
  if (warnings.length) {
    console.warn('Env validation warnings:');
    for (const warn of warnings) console.warn(`- ${warn}`);
  }

  if (!errors.length) {
    console.log('Env validation passed (no blocking errors).');
  }

  process.exit(errors.length ? 1 : 0);
}

try {
  main();
} catch (err) {
  console.error(err.message);
  process.exit(1);
}
