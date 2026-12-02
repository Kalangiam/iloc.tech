# Deploying iloc.tech to Vercel through GitHub

The git repository root is this `web` folder, so Vercel needs no "Root Directory" setting.

## 1. Push to GitHub (once)
Create an empty **private** repository on github.com (no README), then in this folder:

    git remote add origin https://github.com/<you>/<repo>.git
    git branch -M main
    git push -u origin main

`.env*` and `uploads/` are git-ignored; nothing secret is committed.

## 2. Database: MongoDB Atlas
1. Create a free cluster, a database user with a strong password, and copy the connection string.
2. Network Access: Vercel has no fixed IPs, so allow `0.0.0.0/0` (the strong user password is then your protection), or use the Vercel Marketplace Atlas integration.
3. Use a database name such as `iloc_prod` in the URI.

## 3. Import the repo in Vercel
Vercel → Add New Project → pick the GitHub repo → Framework "Next.js" (auto) → set the environment variables below → Deploy.

Storage: in the Vercel project, Storage → create a **Blob** store (Private recommended) and connect it. This adds `BLOB_READ_WRITE_TOKEN`.

### Environment variables (Production)
| Name | Value |
|---|---|
| `MONGODB_URI` | Atlas connection string |
| `NEXT_PUBLIC_SITE_URL` | your final URL, e.g. `https://iloc.tech` (set before building; used for SEO, sitemap, payment return URLs) |
| `IP_HASH_SALT` | long random string (new, not the dev one) |
| `STORAGE_DRIVER` | `blob` |
| `BLOB_ACCESS` | `private` (or `public` to match the store) |
| `SMTP_HOST` `SMTP_PORT` `SMTP_SECURE` `SMTP_USER` `SMTP_PASS` `MAIL_FROM` | your mail provider (needed for verification and password-reset emails) |
| `STRIPE_SECRET_KEY` `STRIPE_WEBHOOK_SECRET` | when enabling Stripe |
| `RAZORPAY_KEY_ID` `RAZORPAY_KEY_SECRET` `RAZORPAY_WEBHOOK_SECRET` | when enabling Razorpay |

Do NOT set `ADMIN_*` on Vercel.

## 4. Create the owner account and starter data (from your PC)
Temporarily point your local `.env.local` at Atlas (`MONGODB_URI=<atlas uri>`, plus `ADMIN_EMAIL`, `ADMIN_NAME`, `ADMIN_PASSWORD`), then:

    npm run create-admin -- --force
    npm run seed            # categories + the School ERP only; never add --sample in production

Switch `.env.local` back to the local database afterwards.

## 5. Payments (only when you have live/test keys)
- Stripe → Developers → Webhooks → endpoint `https://<your-domain>/api/webhooks/stripe`, events `checkout.session.completed` and `checkout.session.async_payment_succeeded`. Copy the signing secret to `STRIPE_WEBHOOK_SECRET`.
- Razorpay → Settings → Webhooks → `https://<your-domain>/api/webhooks/razorpay`, event `payment.captured`, set a secret, copy it to `RAZORPAY_WEBHOOK_SECRET`.
- Test with test-mode keys first; run one real small purchase end to end before announcing.

## 6. Domain
Vercel → Settings → Domains → add `iloc.tech`, set the DNS records it shows, then confirm `NEXT_PUBLIC_SITE_URL` matches and redeploy.

## 7. Before launch
- Fill real contact details, social links and founder bios in Admin → Site settings.
- Replace the draft legal pages (privacy, terms, refunds) with reviewed text.
- Provide GST/tax details for invoices.
- Uploads on Vercel are limited to about 4 MB per request: add images two or three at a time.
- See `../docs/SECURITY.md` for known limitations (CSP nonces, pending-order cleanup, MFA).
