#!/usr/bin/env node
/**
 * Shopify Catalog Publisher — zero-dependency (Node 18+)
 *   node shopify-publish.mjs --test-auth
 *   node shopify-publish.mjs --slug <slug> [--dry-run]
 *   node shopify-publish.mjs --all [--force] [--draft]
 *   node shopify-publish.mjs --env .env --all
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const args = process.argv.slice(2);
const has = (f) => args.includes(f);
const val = (f) => {
  const i = args.indexOf(f);
  return i > -1 && args[i + 1] && !args[i + 1].startsWith('--') ? args[i + 1] : null;
};

/* ---------- env ---------- */
const ENV_FILE = val('--env') || path.join(__dirname, '.env');
if (fs.existsSync(ENV_FILE)) {
  for (const line of fs.readFileSync(ENV_FILE, 'utf8').split(/\r?\n/)) {
    const t = line.trim();
    if (!t || t.startsWith('#') || !t.includes('=')) continue;
    const k = t.slice(0, t.indexOf('=')).trim();
    const v = t.slice(t.indexOf('=') + 1).trim().replace(/^["']|["']$/g, '');
    if (!process.env[k]) process.env[k] = v;
  }
}

const RAW = (process.env.SHOPIFY_STORE_DOMAIN || '').trim().replace(/^https?:\/\//, '').replace(/\/$/, '');
const DOMAIN = RAW.includes('.myshopify.com') ? RAW : (RAW ? `${RAW}.myshopify.com` : '');
const CLIENT_ID = (process.env.SHOPIFY_CLIENT_ID || '').trim();
const CLIENT_SECRET = (process.env.SHOPIFY_CLIENT_SECRET || '').trim();
const STATIC_TOKEN = (process.env.SHOPIFY_ADMIN_TOKEN || '').trim();
const API = (process.env.SHOPIFY_API_VERSION || '2025-01').trim();
const DEFAULT_VENDOR = (process.env.DEFAULT_VENDOR || '').trim();
const CATALOG = val('--catalog') || path.join(__dirname, 'catalog');
const DRY = has('--dry-run');
const BANNED = (process.env.BANNED_TERMS || '')
  .split(',')
  .map((s) => s.trim().toLowerCase())
  .filter(Boolean);

if (!DRY && (!DOMAIN || (!STATIC_TOKEN && (!CLIENT_ID || !CLIENT_SECRET)))) {
  console.error(`Missing SHOPIFY_STORE_DOMAIN and credentials (SHOPIFY_CLIENT_ID + SHOPIFY_CLIENT_SECRET, or SHOPIFY_ADMIN_TOKEN) in ${ENV_FILE}`);
  process.exit(1);
}

/* ---------- auth + graphql ---------- */
let TOKEN = STATIC_TOKEN || null;
async function token() {
  if (TOKEN) return TOKEN;
  const r = await fetch(`https://${DOMAIN}/admin/oauth/access_token`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      grant_type: 'client_credentials',
      client_id: CLIENT_ID,
      client_secret: CLIENT_SECRET
    })
  });
  if (!r.ok) throw new Error(`Auth failed ${r.status}: ${(await r.text()).slice(0, 300)}`);
  const j = await r.json();
  console.log(`[AUTH] scopes: ${j.scope}`);
  return (TOKEN = j.access_token);
}

async function gql(query, variables = {}) {
  const r = await fetch(`https://${DOMAIN}/admin/api/${API}/graphql.json`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'X-Shopify-Access-Token': await token() },
    body: JSON.stringify({ query, variables })
  });
  if (!r.ok) throw new Error(`HTTP ${r.status}: ${(await r.text()).slice(0, 300)}`);
  const j = await r.json();
  if (j.errors?.length) throw new Error(JSON.stringify(j.errors));
  return j.data;
}

const mime = (f) => (f.endsWith('.png') ? 'image/png' : f.endsWith('.webp') ? 'image/webp' : 'image/jpeg');

