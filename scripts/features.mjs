#!/usr/bin/env node
// Builds the feature checklist and release reports from docs/features/features.json.
//
//   npm run features            validate, then rebuild every output
//   npm run features -- --check validate only (exit 1 on problems)
//
// Outputs (all generated, never edit by hand):
//   docs/features/CHECKLIST.md        checklist for reading on GitHub
//   docs/features/checklist.html      the same checklist as a styled page
//   docs/releases/release-<v>.html    one stakeholder report per release
//
// No dependencies: plain Node 18+.

import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const DATA = join(ROOT, 'docs/features/features.json');
const CHECK_ONLY = process.argv.includes('--check');

// Order matters: it is the order statuses are listed and stacked in.
export const STATUSES = {
  shipped: { label: 'Shipped', glyph: '✓', emoji: '🟢', means: 'Released to players on main.' },
  built: { label: 'Built', glyph: '◆', emoji: '🔷', means: 'Done and merged into develop, waiting for the next release.' },
  'in-progress': { label: 'In progress', glyph: '▶', emoji: '🟠', means: 'Being built right now.' },
  designed: { label: 'Designed', glyph: '✎', emoji: '🟣', means: 'Design or mockups approved by John. Ready to build.' },
  planned: { label: 'Planned', glyph: '○', emoji: '⚪', means: 'In an approved design, not started.' },
  idea: { label: 'Idea', glyph: '?', emoji: '💭', means: 'Mentioned, not committed to. Needs a grill-me session first.' },
  'on-hold': { label: 'On hold', glyph: '‖', emoji: '⏸️', means: 'Paused on purpose. The note says why.' },
  removed: { label: 'Removed', glyph: '✕', emoji: '❌', means: 'Dropped or taken out. Kept here as a record.' },
};
const ORDER = Object.keys(STATUSES);

// ---------- load and validate ----------

const data = JSON.parse(readFileSync(DATA, 'utf8'));
const problems = [];
const areaIds = new Set(data.areas.map((a) => a.id));
const ids = new Set();
const isDate = (s) => /^\d{4}-\d{2}-\d{2}$/.test(s);

for (const f of data.features) {
  const where = f.id || '(feature without id)';
  if (!/^[A-Z0-9]+-\d{2,}$/.test(f.id || '')) problems.push(`${where}: id must look like AREA-01`);
  if (ids.has(f.id)) problems.push(`${where}: duplicate id`);
  ids.add(f.id);
  if (!areaIds.has(f.area)) problems.push(`${where}: unknown area "${f.area}"`);
  if (f.id && f.area && !f.id.startsWith(f.area + '-')) problems.push(`${where}: id should start with its area "${f.area}-"`);
  for (const k of ['name', 'description', 'target']) if (!f[k]) problems.push(`${where}: missing "${k}"`);
  if (!Array.isArray(f.history) || !f.history.length) problems.push(`${where}: needs at least one history entry`);
  let last = '';
  for (const h of f.history || []) {
    if (!STATUSES[h.status]) problems.push(`${where}: unknown status "${h.status}" (use one of ${ORDER.join(', ')})`);
    if (!isDate(h.date)) problems.push(`${where}: history date "${h.date}" must be YYYY-MM-DD`);
    if (h.date < last) problems.push(`${where}: history must be oldest first`);
    last = h.date;
  }
  for (const p of f.parts || []) if (!STATUSES[p.status]) problems.push(`${where}: part "${p.name}" has unknown status "${p.status}"`);
  for (const fl of f.flows || []) {
    if (!['user', 'data'].includes(fl.kind)) problems.push(`${where}: flow kind must be "user" or "data"`);
    if (!Array.isArray(fl.steps) || fl.steps.length < 2) problems.push(`${where}: flow "${fl.title}" needs 2 or more steps`);
  }
}
for (const r of data.releases) {
  if (!isDate(r.date)) problems.push(`release ${r.version}: date must be YYYY-MM-DD`);
  for (const id of r.features) {
    const f = data.features.find((x) => x.id === id);
    if (!f) problems.push(`release ${r.version}: lists unknown feature ${id}`);
    else if (statusAt(f, r.date) !== 'shipped') problems.push(`release ${r.version}: ${id} is listed but its history has no "shipped" entry on or before ${r.date}`);
  }
}

