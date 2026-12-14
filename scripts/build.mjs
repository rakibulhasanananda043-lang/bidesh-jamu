// Builds the static site into dist/.
// Data comes from Supabase (read-only publishable key). If Supabase is not configured
// or cannot be reached, the build falls back to the committed data/*.json, unless
// REQUIRE_SUPABASE=1, in which case it fails.
import { createHash } from 'node:crypto';
import { mkdir, readFile, rm, writeFile, copyFile } from 'node:fs/promises';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const web = join(root, 'web');
const out = join(root, 'dist');
const TABLES = { universities: 'u', scholarships: 's', opportunities: 'o', sources: 'src' };
const camel = k => k.replace(/_([a-z])/g, (_, c) => c.toUpperCase());

async function fromSupabase() {
  const url = process.env.SUPABASE_URL, key = process.env.SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key) throw new Error('SUPABASE_URL or SUPABASE_PUBLISHABLE_KEY is not set');
  const data = {};
  for (const [table, short] of Object.entries(TABLES)) {
    const res = await fetch(`${url}/rest/v1/${table}?select=*&order=pos.asc&limit=10000`, {
      headers: { apikey: key, Accept: 'application/json' },
    });
    if (!res.ok) throw new Error(`${table}: HTTP ${res.status}`);
    const rows = await res.json();
    data[short] = rows.map(r => {
      const o = {};
      for (const [k, v] of Object.entries(r)) {
        if (v === null || v === '' || k === 'pos' || (k === 'id' && table !== 'universities')) continue;
        o[camel(k)] = v;
      }
      return o;
    });
  }
  return data;
}

async function fromFiles() {
  const data = {};
  for (const [table, short] of Object.entries(TABLES))
    data[short] = JSON.parse(await readFile(join(root, 'data', table + '.json'), 'utf8'));
  return data;
}

let data, origin;
try {
  data = await fromSupabase();
  origin = 'Supabase';
} catch (err) {
  if (process.env.REQUIRE_SUPABASE === '1') throw err;
  console.warn(`! Supabase unavailable (${err.message}); using data/*.json`);
  data = await fromFiles();
  origin = 'data/*.json';
}
for (const k of Object.values(TABLES))
  if (!Array.isArray(data[k]) || !data[k].length) throw new Error(`no rows for ${k}`);

const hash = buf => createHash('sha256').update(buf).digest('hex').slice(0, 10);
await rm(out, { recursive: true, force: true });
await mkdir(out, { recursive: true });

const files = {};
const emit = async (name, ext, body) => {
  const file = `${name}.${hash(body)}.${ext}`;
  await writeFile(join(out, file), body);
  files[`/${name}.${ext}`] = `/${file}`;
};
// Fields only the detail view needs load after first paint.
const DETAIL_ONLY = new Set(['notes', 'allScholarships', 'extraScholarships', 'scholarshipTypes', 'eligibility', 'netCost',
  'avgAid', 'fellowships', 'grants', 'summer', 'leadership', 'shortCourses', 'incubators', 'entrepreneurship', 'contact',
  'renewable', 'interview', 'early', 'intlPct', 'stem', 'english', 'checked', 'admissions', 'aidPage', 'intlPage', 'npc',
  'subjectPage', 'source', 'oppSource', 'link', 'subjectCat', 'separate']);
const core = { src: data.src }, more = {};
for (const k of ['u', 's', 'o']) {
  core[k] = []; more[k] = [];
  for (const row of data[k]) {
    const a = {}, b = {};
    for (const [f, v] of Object.entries(row)) (DETAIL_ONLY.has(f) ? b : a)[f] = v;
    core[k].push(a); more[k].push(b);
  }
}
await emit('data', 'json', JSON.stringify(core));
await emit('more', 'json', JSON.stringify(more));
await emit('app', 'js', await readFile(join(web, 'app.js')));
await emit('app', 'css', await readFile(join(web, 'app.css')));

let html = await readFile(join(web, 'index.html'), 'utf8');
for (const [from, to] of Object.entries(files)) html = html.split(`"${from}"`).join(`"${to}"`);
await writeFile(join(out, 'index.html'), html);
for (const f of ['favicon.svg', 'robots.txt']) await copyFile(join(web, f), join(out, f));

console.log(`Built dist/ from ${origin}: ${data.u.length} universities, ${data.s.length} scholarships, ${data.o.length} programmes, ${data.src.length} sources`);
