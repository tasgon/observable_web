import { env } from '$env/dynamic/private';
import { AwsClient } from 'aws4fetch';

export const profileIdPattern =
  /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/;

function requestObject(id: string, init?: RequestInit) {
  const { B2_REGION, B2_BUCKET, B2_KEY_ID, B2_APPLICATION_KEY } = env;
  if (!B2_REGION || !B2_BUCKET || !B2_KEY_ID || !B2_APPLICATION_KEY) {
    throw new Error('Backblaze B2 profile storage is not configured');
  }

  const client = new AwsClient({
    accessKeyId: B2_KEY_ID,
    secretAccessKey: B2_APPLICATION_KEY,
    service: 's3',
    region: B2_REGION,
    retries: 2
  });
  const url = `https://s3.${B2_REGION}.backblazeb2.com/${B2_BUCKET}/profiles/${id}.json.gz`;
  return client.fetch(url, { ...init, redirect: 'manual' });
}

export async function putProfile(id: string, data: ArrayBuffer) {
  // Store the gzip bytes as a file so the upstream fetch delivers them unchanged.
  const response = await requestObject(id, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/gzip' },
    body: data
  });
  await response.body?.cancel();
  if (!response.ok) {
    throw new Error(`Backblaze B2 profile upload failed (HTTP ${response.status})`);
  }
}

export async function getProfile(id: string) {
  const response = await requestObject(id);
  if (response.ok && response.body) return response.body;

  if (response.status === 404) {
    const details = await response.text();
    if (!details.includes('<Code>NoSuchBucket</Code>')) return null;
  } else {
    await response.body?.cancel();
  }
  throw new Error(`Backblaze B2 profile download failed (HTTP ${response.status})`);
}