if (problems.length) {
  console.error(`features.json has ${problems.length} problem(s):\n- ` + problems.join('\n- '));
  process.exit(1);
}
console.log(`features.json OK: ${data.features.length} features, ${data.releases.length} release(s).`);
if (CHECK_ONLY) process.exit(0);

// ---------- helpers ----------

function statusAt(f, date) {
  let s = null;
  for (const h of f.history || []) if (!date || h.date <= date) s = h.status;
  return s;
}
const current = (f) => statusAt(f, null);
const lastChange = (f) => f.history[f.history.length - 1];
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const md = (s) => String(s ?? '').replace(/\|/g, '\\|').replace(/\n/g, ' ');
const byArea = (list) => data.areas.map((a) => ({ area: a, items: list.filter((f) => f.area === a.id) })).filter((g) => g.items.length);
const countBy = (list, fn) => Object.fromEntries(ORDER.map((s) => [s, list.filter((f) => fn(f) === s).length]));
// Latest date in any history entry, so outputs only change when the data does.
const today = data.features.flatMap((f) => f.history.map((h) => h.date)).sort().pop();
const longDate = (d) => new Date(d + 'T12:00:00Z').toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric', timeZone: 'UTC' });
const write = (rel, text) => {
  const p = join(ROOT, rel);
  mkdirSync(dirname(p), { recursive: true });
  writeFileSync(p, text);
  console.log('wrote ' + rel);
};

// ---------- CHECKLIST.md ----------

function buildMarkdown() {
  const all = data.features;
  const counts = countBy(all, current);
  const out = [];
  out.push('# Algoville feature checklist', '');
  out.push('> Generated from [`features.json`](features.json) by `npm run features`. Do not edit this file by hand: edit the JSON and run the command. How to add or update a feature: [README.md](README.md).', '');
  out.push(`**${all.length} features.** ` + ORDER.filter((s) => counts[s]).map((s) => `${STATUSES[s].emoji} ${counts[s]} ${STATUSES[s].label.toLowerCase()}`).join(' · '), '');
  out.push('A box is ticked when the feature is shipped or built. Statuses:', '');
  out.push('| Status | Means |', '|---|---|');
  for (const s of ORDER) out.push(`| ${STATUSES[s].emoji} ${STATUSES[s].label} | ${STATUSES[s].means} |`);
  out.push('');
  out.push('Releases: ' + data.releases.map((r) => `[${r.version} ${r.name}](../releases/release-${r.version}.html) (${r.date})`).join(', '), '');
  for (const { area, items } of byArea(all)) {
    out.push(`## ${area.name}`, '', `_${area.blurb}_`, '');
    for (const f of items) {
      const s = current(f);
      const done = s === 'shipped' || s === 'built';
      const lc = lastChange(f);
      out.push(`- [${done ? 'x' : ' '}] **${f.id} · ${md(f.name)}**${f.topic ? ` (${md(f.topic)})` : ''} — ${STATUSES[s].emoji} **${STATUSES[s].label}** · Target: ${md(f.target)}${f.free === true ? ' · Free stop' : ''}`);
      out.push(`  ${md(f.description)}`);
      if (f.parts?.length) out.push(`  Parts: ${f.parts.map((p) => `${STATUSES[p.status].emoji} ${md(p.name)} (${STATUSES[p.status].label.toLowerCase()})`).join(', ')}`);
      if (f.note) out.push(`  _Note: ${md(f.note)}_`);
      out.push(`  <sub>Last change ${lc.date}: ${md(lc.note || STATUSES[lc.status].label)}${f.spec ? ` · Source: ${md(f.spec)}` : ''}</sub>`);
    }
    out.push('');
  }
  return out.join('\n');
}

// ---------- shared HTML pieces ----------

const FONTS = '<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin><link href="https://fonts.googleapis.com/css2?family=Atkinson+Hyperlegible:ital,wght@0,400;0,700;1,400&family=Bagel+Fat+One&display=swap" rel="stylesheet">';

