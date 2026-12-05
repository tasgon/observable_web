import { saveProfile } from '$lib/server/profile-storage';
import { text } from '@sveltejs/kit';

export async function POST({ request, url, platform }) {
  const id = await saveProfile(await request.arrayBuffer(), platform?.env);
  return text(`${url.origin}/p/${id}`);
}
