// Add a TXT record for GSC/BWT DNS verification.
// Usage:
//   $env:CF_API_TOKEN = "..."   # Pages + DNS token
//   node 05_外包对照\_add_dns_txt.mjs geo.wewelder.com "google-site-verification=..."
const token = process.env.CF_API_TOKEN;
if (!token) throw new Error('Set CF_API_TOKEN first.');
const zone = '7c73fe1f50d9399093bb7b7f75a14d1d';
const name = process.argv[2] || 'geo.wewelder.com';
const value = process.argv[3];
if (!value) throw new Error('Usage: node _add_dns_txt.mjs <name> <value>');

const api = `https://api.cloudflare.com/client/v4/zones/${zone}/dns_records`;
const headers = { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' };

const listRes = await fetch(`${api}?type=TXT&name=${encodeURIComponent(name)}`, { headers });
const list = await listRes.json();
const existing = (list.result || []).find(r => r.content === value);
if (existing) {
  console.log(JSON.stringify({ status: 'already_exists', id: existing.id, name: existing.name, content: existing.content }, null, 2));
  process.exit(0);
}

const res = await fetch(api, {
  method: 'POST',
  headers,
  body: JSON.stringify({ type: 'TXT', name, content: value, ttl: 120 }),
});
const json = await res.json();
if (!json.success) {
  console.error(JSON.stringify(json, null, 2));
  process.exit(1);
}
console.log(JSON.stringify({ status: 'created', id: json.result.id, name: json.result.name, content: json.result.content }, null, 2));