const CSS = `
/* VOICE work, shown to stakeholders, but in the town's own voice
   IDEA a printed town transit board: every stop is a station on its neighborhood line, coloured by status
   PICTURE the town route map, all 35 stops on 8 lines, open stations filled
   COLOUR marigold sky ground, plum ink, tomato for in progress, pool teal for shipped, sky for designed
   TYPE Bagel Fat One (the app's display face) + Atkinson Hyperlegible (the app's text face)
   LAYOUT laptop: title and figures over the full-width route map; phone: title, figures, map lines stacked */
:root{color-scheme:light dark;
--bg:light-dark(#FFC233,#1E1430);--paper:light-dark(#FFFFFF,#2B1F40);--ink:light-dark(#2A1B3D,#FFF4DA);--soft:light-dark(#6B5B80,#CFC2E0);
--line:light-dark(#2A1B3D,#FFDB70);--tomato:light-dark(#F2542D,#FF7A55);--pool:light-dark(#13A89E,#2BC9BE);--sky:light-dark(#A6E1F5,#3F7F99);
--sun:light-dark(#FFDB70,#4A3A1A);--mint:light-dark(#C9F0DC,#1F4A3C);--dim:light-dark(#CFC6DA,#54476A);--deep:light-dark(#F0A20F,#160E24)}
:root[data-theme=light]{color-scheme:light}:root[data-theme=dark]{color-scheme:dark}
*{box-sizing:border-box;min-width:0}
[hidden]{display:none!important}
html{-webkit-print-color-adjust:exact;print-color-adjust:exact}
body{margin:0;background:var(--bg);color:var(--ink);font:16px/1.55 'Atkinson Hyperlegible',Verdana,sans-serif;overflow-x:clip}
body{background-image:radial-gradient(circle at 1px 1px,color-mix(in srgb,var(--ink) 14%,transparent) 1.2px,transparent 0);background-size:22px 22px}
.band{padding-block:clamp(24px,4vw,56px);padding-left:max(5vw,16px,env(safe-area-inset-left,0px));padding-right:max(5vw,16px,env(safe-area-inset-right,0px))}
.wrap{max-width:1180px;margin:0 auto}
h1,h2,h3{font-family:'Bagel Fat One','Arial Rounded MT Bold',sans-serif;font-weight:400;line-height:1.05;letter-spacing:-.01em;margin:0}
h1{font-size:clamp(36px,6vw,64px);max-width:16ch}
h2{font-size:clamp(26px,3.4vw,36px);margin-bottom:6px}
h3{font-size:20px}
p{margin:0}
a{color:inherit;text-decoration-thickness:2px;text-underline-offset:3px}
.kicker{font-weight:700;font-size:15px;display:flex;gap:10px;align-items:center;flex-wrap:wrap;margin-bottom:14px}
.tag{display:inline-block;background:var(--ink);color:var(--bg);padding:3px 10px;border-radius:999px;font-weight:700;font-size:14px}
.lede{font-size:clamp(17px,1.6vw,19px);max-width:62ch;margin-top:14px}
.card{background:var(--paper);border:3px solid var(--line);border-radius:18px;box-shadow:5px 5px 0 var(--line)}
.figs{display:grid;grid-template-columns:repeat(auto-fit,minmax(10em,1fr));gap:14px;margin-top:26px}
.fig{padding:14px 16px}
.fig b{display:block;font-family:'Bagel Fat One',sans-serif;font-weight:400;font-size:clamp(30px,4vw,42px);line-height:1;white-space:nowrap}
.fig span{font-size:14px;color:var(--soft)}
.head{display:grid;gap:10px 40px;grid-template-columns:minmax(0,1fr)}
@media(min-width:860px){.head{grid-template-columns:minmax(0,1.3fr) minmax(0,1fr);align-items:end}}
.hl{margin:0;padding:0;list-style:none;display:grid;gap:8px}
.hl li{padding-left:28px;position:relative;font-weight:700}
.hl li::before{content:'✓';position:absolute;left:0;top:0;width:20px;height:20px;border-radius:50%;background:var(--pool);color:#fff;font-size:13px;display:grid;place-items:center;border:2px solid var(--line)}
.sec{background:var(--paper);border-top:3px solid var(--line)}
.sec.alt{background:color-mix(in srgb,var(--paper) 70%,var(--bg))}
.sub{color:var(--soft);max-width:70ch;margin-bottom:22px}
/* status chips: colour plus glyph plus word, never colour alone */
.st{display:inline-flex;align-items:center;gap:6px;border:2px solid var(--line);border-radius:999px;padding:2px 10px 2px 6px;font-weight:700;font-size:14px;white-space:nowrap;line-height:1.4}
.st i{font-style:normal;width:18px;height:18px;border-radius:50%;display:grid;place-items:center;font-size:11px;border:2px solid var(--line);background:var(--paper)}
.s-shipped{background:var(--pool);color:#fff}.s-shipped i{background:#fff;color:#0c6f69}
.s-built{background:var(--mint)}.s-in-progress{background:var(--tomato);color:#fff}.s-in-progress i{color:var(--ink)}
.s-designed{background:var(--sky)}.s-planned{background:var(--paper)}.s-idea{background:var(--paper);border-style:dashed}
.s-on-hold{background:var(--sun)}.s-removed{background:var(--dim);text-decoration:line-through}
/* route map */
.map{padding:18px clamp(14px,2.4vw,26px);margin-top:28px}
.map-top{display:flex;justify-content:space-between;gap:10px 20px;flex-wrap:wrap;align-items:baseline;margin-bottom:8px}
.legend{display:flex;gap:6px 16px;flex-wrap:wrap;font-size:14px}
.legend span{display:inline-flex;gap:6px;align-items:center}
.line{display:grid;grid-template-columns:minmax(0,170px) minmax(0,1fr);gap:4px 16px;padding:12px 0;border-top:2px dashed color-mix(in srgb,var(--line) 30%,transparent);align-items:center}
.line:first-of-type{border-top:0}
.line h3{font-size:17px}
.line small{display:block;color:var(--soft);font-size:13px}
.track{position:relative;display:flex;flex-wrap:wrap;gap:12px 6px;padding:4px 0}
.stn{position:relative;display:flex;flex-direction:column;align-items:center;gap:4px;width:92px;text-align:center;font-size:13px;line-height:1.2}
.stn::before{content:'';position:absolute;top:13px;left:-6px;right:-6px;height:6px;background:var(--line);z-index:0;border-radius:3px}
.stn:first-child::before{left:50%}.stn:last-child::before{right:50%}
.dot{position:relative;z-index:1;width:32px;height:32px;border-radius:50%;border:3px solid var(--line);background:var(--paper);display:grid;place-items:center;font-weight:700;font-size:14px}
.dot.s-shipped{background:var(--pool);color:#fff}.dot.s-in-progress{background:var(--tomato);color:#fff}.dot.s-designed{background:var(--sky)}.dot.s-built{background:var(--mint)}
.dot.free::after{content:'free';position:absolute;top:-9px;right:-16px;font-size:10px;background:var(--sun);border:2px solid var(--line);border-radius:6px;padding:0 3px;color:var(--ink);line-height:1.3}
@media(max-width:600px){.line{grid-template-columns:minmax(0,1fr)}.stn{width:76px}}
/* feature cards */
.grp{margin-top:30px}
.grp>h3{font-size:22px;margin-bottom:12px}
.cards{display:grid;gap:16px;grid-template-columns:repeat(auto-fill,minmax(min(100%,340px),1fr))}
.feat{padding:16px 18px;display:flex;flex-direction:column;gap:10px;break-inside:avoid}
.feat-top{display:flex;justify-content:space-between;gap:8px;align-items:flex-start;flex-wrap:wrap}
.feat h4{margin:0;font-size:18px;line-height:1.25}
.id{font-size:13px;color:var(--soft);font-weight:700}
.meta{font-size:14px;color:var(--soft)}
.feat.wide{grid-column:1/-1}
@media(min-width:900px){.feat.wide{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,2.1fr);column-gap:28px;align-items:start}.feat.wide .flows{grid-column:2;grid-row:1/span 3}}
.flows{display:grid;gap:12px}
.flow{border-radius:14px;padding:12px 14px 14px;background:color-mix(in srgb,var(--bg) 22%,var(--paper));border:2px solid color-mix(in srgb,var(--line) 25%,transparent)}
.flow.data{background:color-mix(in srgb,var(--sky) 30%,var(--paper))}
.flow p{font-size:14px;font-weight:700;margin-bottom:10px}
.flow p b{font-family:'Bagel Fat One',sans-serif;font-weight:400;color:var(--tomato);margin-right:4px}
.flow.data p b{color:var(--pool)}
.flow ol{list-style:none;margin:0;padding:0;display:grid;grid-auto-flow:column;grid-auto-columns:minmax(0,1fr);gap:22px;counter-reset:st}
.flow li{position:relative;counter-increment:st;font-size:13px;line-height:1.3;background:var(--paper);border:2px solid var(--line);border-radius:999px;padding:8px 10px 8px 34px;display:flex;align-items:center;min-height:52px}
.flow li::before{content:counter(st);position:absolute;left:6px;top:50%;margin-top:-11px;width:22px;height:22px;border-radius:50%;background:var(--tomato);color:#fff;font-weight:700;font-size:12px;display:grid;place-items:center}
.flow.data li{border-radius:6px;box-shadow:3px 3px 0 var(--line)}
.flow.data li::before{background:var(--pool);border-radius:5px}
.flow li+li::after{content:'';position:absolute;left:-21px;top:50%;width:16px;border-top:3px solid var(--tomato)}
.flow li+li>span::before{content:'';position:absolute;left:-9px;top:calc(50% - 5px);border:5.5px solid transparent;border-left:7px solid var(--tomato);border-right:0}
.flow.data li+li::after{border-top-style:dashed;border-color:var(--pool)}
.flow.data li+li>span::before{border-left-color:var(--pool)}
@media(max-width:899px){.flow ol{grid-auto-flow:row;grid-auto-columns:auto;gap:14px}.flow li{min-height:0}.flow li+li::after{left:22px;top:-15px;width:0;height:12px;border-top:0;border-left:3px solid var(--tomato)}.flow.data li+li::after{border-left-style:dashed;border-color:var(--pool)}.flow li+li>span::before{display:none}}
.parts{display:flex;flex-wrap:wrap;gap:6px}
.parts .st{font-size:12px}
/* status bar */
.bar{display:flex;height:38px;border:3px solid var(--line);border-radius:12px;overflow:hidden;box-shadow:4px 4px 0 var(--line);background:var(--paper)}
.bar div{height:100%;border-right:2px solid var(--line);display:grid;place-items:center;font-weight:700;font-size:14px;overflow:hidden}
.bar div:last-child{border-right:0}
.b-shipped{background:var(--pool);color:#fff}.b-built{background:var(--mint)}.b-in-progress{background:var(--tomato);color:#fff}.b-designed{background:var(--sky)}.b-planned{background:var(--paper)}.b-idea{background:repeating-linear-gradient(45deg,var(--paper) 0 6px,var(--dim) 6px 8px)}.b-on-hold{background:var(--sun)}.b-removed{background:var(--dim)}
.barkey{display:flex;flex-wrap:wrap;gap:8px 14px;margin-top:14px}
.scroll{overflow-x:auto}
table{border-collapse:collapse;width:100%;font-size:15px}
th,td{text-align:left;padding:9px 10px;border-bottom:2px solid color-mix(in srgb,var(--line) 18%,transparent);vertical-align:top}
th{font-size:14px;color:var(--soft)}
td.n{font-variant-numeric:tabular-nums;text-align:right;white-space:nowrap}
th.n{text-align:right}
.foot{font-size:14px;color:var(--ink)}
.foot code{font-size:13px;overflow-wrap:anywhere}
/* checklist rows */
.filters{display:flex;flex-wrap:wrap;gap:8px;margin:18px 0 6px}
.filters button{font:inherit;cursor:pointer;min-height:40px}
.filters button[aria-pressed=false]{opacity:.45;text-decoration:line-through}
.filters button:focus-visible,.row a:focus-visible{outline:3px solid var(--tomato);outline-offset:2px}
.rows{display:grid;gap:12px}
.row{display:grid;grid-template-columns:34px minmax(0,1fr) auto;gap:6px 14px;padding:14px 16px;align-items:start}
.box{width:28px;height:28px;border:3px solid var(--line);border-radius:7px;display:grid;place-items:center;font-weight:700;background:var(--paper)}
.box.on{background:var(--pool);color:#fff}
.row h4{margin:0;font-size:17px;line-height:1.3}
.row .desc{grid-column:2/4;font-size:15px}
.row .extra{grid-column:2/4;display:flex;flex-wrap:wrap;gap:6px 14px;align-items:center;font-size:13px;color:var(--soft)}
@media(max-width:600px){.row{grid-template-columns:30px minmax(0,1fr)}.row>.st{grid-column:2}.row .desc,.row .extra{grid-column:1/3}table{font-size:13px}th,td{padding:6px 4px}}
@media print{body{background-image:none}.band{padding-block:18px}.card{box-shadow:none}.filters{display:none}.feat,.row,.line{break-inside:avoid}.sec{break-before:auto}}
@media(prefers-reduced-motion:no-preference){.stn .dot.s-in-progress{animation:pulse 1.6s ease-in-out infinite}}
@keyframes pulse{50%{box-shadow:0 0 0 6px color-mix(in srgb,var(--tomato) 35%,transparent)}}
`;

