# Resolty

Resolty is a multilingual product landing page for a pay-per-use AI workspace for businesses. Astro prerenders the English, Spanish, and Catalan pages. The Vercel adapter runs the waitlist and analytics endpoints on the server.

## Local development

Use Node.js 24 and npm. From this directory:

```sh
npm ci
npm run dev
npm run check
npm run build
```

Open the localhost URL printed by Astro. The site renders without Supabase. In that configuration valid requests return a localized service-unavailable message. The interactive product demonstrations use illustrative data. The main access actions link to the public Resolty App registration and login routes.

## Pricing calculator

The estimate compares the team's current subscriptions with one monthly purchase of the estimated usage credits, before tax. Annual totals assume the same monthly usage for 12 months. The illustrative calculator assumes a 15% fee deducted from the amount paid. The checked-out App billing code adds a fee to the selected credit amount, so use the checkout quote for actual charges and confirm the production fee configuration before changing the estimate. The calculator finds the smallest top-up that covers the estimated credits after cent rounding. Set `RECHARGE_FEE_BPS` at build time if the approved rate changes.

The calculator starts with five employees, €8 estimated usage per employee, and €22.98 per employee for subscriptions. The subscription default converts the $25 monthly ChatGPT Business Standard price at the December 9, 2026 ECB rate of 1.088 USD per EUR. [OpenAI pricing](https://openai.com/business/pricing/) · [ECB exchange rates](https://www.ecb.europa.eu/stats/policy_and_exchange_rates/euro_reference_exchange_rates/html/eurofxref-graph-usd.en.html)

## Connect Supabase

1. Create a Supabase project and apply [supabase/schema.sql](supabase/schema.sql) in its SQL editor. This creates the private waitlist tables, rate buckets, analytics counters, and two service-role-only RPCs.
2. Copy [.env.example](.env.example) to `.env`. Set the variables below and restart Astro.
3. Submit a test request from the landing page. Confirm that a row appears in `public.early_access_requests`, including `consent_version` and `consented_at`. Submit the same email with different casing and confirm the duplicate message. Delete the test row in Supabase before collecting real requests.

| Variable | Value |
| --- | --- |
| `SITE_URL` | Public HTTPS origin. Required for production canonicals, alternate links, and sitemap URLs. |
| `SUPABASE_URL` | Supabase project URL, such as `https://your-project.supabase.co`. |
| `SUPABASE_SECRET_KEY` | Server-only Supabase secret key starting with `sb_secret_`. Keep it in deployment secrets and out of browser code. |
| `WAITLIST_RATE_SECRET` | Server-only random secret of at least 32 characters. Generate it with `node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"`. |
| `ANALYTICS_ENABLED` | Optional. Set to `true` to save daily event counts by language. Defaults to off. Rebuild and deploy after changing this flag. |

For an existing Supabase project, rerun the schema before deploying the updated spending options. Existing requests keep their original range values.

The form checks consent and lengths, normalizes emails, and uses an atomic rate counter and unique email constraint. The rate identifier is an hourly HMAC of the client address. Expired rate buckets are pruned on subsequent valid submission attempts. A successful response requires an explicit success result from the database RPC.

Analytics use first-party requests and daily aggregate counts in `public.landing_event_counts`. Only the event and language are counted. No analytics cookies or form values are used. Requests with Do Not Track or Global Privacy Control signals are excluded. Counts are directional and can be affected by automated traffic. A successful submission is counted by the same database transaction that writes the waitlist entry.

## Enable confirmation emails

Verify the sending domain `resolty.com` in [Resend](https://resend.com/docs/dashboard/domains/introduction), then set `RESEND_API_KEY` in the local `.env` or in Vercel's Production environment and redeploy. Each successful signup sends two emails from `hello@resolty.com`: a localized confirmation to the applicant and a Spanish registration notice with the form details to `hello@resolty.com`. The API key is server-only. Signups continue to save if the key is absent or the provider returns an error. Delivery failures are logged without recipient data. Verify delivery with an address you control.

## Deploy on Vercel

1. Import the repository using the Astro framework preset and Node.js 24. Use `npm run build`. Let the adapter configure the static output and server functions.
2. Add the variables above in Vercel Project Settings. Use separate storage for preview testing if needed. Enable Vercel System Environment Variables so the API can identify the Vercel runtime and use its platform-provided client IP header.
3. Set `SITE_URL` to the production HTTPS origin and deploy. Verify `/`, `/es/`, `/ca/`, `/robots.txt`, and `/sitemap.xml`. Repeat the Supabase smoke test on the deployment.

See the [official Astro Vercel adapter guide](https://docs.astro.build/en/guides/integrations-guide/vercel/).

## Before public collection

Finalize the legal and privacy copy in English, Spanish, and Catalan. Supply the actual operator and controller details, contact address, data retention and deletion process, hosting and Supabase processing details, and any other disclosures required for your operation. The included legal pages are drafts. Update the form’s consent version in the SQL when the consent text materially changes. Review the optional analytics configuration for your deployment before enabling it.

## Source map

- `src/components/` holds the landing sections and accessible native form.
- `src/lib/{en,es,ca}.ts` contains localized copy.
- `src/styles/site.scss` defines the dark palette shared with the Resolty app. The landing uses its charcoal backgrounds, lavender actions, and rounded controls across all three languages.
- `src/styles/_preview.scss` styles the illustrative dashboard, including its workspace sidebar, which collapses on narrow screens. `_sections.scss` styles the marketing sections, waitlist, and legal pages.
- `src/pages/api/` contains the Astro endpoints.
- `supabase/schema.sql` contains the waitlist and analytics database setup.
