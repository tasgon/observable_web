# observable_web

This is the web service that hosts and lets people explore Observable profiles. It's built using SvelteKit, Cloudflare Pages, and Backblaze B2.

## Profile storage

Create a private Backblaze B2 bucket and a bucket-scoped application key with **Read and Write** access. Set these values in the Cloudflare Pages project's **Variables and Secrets** settings. For local development, use `.env` with `npm run dev` or `.dev.vars` with `npm run preview`.

| Variable             | Value                                                                  |
| -------------------- | ---------------------------------------------------------------------- |
| `B2_REGION`          | Region from the bucket's S3-compatible endpoint, such as `us-west-004` |
| `B2_BUCKET`          | Bucket name                                                            |
| `B2_KEY_ID`          | Application key ID                                                     |
| `B2_APPLICATION_KEY` | Application key (store as a secret)                                    |

New uploads receive a random 10-character ID using uppercase letters, lowercase letters, and digits. They are stored as `profiles/<id>.json.gz` and served through `/v1/get/<id>`.