const chip = (s, small) => `<span class="st s-${s}"${small ? '' : ''}><i aria-hidden="true">${STATUSES[s].glyph}</i>${STATUSES[s].label}</span>`;

const flowHtml = (fl) =>
  `<div class="flow ${fl.kind}"><p><b>${fl.kind === 'user' ? 'User flow' : 'Data flow'}</b> ${esc(fl.title)}</p><ol>${fl.steps
    .map((s) => `<li><span>${esc(s)}</span></li>`)
    .join('')}</ol></div>`;

function routeMap(statusOf, caption) {
  const stops = data.features.filter((f) => f.area === 'STOP' && statusOf(f));
  const hoods = [...new Set(stops.map((f) => f.hood))];
  const used = new Set(stops.map(statusOf));
  const lines = hoods
    .map((h) => {
      const list = stops.filter((f) => f.hood === h);
      const open = list.filter((f) => statusOf(f) === 'shipped').length;
      return `<div class="line"><div><h3>${esc(h.replace(/^\d+\.\s*/, ''))}</h3><small>${open} of ${list.length} open</small></div><div class="track">${list
        .map((f) => {
          const s = statusOf(f);
          return `<div class="stn" title="${esc(f.topic)}: ${STATUSES[s].label}"><span class="dot s-${s}${f.free ? ' free' : ''}" aria-hidden="true">${STATUSES[s].glyph}</span><span>${esc(f.name)}</span><span class="visually-hidden" style="position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0)">${esc(f.topic)}, ${STATUSES[s].label}${f.free ? ', free' : ''}</span></div>`;
        })
        .join('')}</div></div>`;
    })
    .join('');
  return `<div class="card map"><div class="map-top"><h3>${esc(caption)}</h3><div class="legend">${ORDER.filter((s) => used.has(s))
    .map((s) => `<span><span class="dot s-${s}" style="width:20px;height:20px;font-size:10px;border-width:2px" aria-hidden="true">${STATUSES[s].glyph}</span>${STATUSES[s].label}</span>`)
    .join('')}</div></div>${lines}</div>`;
}

