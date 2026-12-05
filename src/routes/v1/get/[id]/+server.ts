import { getProfile, profileIdPattern } from '$lib/server/profile-storage';
import { error, json } from '@sveltejs/kit';

const uuidPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/;

export async function GET({ params }) {
  const { id } = params;
  const isUuid = uuidPattern.test(id);
  if (isUuid || profileIdPattern.test(id)) {
    const profile = await getProfile(id);
    if (profile) {
      return new Response(profile, {
        headers: {
          'Content-Type': 'application/json',
          'Content-Encoding': 'gzip'
        },
        encodeBody: 'manual'
      });
    }
    if (isUuid) error(404, 'Profile not found');
  }

  if (!/^[a-zA-Z0-9_-]+$/.test(id)) error(404, 'Profile not found');
  const legacy = await fetch(`https://observable-old.tas.sh/v1/get/${id}`);
  if (legacy.status === 404) error(404, 'Profile not found');
  if (!legacy.ok) error(502, 'Legacy profile service unavailable');
  return json(await legacy.json());
}
