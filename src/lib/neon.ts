/// <reference types="vite/client" />
import { createClient } from '@neon/neon-js';

const rawAuthUrl = (import.meta.env.VITE_NEON_AUTH_URL as string | undefined)?.trim() || '';
const rawDataApiUrl = (import.meta.env.VITE_NEON_DATA_API_URL as string | undefined)?.trim() || '';

function isConfiguredUrl(val: string): boolean {
  if (!val) return false;
  if (val.startsWith('YOUR_') || val.startsWith('MY_')) return false;
  try {
    const parsed = new URL(val);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export const isNeonConfigured: boolean =
  isConfiguredUrl(rawAuthUrl) && isConfiguredUrl(rawDataApiUrl);

function initNeonClient() {
  if (!isNeonConfigured) return null;
  try {
    return createClient({
      auth: { url: rawAuthUrl },
      dataApi: { url: rawDataApiUrl },
    });
  } catch (err) {
    console.warn('[Neon] Failed to initialize Neon client, falling back to Guest Mode:', err);
    return null;
  }
}

export const neonClient = initNeonClient();