function statusBar(list, statusOf) {
  const c = countBy(list, statusOf);
  const total = list.length;
  return `<div class="bar" role="img" aria-label="${ORDER.filter((s) => c[s])
    .map((s) => `${c[s]} ${STATUSES[s].label}`)
    .join(', ')}">${ORDER.filter((s) => c[s])
    .map((s) => `<div class="b-${s}" style="width:${((c[s] / total) * 100).toFixed(2)}%" title="${STATUSES[s].label}: ${c[s]}">${c[s] / total > 0.06 ? c[s] : ''}</div>`)
    .join('')}</div><div class="barkey">${ORDER.filter((s) => c[s])
    .map((s) => `${chip(s)} <b>${c[s]}</b>`)
    .join('')}</div>`;
}

function areaTable(list, statusOf) {
  const used = ORDER.filter((s) => list.some((f) => statusOf(f) === s));
  return `<div class="scroll"><table><thead><tr><th>Area</th>${used.map((s) => `<th class="n">${STATUSES[s].label}</th>`).join('')}<th class="n">Total</th></tr></thead><tbody>${byArea(list)
    .map(({ area, items }) => `<tr><td>${esc(area.name)}</td>${used.map((s) => `<td class="n">${items.filter((f) => statusOf(f) === s).length || '·'}</td>`).join('')}<td class="n"><b>${items.length}</b></td></tr>`)
    .join('')}</tbody></table></div>`;
}

