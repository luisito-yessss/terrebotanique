TERRE BOTANIQUE — CLOUDFLARE WORKER STARTER (DASHBOARD-ONLY)
==========================================================

NO LOCAL SOFTWARE INSTALLATION IS REQUIRED.
Cloudflare Workers Builds installs dependencies and deploys this project on
Cloudflare's build servers. Use the GitHub and Cloudflare websites only.

DATABASE STATUS
---------------
The operator has inspected the existing D1 tables. The backend expects these
column names: products, site_settings.setting_key, admin_sessions.id and
admin_sessions.admin_user_id, admin_users.password_salt and
admin_users.password_iterations, orders.amount_subtotal, orders.amount_total,
orders.stripe_session_id, orders.stripe_payment_intent_id, and
order_items.created_at. The user's D1 results confirm these columns. The
reported duplicate-column error for stripe_payment_intent_id means that column
already exists. Do not run any further compatibility SQL or recreate tables.

GITHUB + CLOUDFLARE DASHBOARD DEPLOYMENT
---------------------------------------
1. Extract this ZIP using Windows File Explorer (right-click > Extract All).
2. In your GitHub repository, upload the entire folder named
   terre-botanique-cloudflare-starter. Keep its folder name. Do not upload only
   the ZIP file. The folder must contain package.json, wrangler.jsonc, src/ and
   public/.
3. Sign in to https://dash.cloudflare.com/ and open Workers & Pages.
4. Choose Create application > Workers > Connect to Git (wording may vary).
5. Connect GitHub and select the Terre-Botanique repository.
6. Configure the Worker:
   - Worker name: terre-botanique
   - Production branch: the branch you uploaded to (usually main)
   - Root directory: terre-botanique-cloudflare-starter
   - Build command: npm install
   - Deploy command: npx wrangler deploy
7. Select Save and Deploy. Workers Builds runs the commands in Cloudflare's
   build environment. No Node.js, terminal, PowerShell, Wrangler or Git
   installation is needed on your PC.
8. Confirm the database ID inside wrangler.jsonc matches the D1 database ID in
   Cloudflare > D1 > terre-botanique-db > Settings. The binding name must be DB.
9. When deployed, open the Worker URL followed by /api/health. Expected response
   indicates database connected.

FIRST ATELIER OWNER ACCOUNT — ADULT BUSINESS OWNER ONLY
-------------------------------------------------------
1. In Workers & Pages > terre-botanique > Settings > Variables and Secrets,
   add these as Secret values (not plaintext variables):
   - ADMIN_SETUP_KEY
   - ADMIN_PASSWORD_PEPPER
2. The adult owner should generate two different random values (at least 32
   random bytes each) using a trusted password manager and keep them private.
   Never paste either secret into GitHub or a public message.
3. Open https://YOUR-WORKER-URL.workers.dev/setup-admin.html in a browser.
4. The adult owner enters the setup key, desired username, owner email, and a
   unique password. Select Create the Atelier account.
5. Immediately remove ADMIN_SETUP_KEY from Cloudflare Settings > Variables and
   Secrets. Keep ADMIN_PASSWORD_PEPPER unchanged.
6. Open the public shop and use Alt + Shift + A to open Atelier, then sign in.

PAYMENTS AND EMAIL — ADULT BUSINESS OWNER ONLY
----------------------------------------------
Do not configure real payments until the owner has reviewed products, shipping,
taxes, returns and legal pages. Begin with Stripe test mode. Add these as Worker
Secrets (not GitHub files or plaintext variables):
- STRIPE_SECRET_KEY
- STRIPE_SHIPPING_RATE_ID
- STRIPE_WEBHOOK_SECRET
- OWNER_EMAIL
- RESEND_API_KEY
- EMAIL_FROM

Stripe webhook endpoint:
https://YOUR-WORKER-URL.workers.dev/api/stripe/webhook
Subscribe the Stripe TEST webhook to:
- checkout.session.completed
- checkout.session.expired
Email delivery also requires a sender domain verified with Resend. The adult owner
must manage Stripe, its bank/business details, Resend, and legal launch approvals.

TESTING
-------
- /api/health should report database connected.
- /api/products returns only published products (an empty list is normal initially).
- Open Atelier with Alt + Shift + A and sign in using the owner-created account.
- Edit a draft product, set accurate product details and save.
- Publish only products the owner has approved. Refresh and verify changes persist.
- Test checkout and webhook with Stripe TEST credentials before any live-mode use.

LIMITATIONS
-----------
- Existing images in public/assets are deployed with the Worker.
- Direct new image/video uploads from Atelier are not provided in this starter.
  Adding new media requires adding files to public/assets in GitHub and redeploying.
- Cloudflare and Resend quotas can change.
