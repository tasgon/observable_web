import { env } from '$env/dynamic/private';
import { AwsClient } from 'aws4fetch';

const profileIdAlphabet = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz';
const randomByteLimit = 256 - (256 % profileIdAlphabet.length);

function randomProfileId() {
  const randomByte = new Uint8Array(1);
  let id = '';

  while (id.length < 10) {
    const [byte] = crypto.getRandomValues(randomByte);
    // Discard the remainder so each character is equally likely.
    if (byte < randomByteLimit) id += profileIdAlphabet[byte % profileIdAlphabet.length];
  }

  return id;
}

function requestObject(id: string, init?: RequestInit) {
  const { S3_ENDPOINT, S3_REGION, S3_BUCKET, S3_ACCESS_KEY_ID, S3_SECRET_ACCESS_KEY } = env;
  if (!S3_ENDPOINT || !S3_REGION || !S3_BUCKET || !S3_ACCESS_KEY_ID || !S3_SECRET_ACCESS_KEY) {
    const missing = Object.entries({
      S3_ENDPOINT,
      S3_REGION,
      S3_BUCKET,
      S3_ACCESS_KEY_ID,
      S3_SECRET_ACCESS_KEY
    })
      .filter(([, value]) => !value)
      .map(([name]) => name);
    throw new Error(`S3 profile storage is missing bindings: ${missing.join(', ')}`);
  }

  const client = new AwsClient({
    accessKeyId: S3_ACCESS_KEY_ID,
    secretAccessKey: S3_SECRET_ACCESS_KEY,
    service: 's3',
    region: S3_REGION,
    retries: 2
  });
  const url = `${S3_ENDPOINT.replace(/\/$/, '')}/${S3_BUCKET}/profiles/${id}.json.gz`;
  return client.fetch(url, { ...init, redirect: 'manual' });
}

export async function saveProfile(data: ArrayBuffer) {
  const id = randomProfileId();
  // Store the gzip bytes as a file so the upstream fetch delivers them unchanged.
  const response = await requestObject(id, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/gzip' },
    body: data
  });
  await response.body?.cancel();
  if (!response.ok) {
    throw new Error(`S3 profile upload failed (HTTP ${response.status})`);
  }
  return id;
}

export async function getProfile(id: string) {
  const response = await requestObject(id);
  if (response.ok && response.body) return response.body;

  await response.body?.cancel();
  if (response.status === 404) return null;
  throw new Error(`S3 profile download failed (HTTP ${response.status})`);
}