const page = (title, body) => `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="claude:viewport-fit-sides" content="cover">
<title>${esc(title)}</title>
${FONTS}
<style>${CSS}</style>
</head>
<body>
${body}
</body>
</html>
`;

// ---------- release report ----------

function buildReport(r) {
  // Status on the release date. Features added to the plan later show as planned,
  // so every report shows the whole town as it is known when the report is built.
  const at = (f) => statusAt(f, r.date) || 'planned';
  const known = data.features;
  const shipped = r.features.map((id) => data.features.find((f) => f.id === id));
  const stops = known.filter((f) => f.area === 'STOP');
  const stopsOpen = stops.filter((f) => at(f) === 'shipped').length;
  const next = r.next ? data.features.filter((f) => at(f) !== 'shipped' && String(f.target).includes(r.next)) : [];
  const nextTotal = r.next ? data.features.filter((f) => String(f.target).includes(r.next)) : [];
  const prev = data.releases.filter((x) => x.date < r.date).slice(-1)[0];

  const groups = byArea(shipped)
    .map(
      ({ area, items }) => `<div class="grp"><h3>${esc(area.name)}</h3><div class="cards">${[...items.filter((f) => !f.flows?.length), ...items.filter((f) => f.flows?.length)]
        .map(
          (f) => `<article class="card feat${f.flows?.length ? ' wide' : ''}"><div class="feat-top"><div><div class="id">${f.id}${f.topic ? ` · ${esc(f.topic)}` : ''}</div><h4>${esc(f.name)}</h4></div>${chip('shipped')}</div><p>${esc(f.description)}</p>${f.flows?.length ? `<div class="flows">${f.flows.map(flowHtml).join('')}</div>` : ''}</article>`,
        )
        .join('')}</div></div>`,
    )
    .join('');

  const body = `
<header class="band"><div class="wrap">
  <div class="kicker"><span class="tag">Algoville release report</span><span>Release ${esc(r.version)} “${esc(r.name)}”, ${longDate(r.date)}</span></div>
  <div class="head">
    <div><h1>${esc(r.headline || r.name)}</h1><p class="lede">${esc(r.summary)}</p></div>
    <ul class="hl">${(r.highlights || []).map((h) => `<li>${esc(h)}</li>`).join('')}</ul>
  </div>
  <div class="figs">
    <div class="card fig"><b>${shipped.length}</b><span>features shipped${prev ? ` since ${esc(prev.version)}` : ''}</span></div>
    <div class="card fig"><b>${stopsOpen}</b><span>stops open to play, of ${stops.length} planned</span></div>
    <div class="card fig"><b>${r.platforms.length}</b><span>${esc(r.platforms.join(' · '))}</span></div>
    ${r.next ? `<div class="card fig"><b>${nextTotal.length}</b><span>features lined up for ${esc(r.next)}</span></div>` : ''}
  </div>
  ${routeMap(at, `The town on ${longDate(r.date)}`)}
  ${r.link ? `<p style="margin-top:18px;font-weight:700">Play this release: <a href="${esc(r.link)}">${esc(r.link.replace(/^https?:\/\//, ''))}</a></p>` : ''}
</div></header>

<section class="band sec"><div class="wrap">
  <h2>What shipped</h2>
  <p class="sub">Every feature in this release, grouped by part of the app. Flows show how a player moves through the feature, or how data moves through the app.</p>
  ${groups}
</div></section>

<section class="band sec alt"><div class="wrap">
  <h2>Where the whole plan stands</h2>
  <p class="sub">All ${known.length} features in the plan, by their status on ${longDate(r.date)}. Features added to the plan after this release count as planned.</p>
  ${statusBar(known, at)}
  <div style="margin-top:24px">${areaTable(known, at)}</div>
</div></section>

${
  next.length
    ? `<section class="band sec"><div class="wrap">
  <h2>Coming next: ${esc(r.next)}</h2>
  <p class="sub">${next.length} feature${next.length === 1 ? '' : 's'} planned for ${esc(r.next)} that were not in this release.</p>
  <div class="cards">${next
    .map((f) => `<article class="card feat"><div class="feat-top"><div><div class="id">${f.id}</div><h4>${esc(f.name)}</h4></div>${chip(at(f) || 'planned')}</div><p>${esc(f.description)}</p></article>`)
    .join('')}</div>
</div></section>`
    : ''
}

<footer class="band"><div class="wrap foot">
  <p>Built from <code>docs/features/features.json</code> with <code>npm run features</code>. Statuses are as of ${longDate(r.date)}, read from each feature's history. Source commit <code>${esc(r.commit)}</code> on <code>${esc(r.branch)}</code>.</p>
</div></footer>`;
  return page(`Algoville Release ${r.version}`, body);
}

// ---------- checklist page ----------

function buildChecklistHtml() {
  const all = data.features;
  const used = ORDER.filter((s) => all.some((f) => current(f) === s));
  const sections = byArea(all)
    .map(
      ({ area, items }) => `<section class="grp" data-area="${area.id}"><h3>${esc(area.name)} <span class="meta" style="font-family:inherit;font-size:15px">${items.length}</span></h3><p class="sub" style="margin-bottom:12px">${esc(area.blurb)}</p><div class="rows">${items
        .map((f) => {
          const s = current(f);
          const lc = lastChange(f);
          const done = s === 'shipped' || s === 'built';
          return `<article class="card row" data-status="${s}"><span class="box${done ? ' on' : ''}" aria-hidden="true">${done ? '✓' : ''}</span><div><div class="id">${f.id}${f.topic ? ` · ${esc(f.topic)}` : ''}${f.free === true ? ' · free stop' : ''}</div><h4>${esc(f.name)}</h4></div>${chip(s)}<p class="desc">${esc(f.description)}${f.note ? ` <i>${esc(f.note)}</i>` : ''}</p>${
            f.parts?.length ? `<div class="extra parts">${f.parts.map((p) => `<span class="st s-${p.status}"><i aria-hidden="true">${STATUSES[p.status].glyph}</i>${esc(p.name)}</span>`).join('')}</div>` : ''
          }<div class="extra"><span><b>Target:</b> ${esc(f.target)}</span><span><b>Last change:</b> ${lc.date}, ${esc(lc.note || STATUSES[lc.status].label)}</span>${f.spec ? `<span><b>Source:</b> ${esc(f.spec)}</span>` : ''}</div></article>`;
        })
        .join('')}</div></section>`,
    )
    .join('');

  const body = `
<header class="band"><div class="wrap">
  <div class="kicker"><span class="tag">Algoville feature checklist</span><span>Updated ${longDate(today)}</span></div>
  <div class="head">
    <div><h1>Every feature, and where it stands</h1><p class="lede">The record of everything Algoville has shipped, is building, and plans to build. ${all.length} features across ${data.areas.length} parts of the app. New features are added here after a grill-me session with John.</p></div>
    <div>${statusBar(all, current)}</div>
  </div>
  ${routeMap(current, 'The town today')}
</div></header>
<main class="band sec"><div class="wrap">
  <h2>The checklist</h2>
  <p class="sub">Tap a status to hide or show it. Releases: ${data.releases.map((r) => `<a href="../releases/release-${esc(r.version)}.html">${esc(r.version)} ${esc(r.name)}</a>`).join(', ')}.</p>
  <div class="filters" role="group" aria-label="Filter by status">${used.map((s) => `<button type="button" class="st s-${s}" aria-pressed="true" data-s="${s}"><i aria-hidden="true">${STATUSES[s].glyph}</i>${STATUSES[s].label}</button>`).join('')}</div>
  ${sections}
</div></main>
<footer class="band"><div class="wrap foot"><p>Generated from <code>docs/features/features.json</code> by <code>npm run features</code>. What each status means: ${ORDER.map((s) => `<b>${STATUSES[s].label}</b>: ${esc(STATUSES[s].means)}`).join(' ')}</p></div></footer>
<script>{
const hidden=new Set();
document.querySelectorAll('.filters button').forEach(b=>b.addEventListener('click',()=>{
  const s=b.dataset.s; if(hidden.has(s))hidden.delete(s); else hidden.add(s);
  b.setAttribute('aria-pressed',String(!hidden.has(s)));
  document.querySelectorAll('.row').forEach(r=>{r.hidden=hidden.has(r.dataset.status)});
  document.querySelectorAll('section.grp').forEach(g=>{g.hidden=![...g.querySelectorAll('.row')].some(r=>!r.hidden)});
}));
}</script>`;
  return page('Algoville Feature Checklist', body);
}

// ---------- write ----------

write('docs/features/CHECKLIST.md', buildMarkdown() + '\n');
write('docs/features/checklist.html', buildChecklistHtml());
for (const r of data.releases) write(`docs/releases/release-${r.version}.html`, buildReport(r));