/* ---------- image upload (stagedUploadsCreate) ---------- */
async function uploadImages(specs) {
  const d = await gql(
    `mutation($input:[StagedUploadInput!]!){stagedUploadsCreate(input:$input){stagedTargets{url resourceUrl parameters{name value}} userErrors{message}}}`,
    {
      input: specs.map((s) => ({
        filename: path.basename(s.abs),
        mimeType: mime(s.abs),
        resource: 'PRODUCT_IMAGE',
        httpMethod: 'POST',
        fileSize: String(fs.statSync(s.abs).size)
      }))
    }
  );
  const { stagedTargets, userErrors } = d.stagedUploadsCreate;
  if (userErrors.length) throw new Error(JSON.stringify(userErrors));
  const media = [];
  for (let i = 0; i < stagedTargets.length; i++) {
    const t = stagedTargets[i];
    const form = new FormData();
    t.parameters.forEach((p) => form.append(p.name, p.value));
    form.append('file', new Blob([fs.readFileSync(specs[i].abs)], { type: mime(specs[i].abs) }), path.basename(specs[i].abs));
    const up = await fetch(t.url, { method: 'POST', body: form });
    if (!up.ok) throw new Error(`Upload failed ${specs[i].file}: ${up.status}`);
    media.push({ originalSource: t.resourceUrl, alt: specs[i].alt || '', mediaContentType: 'IMAGE' });
    console.log(`  [UPLOADED] ${specs[i].file}`);
  }
  return media;
}

