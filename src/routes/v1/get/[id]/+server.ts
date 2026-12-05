import { getProfile } from '$lib/server/profile-storage';
import { error } from '@sveltejs/kit';

export async function GET({ params, platform }) {
  const { id } = params;
  if (!/^[A-Za-z0-9]{10}$/.test(id)) error(404, 'Profile not found');
  const profile = await getProfile(id, platform?.env);
  if (!profile) error(404, 'Profile not found');

  return new Response(profile, {
    headers: {
      'Content-Type': 'application/json',
      'Content-Encoding': 'gzip'
    },
    encodeBody: 'manual'
  });
}
