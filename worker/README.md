# Donation requests

The default build opens a prefilled draft in the donor’s mail app. The donor sends it and the camp replies manually. The PDF stays outside the repository. Neither mode records payments or changes the fundraising total.

## Cloudflare setup

1. Verify sundowners.org as an Email Sending domain and sundownersbrc@gmail.com as the destination. The Worker uses donations@sundowners.org as sender. Keep the destination in wrangler.jsonc and worker/index.js in sync.
2. Create a managed Turnstile widget for the intended hostname. Set VITE_TURNSTILE_SITE_KEY in the Cloudflare build environment only. Configure TURNSTILE_SECRET as an encrypted Worker secret. Never expose the secret to Vite.
3. Run these checks before publishing with Workers Static Assets.

```sh
bun run build && cp worker/_headers build/_headers
node --test worker/index.test.js
wrangler deploy --dry-run
```

The build uses Netlify’s existing prerender output in build/. Cloudflare serves those files and routes missing assets to worker/index.js. Keep the Netlify build free of the site key unless the same endpoint is available there. Use the first command above as the Cloudflare build command to include the headers from worker/_headers.

After deploying to a test hostname, verify that the camp receives a request and that /sundowners-wire.pdf returns 404. The camp should review the request before replying with bank details. Turnstile checks browser challenges, not ownership of the email address.