/* ---------- publish one product ---------- */
async function publishSlug(slug) {
  const pPath = path.join(CATALOG, 'products', slug, 'product.json');
  if (!fs.existsSync(pPath)) throw new Error(`Missing ${pPath}`);
  const prod = JSON.parse(fs.readFileSync(pPath, 'utf8'));

  // QA gate
  const text = `${prod.title} ${prod.handle} ${prod.seo?.title || ''} ${prod.seo?.description || ''}`.toLowerCase();
  const hit = BANNED.find((b) => text.includes(b));
  if (hit) throw new Error(`[${slug}] banned term "${hit}"`);
  if (!prod.variants?.length || prod.variants.some((v) => !v.price)) throw new Error(`[${slug}] every variant needs a price`);
  const specs = (prod.images || []).map((img) => {
    const abs = path.join(CATALOG, 'media', slug, path.basename(img.file));
    if (!fs.existsSync(abs)) throw new Error(`[${slug}] missing image ${abs}`);
    const kb = fs.statSync(abs).size / 1024;
    if (kb > 300) console.warn(`  [WARN] ${img.file} is ${kb.toFixed(0)}KB (target < 220KB)`);
    return { ...img, abs };
  });
  if (specs.length < 1) throw new Error(`[${slug}] needs at least 1 image`);

  console.log(`\n=== ${slug} | ${prod.title} | ${prod.variants.length} variants | ${specs.length} images ===`);
  if (DRY) return console.log('  [DRY-RUN] OK');
  if (prod.shopify_product_id && !has('--force')) {
    return console.log(`  [SKIP] already published ${prod.shopify_product_id} (use --force)`);
  }

  const existing = (await gql(`query($h:String!){productByHandle(handle:$h){id}}`, { h: prod.handle })).productByHandle;
  if (existing && !has('--force')) {
    console.log(`  [SKIP] handle exists on store: ${existing.id}`);
    prod.shopify_product_id = existing.id;
    fs.writeFileSync(pPath, JSON.stringify(prod, null, 2) + '\n');
    return;
  }

  const media = await uploadImages(specs);
  const optionNames = Array.isArray(prod.options) && prod.options.length
    ? prod.options
    : [prod.optionName || 'Color'];
  const getOpts = (v) => (Array.isArray(v.options) ? v.options : [v.option]);
  const optKey = (arr) => arr.map((x) => String(x || '').trim().toLowerCase()).join(' || ');

  const productOptions = optionNames.map((name, i) => ({
    name,
    values: [...new Set(prod.variants.map((v) => getOpts(v)[i]).filter(Boolean))].map((v) => ({ name: v }))
  }));
  const status = has('--draft') ? 'DRAFT' : (prod.status || 'ACTIVE');

  const c = await gql(
    `mutation($product:ProductCreateInput!,$media:[CreateMediaInput!]){productCreate(product:$product,media:$media){product{id variants(first:100){nodes{id title selectedOptions{name value}}}} userErrors{field message}}}`,
    {
      product: {
        title: prod.title,
        handle: prod.handle,
        descriptionHtml: prod.descriptionHtml,
        vendor: prod.vendor || DEFAULT_VENDOR,
        productType: prod.productType || '',
        tags: prod.tags || [],
        status,
        seo: prod.seo,
        productOptions
      },
      media
    }
  );
  if (c.productCreate.userErrors.length) throw new Error(JSON.stringify(c.productCreate.userErrors));
  const productId = c.productCreate.product.id;
  const created = c.productCreate.product.variants.nodes;

  const toInput = (spec) => ({
    price: String(spec.price),
    compareAtPrice: spec.compareAtPrice ? String(spec.compareAtPrice) : null,
    inventoryPolicy: 'CONTINUE',
    inventoryItem: { sku: spec.sku || '', tracked: false }
  });

  // update variants Shopify already created
  const specByKey = new Map(prod.variants.map((s) => [optKey(getOpts(s)), s]));
  await gql(
    `mutation($id:ID!,$v:[ProductVariantsBulkInput!]!){productVariantsBulkUpdate(productId:$id,variants:$v){userErrors{message}}}`,
    {
      id: productId,
      v: created.map((cv) => {
        const k = optKey((cv.selectedOptions || []).map((o) => o.value));
        return { id: cv.id, ...toInput(specByKey.get(k) || prod.variants[0]) };
      })
    }
  );

  // create the remaining variants (supports 1, 2, or 3 options e.g. Style x Color x Size)
  const createdKeys = new Set(created.map((cv) => optKey((cv.selectedOptions || []).map((o) => o.value))));
  const missing = prod.variants.filter((s) => !createdKeys.has(optKey(getOpts(s))));
  if (missing.length) {
    for (let start = 0; start < missing.length; start += 100) {
      const chunk = missing.slice(start, start + 100);
      const bc = await gql(
        `mutation($id:ID!,$v:[ProductVariantsBulkInput!]!){productVariantsBulkCreate(productId:$id,variants:$v){userErrors{message}}}`,
        {
          id: productId,
          v: chunk.map((s) => ({
            optionValues: optionNames.map((optionName, i) => ({ optionName, name: getOpts(s)[i] })),
            ...toInput(s)
          }))
        }
      );
      if (bc.productVariantsBulkCreate.userErrors.length) {
        console.warn('  [WARN]', JSON.stringify(bc.productVariantsBulkCreate.userErrors));
      }
    }
  }
  console.log(`  [VARIANTS] ${prod.variants.length} synced`);

  // publish to Online Store
  const pubs = (await gql(`{publications(first:20){nodes{id name}}}`)).publications.nodes;
  const online = pubs.find((p) => /online store/i.test(p.name));
  if (online) {
    await gql(
      `mutation($id:ID!,$in:[PublicationInput!]!){publishablePublish(id:$id,input:$in){userErrors{message}}}`,
      { id: productId, in: [{ publicationId: online.id }] }
    );
    console.log('  [ONLINE STORE] published');
  }

  // add to collections by handle
  for (const h of prod.collections || []) {
    const col = (await gql(`query($h:String!){collectionByHandle(handle:$h){id}}`, { h })).collectionByHandle;
    if (!col) {
      console.warn(`  [WARN] collection "${h}" not found`);
      continue;
    }
    await gql(
      `mutation($id:ID!,$p:[ID!]!){collectionAddProducts(id:$id,productIds:$p){userErrors{message}}}`,
      { id: col.id, p: [productId] }
    );
    console.log(`  [COLLECTION] ${h}`);
  }

  prod.shopify_product_id = productId;
  prod.published_at = new Date().toISOString();
  fs.writeFileSync(pPath, JSON.stringify(prod, null, 2) + '\n');
  console.log(`  [SUCCESS] https://${DOMAIN}/products/${prod.handle}`);
}

/* ---------- main ---------- */
(async () => {
  if (has('--test-auth')) {
    const d = await gql('{shop{name myshopifyDomain currencyCode}}');
    return console.log('CONNECTION OK:', d.shop);
  }
  const productsDir = path.join(CATALOG, 'products');
  const slugs = has('--all')
    ? (fs.existsSync(productsDir)
        ? fs.readdirSync(productsDir).filter((s) => fs.existsSync(path.join(productsDir, s, 'product.json')))
        : [])
    : [val('--slug')].filter(Boolean);
  if (!slugs.length) {
    return console.log('Usage: node shopify-publish.mjs --test-auth | --slug <slug> | --all [--dry-run] [--force] [--draft] [--env .env]');
  }
  let ok = 0;
  let fail = 0;
  for (const s of slugs) {
    try {
      await publishSlug(s);
      ok++;
    } catch (e) {
      fail++;
      console.error(`  [FAILED] ${s}: ${e.message}`);
    }
  }
  console.log(`\nDONE: ${ok} ok, ${fail} failed`);
})().catch((e) => {
  console.error(e.message);
  process.exit(1);
});
