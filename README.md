# observable_web

This is the web service that hosts and lets people explore Observable profiles. It's built using SvelteKit, Cloudflare Pages, and S3-compatible object storage.

## Profile storage

Set these variables in Cloudflare Pages or in `.env` for local development.

| Variable               | Value                                       |
| ---------------------- | ------------------------------------------- |
| `S3_ENDPOINT`          | Full S3 service URL without the bucket name |
| `S3_REGION`            | Signing region                              |
| `S3_BUCKET`            | Bucket name                                 |
| `S3_ACCESS_KEY_ID`     | Access key ID                               |
| `S3_SECRET_ACCESS_KEY` | Secret access key                           |
