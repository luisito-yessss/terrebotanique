/* Cloudflare adapter for the existing Terre Botanique storefront.
   Keeps the storefront's existing data/auth interface while sending all requests
   to this repository's Cloudflare Worker. No Supabase account is used. */
(function () {
  "use strict";
  async function api(path, method, body, formData) {
    const options = { method: method || "GET", credentials: "same-origin", headers: {} };
    if (formData) options.body = body;
    else if (body !== undefined) {
      options.headers["content-type"] = "application/json";
      options.body = JSON.stringify(body);
    }
    let response, result;
    try {
      response = await fetch(path, options);
      result = await response.json().catch(() => ({}));
    } catch (error) {
      return { data: null, error: { message: error.message || "Network error." } };
    }
    if (!response.ok) return { data: null, error: { message: result.error || "Request failed (" + response.status + ").", status: response.status } };
    return { data: result, error: null };
  }
  class Query {
    constructor(table) { this.table = table; this.filters = []; this.operation = "select"; this.value = null; this.orderBy = ""; this.ascending = true; this.max = 0; }
    select() { return this; }
    eq(key, value) { this.filters.push([key, value]); return this; }
    order(key, options) { this.orderBy = key; this.ascending = !options || options.ascending !== false; return this; }
    limit(value) { this.max = Number(value) || 0; return this; }
    insert(value) { this.operation = "insert"; this.value = value; return this; }
    update(value) { this.operation = "update"; this.value = value; return this; }
    delete() { this.operation = "delete"; return this; }
    upsert(value) { this.operation = "upsert"; this.value = value; return this; }
    single() { return this.run(true); }
    maybeSingle() { return this.run(true); }
    then(resolve, reject) { return this.run().then(resolve, reject); }
    async run(single) {
      const match = key => this.filters.find(x => x[0] === key)?.[1];
      let result;
      if (this.table === "products") {
        if (this.operation === "select") {
          const publicOnly = match("available") === true;
          result = await api(publicOnly ? "/api/products" : "/api/admin/products");
          if (result.error) return result;
          let data = result.data.products || [];
          for (const [key,value] of this.filters) data = data.filter(item => item[key] === value);
          if (this.orderBy) data = data.slice().sort((a,b) => {
            const av = a[this.orderBy], bv = b[this.orderBy];
            const cmp = av == null ? (bv == null ? 0 : -1) : bv == null ? 1 : av < bv ? -1 : av > bv ? 1 : 0;
            return this.ascending ? cmp : -cmp;
          });
          if (this.max) data = data.slice(0, this.max);
          return { data: single ? (data[0] || null) : data, error: null };
        }
        if (this.operation === "insert") {
          result = await api("/api/admin/products", "POST", this.value);
          return { data: result.data?.product || null, error: result.error };
        }
        const productId = match("id");
        if (!productId) return { data: null, error: { message: "A product ID is required." } };
        if (this.operation === "update") {
          result = await api("/api/admin/products/" + encodeURIComponent(productId), "PUT", this.value);
          return { data: result.data?.product || null, error: result.error };
        }
        if (this.operation === "delete") return api("/api/admin/products/" + encodeURIComponent(productId), "DELETE");
      }
      if (this.table === "site_settings") {
        if (this.operation === "select") {
          result = await api("/api/home");
          return { data: result.error ? null : { value: result.data.content }, error: result.error };
        }
        if (this.operation === "upsert") {
          result = await api("/api/admin/home", "PUT", this.value?.value || {});
          return { data: result.error ? null : this.value, error: result.error };
        }
      }
      if (this.table === "orders") {
        if (this.operation === "select") {
          result = await api("/api/admin/orders");
          let data = result.data?.orders || [];
          if (this.max) data = data.slice(0, this.max);
          return { data: result.error ? null : data, error: result.error };
        }
        if (this.operation === "update") {
          const orderId = match("id");
          if (!orderId) return { data: null, error: { message: "An order ID is required." } };
          return api("/api/admin/orders/" + encodeURIComponent(orderId), "PUT", this.value);
        }
      }
      return { data: null, error: { message: "Unsupported data operation: " + this.table + "." } };
    }
  }
  window.supabase = {
    createClient: function () {
      return {
        from: table => new Query(table),
        functions: {
          invoke: async function (name, options) {
            const body = (options && options.body) || {};
            if (name === "newsletter") return api("/api/newsletter", "POST", body);
            if (name === "create-checkout") return api("/api/checkout", "POST", body);
            if (name === "resend-order-email") return api("/api/admin/orders/" + encodeURIComponent(body.order_id || "") + "/resend", "POST", {});
            return { data: null, error: { message: "Unknown backend action." } };
          }
        },
        auth: {
          getSession: async function () {
            const r = await api("/api/admin/me");
            return r.error ? { data: { session: null }, error: null } : { data: { session: { user: r.data } }, error: null };
          },
          signInWithPassword: async function (credentials) {
            const r = await api("/api/auth/login", "POST", { username: credentials.email, password: credentials.password });
            return r.error ? r : { data: { user: r.data }, error: null };
          },
          signOut: async function () {
            const r = await api("/api/auth/logout", "POST", {});
            return { data: null, error: r.error };
          }
        },
        rpc: async function (name) {
          if (name !== "is_admin") return { data: null, error: { message: "Unknown permission check." } };
          const r = await api("/api/admin/me");
          return { data: !r.error, error: null };
        },
        storage: {
          from: function (bucket) {
            return {
              upload: async function (path, file) {
                const form = new FormData();
                form.append("bucket", bucket);
                form.append("path", path);
                form.append("file", file, file.name || "upload");
                const r = await api("/api/admin/media", "POST", form, true);
                return { data: r.data || null, error: r.error };
              },
              getPublicUrl: function (path) {
                return { data: { publicUrl: new URL("/media/" + bucket + "/" + String(path).split("/").map(encodeURIComponent).join("/"), location.origin).href } };
              }
            };
          }
        }
      };
    }
  };
})();
