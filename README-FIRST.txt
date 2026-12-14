TERRE BOTANIQUE — CLOUDFLARE WORKER
==================================

WHAT IS IN THIS REPOSITORY
--------------------------
This repository is the complete dashboard-deployed Worker project.
- src/index.js: Cloudflare Worker API (catalogue, Atelier, orders, Stripe,
  Resend email, and media uploads).
- public/: trilingual storefront, Atelier interface, legal pages, setup page,
  product preview data, adapter, and site JavaScript.
- public/assets/: the 15 existing product photos and the logo.
- wrangler.jsonc: Worker, D1 and R2 bindings.
- package.json: Cloudflare-side install/deploy commands.

No local software installation is needed. Do not upload a ZIP inside GitHub.
Do not use the old Supabase instructions or the old repository for this project.

BEFORE DEPLOYING — CLOUDFLARE DASHBOARD
---------------------------------------
1. Open https://dash.cloudflare.com/ and select the account that owns the
   existing D1 database.
2. Open R2 Object Storage and create a bucket named exactly:
      terre-botanique-media
   The Worker uses this bucket for new product photos and homepage images/videos.
   Do not enable public bucket access; the Worker serves media through its own
   /media/ route.
3. Open D1 > your existing Terre Botanique database > Settings. Compare its
   Database ID with the "database_id" in wrangler.jsonc. They must match.
   If they do not match, update only that ID in GitHub before deploying.
   Keep the D1 binding name as DB. Do not create a second database and do not
   rerun the previous schema or compatibility SQL. The existing table names
   and columns were already checked against this Worker.

DEPLOY FROM GITHUB — NO PC INSTALLS
-----------------------------------
1. Open https://github.com/luisito-yessss/terrebotanique
   Confirm that package.json, wrangler.jsonc, src/ and public/ are at the
   repository root (not inside another folder).
2. In Cloudflare, open Workers & Pages > Create application > Workers >
   Connect to Git. Connect GitHub and select luisito-yessss/terrebotanique.
3. Select branch main and set the root directory to / (the repository root).
   The Worker name must be exactly terre-botanique, matching wrangler.jsonc.
4. Build command: npm install && npm run check
   Deploy command: npx wrangler deploy
5. Save and deploy. Cloudflare runs the install, syntax checks and deployment
   on its own build servers; nothing is installed on your computer.
6. In the Worker overview, copy its workers.dev URL. Open:
      https://YOUR-WORKER-URL/api/health
   It should return JSON with "ok": true and "database": "connected".
7. Also check:
      https://YOUR-WORKER-URL/
   The shop should load. The first public catalogue can be empty because all
   seeded products start as unpublished drafts.

WORKER SECRETS — ADULT BUSINESS OWNER ONLY
------------------------------------------
In Workers & Pages > terre-botanique > Settings > Variables and Secrets,
add the following as encrypted Secret values. Do not place secrets in GitHub,
the website, or a chat message.
- ADMIN_SETUP_KEY
- ADMIN_PASSWORD_PEPPER

The adult business owner should create two different random secret values
(32+ random bytes each) using a trusted password manager.

FIRST ATELIER ACCOUNT — ADULT BUSINESS OWNER ONLY
-------------------------------------------------
1. Open https://YOUR-WORKER-URL/setup-admin.html
2. The adult owner enters the one-time setup key, Atelier username, owner's
   email, and a unique password of at least 16 characters.
3. When the page confirms the account was created, return to Cloudflare
   Settings > Variables and Secrets and DELETE ADMIN_SETUP_KEY immediately.
   Keep ADMIN_PASSWORD_PEPPER. Do not rotate or remove it unless performing
   a deliberate password migration.
4. Open the storefront. Use Alt + Shift + A to open Atelier and sign in.

STRIPE AND EMAIL — ADULT BUSINESS OWNER ONLY
--------------------------------------------
The owner must first review product names, prices, stock, shipping countries,
taxes, returns, privacy information and business details. Start with Stripe
TEST mode only. Add these as encrypted Worker Secrets:
- STRIPE_SECRET_KEY (Stripe test secret key)
- STRIPE_SHIPPING_RATE_ID (a Stripe test shipping-rate ID)
- STRIPE_WEBHOOK_SECRET (from the test webhook endpoint)
- OWNER_EMAIL (the business owner's order-notification address)
- RESEND_API_KEY
- EMAIL_FROM (a sender address on a domain verified in Resend)

The Worker webhook endpoint is:
  https://YOUR-WORKER-URL/api/stripe/webhook

In Stripe TEST mode create a webhook for that exact URL and subscribe to:
- checkout.session.completed
- checkout.session.expired

Verify the sender domain in Resend before expecting emails. The adult owner
must manage Stripe, Resend, bank/business information and the decision to go
live. Never use live Stripe keys for initial testing.

TEST THE COMPLETE FLOW
----------------------
1. /api/health reports database connected.
2. In Atelier, edit draft products. Confirm product name, description, photo,
   euro price, stock and availability. Changes are saved for all visitors.
3. Publish only products the owner has approved. Confirm they appear on the shop.
4. Add a product to the basket and test Stripe checkout in TEST mode.
5. Confirm the Stripe webhook marks the order paid, updates stock, and creates
   order emails for both the customer and OWNER_EMAIL.
6. Check the order appears in Atelier and test fulfilment-status changes.
7. Test a newsletter signup.
8. Only after the adult owner has reviewed everything should live payments
   be considered.

IMAGES AND VIDEOS
-----------------
The existing 15 product photos and logo are already in public/assets and will
be deployed as part of the site. The Atelier editor also supports uploading
new product photos and homepage images/videos into the R2 bucket configured
above. Upload limits: images 8 MB (JPG, PNG, WebP or AVIF); videos 50 MB
(MP4 or WebM).

IMPORTANT
---------
- This new Worker uses Cloudflare D1 and R2, not Supabase.
- The previous Netlify website and the old Terre-Botanique repository are not
  changed by this deployment.
- Keep the existing D1 database; no extra SQL migration is required based on
  the columns already verified.
- Review all legal pages with the adult business owner before taking real orders.
