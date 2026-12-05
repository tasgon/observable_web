import { getProfile, profileIdPattern } from '$lib/server/profile-storage';
import { error, json } from '@sveltejs/kit';

export async function GET({ params }) {
  const { id } = params;
  if (profileIdPattern.test(id)) {
    const profile = await getProfile(id);
    if (!profile) error(404, 'Profile not found');
    return new Response(profile, {
      headers: {
        'Content-Type': 'application/json',
        'Content-Encoding': 'gzip'
      },
      encodeBody: 'manual'
    });
  }

  if (!/^[a-zA-Z0-9_-]+$/.test(id)) error(404, 'Profile not found');
  const legacy = await fetch(`https://observable-old.tas.sh/v1/get/${id}`);
  if (legacy.status === 404) error(404, 'Profile not found');
  if (!legacy.ok) error(502, 'Legacy profile service unavailable');
  return json(await legacy.json());
}
