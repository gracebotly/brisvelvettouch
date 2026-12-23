# Bri’s Velvet Touch launch checklist

## Review the branch

- Run `npm ci` with Node 24, then `npm run dev`. The default contact flow only needs phone and SMS support. No database, credentials or public email are needed.
- Run `npm run lint`, `npm run typecheck`, `npm test`, and `npm run build`. Install the Playwright Chromium browser with `npx playwright install chromium` or set `CHROMIUM_PATH` to the installed executable. Run `npm run test:e2e` against a local production build with email disabled and no Vercel preview environment variables. The tests launch their own server on port 3140.
- Review at 320, 375 × 667, 390, 768, 1280 and 1440 pixels. Also check real iOS Safari and Android Chrome, zoom, focus, the keyboard, reduced motion, phone dialer and messaging app. Verify 240-204-4820 before placing any calls. Choosing a service or tapping a contact link never confirms an appointment.

## Replace temporary artwork when ready

- Edit `lib/site.ts` for the phone number, logo path and hero. The temporary V and generated candlelit still life are illustrative. Replace the logo with a transparent square graphic. Update `app/favicon.ico`, `app/apple-icon.png` and `public/social/bris-velvet-touch.png` (1200 × 630) when the brand is finalized.
- Store approved photos or videos in `public/media` only after removing GPS and other private metadata. Set `hero` to one of the following options, using real file paths and accurate alt text. Review the crop and controls in both orientations. For video with speech, add captions before release.

```ts
{ kind: "image", src: "/media/portrait.webp", alt: "Portrait of Bri" }
{ kind: "monogram" }
{ kind: "video", src: "/media/studio.mp4", poster: "/media/studio.webp", label: "Studio tour" }
```

## Business information before publication

- Confirm the approved practitioner name, professional status, business address and phone. Check [Maryland advertising requirements](https://regs.maryland.gov/us/md/exec/comar/10.65.04.03) and [name requirements](https://mgaleg.maryland.gov/mgawebsite/Laws/StatuteText?article=gho&enactments=false&section=6-401) with the relevant licensing authority and confirm any applicable DC rules. These checks are pending. Only approved public details belong in `site.practitioner`, `site.status` and `site.businessAddress`. Empty fields are omitted. Never supply a home address.
- Check rendered text, metadata, structured data and assets for any private information. Recheck that the only visible occurrence of the third search phrase is in the contact note.

## Optional email inquiries

- Leave the variables in `.env.example` blank until ready. Configure server-only variables in Vercel and redeploy to activate the form. For local development use a private `.env.local`. Never use public variable prefixes.
- Use a verified sender in `INQUIRY_FROM`, a test inbox in `INQUIRY_TO`, and configure `SMTP_HOST`, `SMTP_PORT` (587 STARTTLS or 465 TLS), `SMTP_USER` and `SMTP_PASSWORD`. Use a separate test environment before enabling delivery in production.
- Supply `UPSTASH_REDIS_REST_URL`, `UPSTASH_REDIS_REST_TOKEN` and a private random `INQUIRY_SECRET` for shared rate limiting. The Redis keys expire and contain keyed digests. The limits are five attempts per ten minutes per Vercel client IP and one accepted email per service and email address per two minutes. Local requests share one bucket.
- Check service changes after typing, validation, repeated taps, retries, offline behavior and native submission with JavaScript disabled. Confirm the selected service and Reply-To in the test inbox. Verify that logs and monitoring never capture form bodies.

## Vercel and search

- Review the feature deployment before merging. Vercel previews must have noindex. Check that Vercel system environment variables are exposed during builds. Keep previews protected if the design or content is private.
- Add the apex and www domains to the Vercel project. Use the apex as the production domain. Verify Vercel HTTPS enforcement and permanent www redirects with a test path and query string. Verify real 404s and a 200 response at the canonical homepage.
- Check the live HTML for a single H1, the exact title and description, canonical URL, both cities and both service names. Confirm production has no noindex tag or header. Check /robots.txt, /sitemap.xml, social cards and the [Schema Markup Validator](https://validator.schema.org/).
- Run mobile Lighthouse on the production build. Aim for at least 90 Performance and 95 Accessibility, Best Practices and SEO. When field data becomes available, check mobile and desktop separately at the 75th percentile for LCP ≤ 2.5 s, INP ≤ 200 ms and CLS ≤ 0.1.
- After publication, use Search Console to inspect the live URL, submit the sitemap, and check the indexed canonical. Track impressions, clicks, CTR and average position by device for the six queries in the private SEO plan.
