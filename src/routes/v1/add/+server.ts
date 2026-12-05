import { saveProfile } from '$lib/server/profile-storage';
import { text } from '@sveltejs/kit';

export async function POST({ request, url }) {
  const id = await saveProfile(await request.arrayBuffer());
  return text(`${url.origin}/p/${id}`);
}
