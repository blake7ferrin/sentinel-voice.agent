import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export function requireEnv(name) {
  const value = process.env[name];
  if (!value) {
    throw new Error(`Missing required env var: ${name}`);
  }
  return value;
}

export function getEnv(name, fallback = '') {
  return process.env[name] ?? fallback;
}

export function getRepoRoot() {
  const __filename = fileURLToPath(import.meta.url);
  const __dirname = path.dirname(__filename);
  return path.resolve(__dirname, '..');
}

export function readFileRelative(relPath) {
  const root = getRepoRoot();
  const full = path.join(root, relPath);
  return fs.readFileSync(full, 'utf8');
}

export function getVapiBaseUrl() {
  return (process.env.VAPI_API_BASE_URL || 'https://api.vapi.ai').replace(/\/+$/, '');
}

export async function vapiRequest(pathname, options = {}) {
  const apiKey = requireEnv('VAPI_API_KEY');
  const url = `${getVapiBaseUrl()}${pathname}`;
  const headers = {
    Authorization: `Bearer ${apiKey}`,
    'Content-Type': 'application/json',
    ...(options.headers || {}),
  };
  const res = await fetch(url, { ...options, headers });
  const contentType = res.headers.get('content-type') || '';
  const text = await res.text();
  const body = contentType.includes('application/json') && text ? JSON.parse(text) : text;
  if (!res.ok) {
    const message = typeof body === 'string' ? body : JSON.stringify(body);
    throw new Error(`Vapi API error ${res.status} ${res.statusText}: ${message}`);
  }
  return body;
}
