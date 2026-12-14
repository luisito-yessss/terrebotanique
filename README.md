# Terre Botanique — Cloudflare Worker

This is the complete Cloudflare Worker project for Terre Botanique.

**Start here: [README-FIRST.txt](README-FIRST.txt)**

The project lives at the repository root. Cloudflare Workers Builds installs
and deploys it from GitHub, so no local software installation is required.

Main files:
- `src/index.js` — backend API and secure Atelier.
- `public/` — trilingual storefront, Atelier UI, product images, legal pages,
  setup page and Cloudflare adapter.
- `wrangler.jsonc` — existing D1 binding and R2 media bucket binding.
- `package.json` — deployment scripts.

Use the existing D1 database. Create the R2 bucket `terre-botanique-media`
before deployment. Stripe and email secrets must be set by the adult business
owner in Cloudflare. Begin with Stripe test mode.
