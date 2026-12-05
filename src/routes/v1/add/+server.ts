import { putProfile } from '$lib/server/profile-storage';
import { text } from '@sveltejs/kit';

export async function POST({ request, url }) {
  const id = crypto.randomUUID();
  await putProfile(id, await request.arrayBuffer());
  return text(`${url.origin}/p/${id}`);
}
