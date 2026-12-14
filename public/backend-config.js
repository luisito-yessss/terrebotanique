// Public compatibility settings for the existing storefront JavaScript.
// This is NOT a Supabase project or secret key. The compatibility adapter below
// routes the old client calls to this repository's Cloudflare Worker.
window.TB_CONFIG = {
  supabaseUrl: "https://cloudflare-adapter.supabase.co",
  supabaseAnonKey: "cloudflare-worker-adapter-public-placeholder-key"
};
