/* Locked In – læringsmiljø. Data gemmes lokalt og sendes (valgfrit) til et Google-ark. */
"use strict";
{
const C = window.LI_CONTENT, M = window.LI_MATH;
const TESTMODE = !!window.LI_TESTMODE;
const KEY = TESTMODE ? "lockedin-test" : "lockedin-v2";
const $ = s => document.querySelector(s);
const esc = x => String(x).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const pick = a => a[Math.floor(Math.random() * a.length)];
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const day = (d = new Date()) => d.toLocaleDateString("sv");
const COLORS = ["#ff6b4a", "#2aa3bd", "#8a5cf6", "#1d8a52"];

/* ---------------- state ---------------- */
let S;
try { S = JSON.parse(localStorage.getItem(KEY) || "null"); } catch (e) { S = null; }
if (!S) S = { pin: "", gurl: "", profiles: [], log: [], queue: [] };
const PTS0 = { s1: 10, s2: 15, s3: 25, svaer: 10, blok: 10, fejlfri: 15, dag: 25, streak: 10, streakMax: 7 };
const PT = () => Object.assign({}, PTS0, S.pts || {});
const save = () => { try { if (S.log.length > 8000) S.log = S.log.slice(-8000); localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
let P = null;      // aktiv profil
let RUN = null;    // aktiv blok
let VIEW = "who";

function newProfile(name, grade) {
  return { id: "p" + Date.now() + Math.floor(Math.random() * 1000), name, grade: grade >= 8 ? 8 : 6, xp: 0, coins: 0, streak: 0, best: 0, last: "", days: {}, badges: [], lv: {}, rec: {}, miss: {}, jk: [], maxCombo: 0, right: 0, fixed: 0, perfect: 0, blocksDone: 0,
    prizes: [{ n: "Ekstra skærmtid 1 time", c: 800, got: 0 }, { n: "Vælg aftensmad", c: 1500, got: 0 }, { n: "Biograftur", c: 5000, got: 0 }] };
}

/* ---------------- levels / streak ---------------- */
const LV = ["Rookie", "Warming up", "Locked in", "Cooking", "Head chef", "Main character", "Unstoppable", "GOAT"];
const title = l => LV[Math.min(l - 1, LV.length - 1)] + (l > LV.length ? " " + (l - LV.length + 1) : "");
function lvl(xp) { let l = 1, need = 150, acc = 0; while (xp >= acc + need) { acc += need; l++; need = Math.round(need * 1.25); } return { l, cur: xp - acc, need }; }
function alive(p) {
  if (!p.last) return false; if (p.last === day()) return true;
  const t = new Date(day() + "T12:00"); const x = new Date(p.last + "T12:00"); x.setDate(x.getDate() + 1);
  while (x < t) { const w = x.getDay(); if (w >= 1 && w <= 4) return false; x.setDate(x.getDate() + 1); }
  return true;
}
const MS = { 3: 50, 7: 100, 14: 200, 30: 500 };
const sbonus = n => { const t = PT(); return { base: Math.min(n, t.streakMax) * t.streak + t.dag, ms: MS[n] || 0 }; };
/* sværhedsgrad 1-3 stjerner pr. opgave – som pointfordeling til en prøve */
const MTIER = { plus: 1, minus: 1, gange: 2, div: 2, broek: 2, procent: 2, statistik: 2, areal: 2, ligning: 2, funktion: 3, pyth: 3, regnehist: 2, maal: 2 };
function stars(it) {
  if (it.subj === "matematik") { const k = it.skill.slice(3); let t = MTIER[k] || 2; if ((it.lv || 1) >= 4) t++; if (k === "gange") t = /^\d{2,} · \d{2,}/.test(it.q) ? 3 : (it.lv || 1) <= 2 ? 1 : 2; if (k === "div" && (it.lv || 1) <= 1) t = 1; return Math.min(3, t); }
  if (it.skill && it.skill.startsWith("da.gram.")) return /komma|genitiv|nogle/.test(it.skill) ? 3 : /ordklasse|tegn|stort|sammensat/.test(it.skill) ? 1 : 2;
  if (it.type === "mc") return it.skill === "da.laes.mellem" ? 3 : it.skill === "da.laes.viden" || it.subj === "samfundsfag" ? 2 : 1;
  if (it.skill === "en.grammatik" || it.skill === "de.verber") return /\s/.test(it.a) || it.a.length >= 7 ? 3 : 2;
  const L = String(it.a).length; return L >= 10 || /\s/.test(it.a) ? 3 : L >= 6 ? 2 : 1;
}
const ptsFor = it => { const t = PT(), lv = it.lv || getLv(it.skill) || 1; return Math.round(t["s" + stars(it)] * (1 + t.svaer / 100 * (lv - 1))); };

const BG = [
  { id: "first", n: "First lock-in", d: "Gennemfør første blok", c: p => p.blocksDone >= 1, col: "#2aa3bd" },
  { id: "day1", n: "Hele dagen", d: "Lav alle dagens blokke", c: p => Object.values(p.days).some(d => d.done), col: "#0f5c6e" },
  { id: "perf", n: "Let her cook", d: "Fejlfri blok", c: p => p.perfect >= 1, col: "#ffc83d" },
  { id: "c5", n: "Combo 5", d: "5 rigtige i træk", c: p => p.maxCombo >= 5, col: "#ff3d7f" },
  { id: "c10", n: "Fuldt locked in", d: "10 rigtige i træk", c: p => p.maxCombo >= 10, col: "#111827" },
  { id: "w100", n: "100 rigtige", d: "100 rigtige svar", c: p => p.right >= 100, col: "#ff6b4a" },
  { id: "w500", n: "500 rigtige", d: "500 rigtige svar", c: p => p.right >= 500, col: "#8a5cf6" },
  { id: "s3", n: "Streak 3", d: "3 dage i træk", c: p => p.best >= 3, col: "#ff8a5c" },
  { id: "s7", n: "Streak 7", d: "7 dage i træk", c: p => p.best >= 7, col: "#e5484d" },
  { id: "s14", n: "Streak 14", d: "14 dage i træk", c: p => p.best >= 14, col: "#b8326b" },
  { id: "fix", n: "Fejl-fikser", d: "Ret 25 svære opgaver", c: p => p.fixed >= 25, col: "#1d8a52" },
  { id: "l5", n: "Level 5", d: "Nå level 5", c: p => lvl(p.xp).l >= 5, col: "#d99a12" }
];

/* ---------------- speech ---------------- */
let voices = [];
const loadVoices = () => { try { voices = speechSynthesis.getVoices(); } catch (e) {} };
try { loadVoices(); speechSynthesis.onvoiceschanged = loadVoices; } catch (e) {}
function bestVoice(lang) {
  const pre = { da: "da", en: "en-gb", de: "de" }[lang] || lang;
  const c = voices.filter(v => (v.lang || "").toLowerCase().replace("_", "-").startsWith(pre));
  const pool = c.length ? c : voices.filter(v => (v.lang || "").toLowerCase().startsWith(lang));
  const score = v => (/premium/i.test(v.name) ? 30 : 0) + (/enhanced|forbedret|neural|natural/i.test(v.name) ? 20 : 0) + (/sara|daniel|anna|serena/i.test(v.name) ? 5 : 0) - (/compact|eloquence/i.test(v.name) ? 10 : 0);
  return pool.sort((a, b) => score(b) - score(a))[0] || null;
}
function sayOne(text, lang, rate) {
  return new Promise(res => {
    try {
      const u = new SpeechSynthesisUtterance(text); const v = bestVoice(lang);
      if (v) { u.voice = v; u.lang = v.lang; } else u.lang = lang;
      u.rate = rate || 0.85; u.onend = res; u.onerror = res; speechSynthesis.speak(u);
    } catch (e) { res(); }
  });
}
const wait = ms => new Promise(r => setTimeout(r, ms));
async function say(parts, lang, rate) {
  try { speechSynthesis.cancel(); } catch (e) {}
  const b = $("#spk"); b && b.classList.add("on");
  for (const p of parts) { await sayOne(p, lang, rate); await wait(450); }
  b && b.classList.remove("on");
}

/* ---------------- logging + Google-ark ---------------- */
function log(it, ok, ms, hint) {
  const e = { t: new Date().toISOString(), p: P.name, g: P.grade, s: it.subj, k: it.skill, i: String(it.key).slice(0, 80), ok: ok ? 1 : 0, ms, h: hint ? 1 : 0, lv: it.lv || 0 };
  S.log.push(e); S.queue.push(e); save();
}
async function flush() {
  if (TESTMODE) { S.queue = []; return; }
  if (!S.gurl || !S.queue.length || !navigator.onLine) return;
  const rows = S.queue.slice(0, 200);
  try {
    await fetch(S.gurl, { method: "POST", mode: "no-cors", headers: { "Content-Type": "text/plain;charset=utf-8" }, body: JSON.stringify({ rows }) });
    S.queue = S.queue.slice(rows.length); save();
  } catch (e) {}
}
setInterval(flush, 60000); window.addEventListener("online", flush);

/* ---------------- adaptiv sværhed ---------------- */
/* startniveau i matematik svarer til opgavearkene: 6. kl. starter på 2, 8. kl. på 3 */
const getLv = k => P.lv[k] || (k.startsWith("ma.") ? (P.grade === 8 ? 3 : 2) : 1);
function adapt(k, ok) {
  const r = (P.rec[k] = (P.rec[k] || []).concat(ok ? 1 : 0).slice(-6));
  if (r.length >= 6) {
    const s = r.reduce((a, b) => a + b, 0);
    if (s >= 5 && getLv(k) < 5) { P.lv[k] = getLv(k) + 1; P.rec[k] = []; return 1; }
    if (s <= 2 && getLv(k) > 1) { P.lv[k] = getLv(k) - 1; P.rec[k] = []; return -1; }
  }
  return 0;
}

/* ---------------- blokke ---------------- */
/* Fokus: dansk og matematik – som opgavearkene */
function dayPlan(p) { return ["stave", "gram", "regn", "blandet"]; }
const BL = { gram: ["Dansk · grammatik og tegnsætning", "10 opgaver – bøjning, ordklasser og komma"], stave: ["Dansk · stavning", "20 ord – hør og skriv"], regn: ["Matematik · regnearter", "4 plus, 4 minus, 4 gange, 4 division"], blandet: ["Matematik · blandet", "Brøk, mål, regnehistorier og geometri"], laes: ["Dansk · læsning", "Læs en tekst og svar på 4 spørgsmål"], mat: ["Matematik", "Regn på papir, skriv svaret"], mat2: ["Matematik ekstra", "Regn på papir, skriv svaret"], eng: ["Engelsk", "Gloser og grammatik"], tysk: ["Tysk", "Gloser og verber"], samf: ["Samfundsfag", "Fagbegreber"] };
const TIP = { gram: "Tryk på 💡 Vis reglen, hvis du er i tvivl. Brug IntoWords til oplæsning og ordforslag.", regn: "Stil op i kladdehæftet – plus, minus, gange og division (slikkepinden). Skriv kun facit her.", blandet: "Regn i kladdehæftet. Brug IntoWords til at få de lange opgaver læst op.", stave: "Brug IntoWords' ordforslag, mens du skriver – ligesom til prøven.", laes: "Få teksten læst op med IntoWords eller knappen 'Læs op'. Læs spørgsmålet, før du svarer.", mat: "Regn i dit kladdehæfte. Skriv kun facit her. Brug oplæsning på regnehistorierne.", mat2: "Regn i dit kladdehæfte. Skriv kun facit her.", eng: "Brug engelske ordforslag i IntoWords.", tysk: "Skift IntoWords til tysk, hvis du vil have ordforslag.", samf: "Få spørgsmålet læst op, hvis teksten er lang." };

function missFirst(list, keyf, n) {
  const hard = list.filter(x => (P.miss[keyf(x)] || 0) > 0);
  const out = shuffle(hard).slice(0, Math.min(3, n));
  for (const x of shuffle(list)) { if (out.length >= n) break; if (!out.includes(x)) out.push(x); }
  return out;
}
function mathItems(n, subj) {
  const sk = M.SKILLS[P.grade];
  const acc = k => { const l = S.log.filter(e => e.p === P.name && e.k === "ma." + k).slice(-10); return l.length ? l.reduce((a, e) => a + e.ok, 0) / l.length : 0.5; };
  const w = sk.map(k => ({ k, w: 1.5 - acc(k) }));
  const out = [];
  while (out.length < n) {
    let t = Math.random() * w.reduce((a, b) => a + b.w, 0), k = w[0].k;
    for (const x of w) { t -= x.w; if (t <= 0) { k = x.k; break; } }
    if (out.filter(o => o.skill === "ma." + k).length >= 2) continue;
    const lv = getLv("ma." + k), g = M.G[k](lv, Math.random, P.grade);
    out.push({ type: "num", subj: "matematik", skill: "ma." + k, lv, key: g.q, q: g.q, a: g.a, unit: g.unit, hint: g.hint, sk: M.NAMES[k] });
  }
  return out;
}
function makeBlock(kind) {
  const g = P.grade;
  if (kind === "stave") {
    const themes = C.STAVE[g], all = Object.entries(themes).flatMap(([id, t]) => t.w.map(w => ({ w, id, t: t.t })));
    return missFirst(all, x => x.w[0], 20).map(x => ({ type: "spell", subj: "dansk", skill: "da.stave." + x.id, sk: x.t, key: x.w[0], a: x.w[0], sent: x.w[1], lang: "da" }));
  }
  if (kind === "laes") {
    const seen = P.seenTexts || [], texts = C.LAES[g], t = texts.find(x => !seen.includes(x.id)) || pick(texts);
    P.seenTexts = seen.includes(t.id) ? [t.id] : seen.concat(t.id);
    return t.q.map((q, i) => ({ type: "mc", subj: "dansk", skill: "da.laes." + ["forforstaaelse", "staar", "mellem", "viden"][i], sk: q.k, key: t.id + "-" + i, passage: t, q: q.q, o: q.o, a: q.a, lang: "da" }));
  }
  if (kind === "mat" || kind === "mat2") return mathItems(6);
  if (kind === "gram") {
    return missFirst(C.GRAM[g], x => x.p || x.q, 10).map(x => x.t
      ? { type: "type", subj: "dansk", skill: "da.gram." + x.k, sk: C.GRAM_NAMES[x.k], key: x.p, prompt: `${esc(x.p).replace("___", "<u>&nbsp;&nbsp;?&nbsp;&nbsp;</u>")}<br><span class="tip">(${esc(x.h)})</span>`, a: x.a, lang: "da", hear: x.p.replace("___", "blank"), tip: C.GRAM_TIP[x.k] }
      : { type: "mc", subj: "dansk", skill: "da.gram." + x.k, sk: C.GRAM_NAMES[x.k], key: x.q + "|" + x.o[x.a], q: x.q, o: x.o, a: x.a, lang: "da", tip: C.GRAM_TIP[x.k] });
  }
  if (kind === "regn" || kind === "blandet") {
    const mk = (k, lvOverride) => { const lv = lvOverride || getLv("ma." + k), q = M.G[k](lv, Math.random, g); return { type: "num", subj: "matematik", skill: "ma." + k, lv, key: q.q, q: q.q, a: q.a, unit: q.unit, hint: q.hint, sol: q.sol, sk: M.NAMES[k] }; };
    if (kind === "regn") {
      const out = [];
      for (const k of ["plus", "minus", "gange", "div"]) for (let i = 0; i < 3; i++) out.push(mk(k));
      /* sidste gangestykke er altid et stort (fx 23 · 27 eller 28 · 347) */
      const R2 = (a, b) => a + Math.floor(Math.random() * (b - a + 1)), x = R2(13, 49), y = g === 8 ? R2(125, 899) : R2(13, 49);
      out[8] = { type: "num", subj: "matematik", skill: "ma.gange", lv: getLv("ma.gange"), key: `${x} · ${y}`, q: `${x} · ${y}`, a: x * y, sk: "Gange" };
      return out;
    }
    const ks = g === 8 ? ["broek", "procent", "maal", "ligning", pick(["funktion", "pyth"]), "regnehist", "areal", "statistik"] : ["broek", "broek", "maal", "maal", "regnehist", "regnehist", "areal", "statistik"];
    return ks.map(k => mk(k));
  }
  if (kind === "eng") {
    const v = missFirst(C.EN_VOCAB[g], x => x[1], 5).map(x => ({ type: "type", subj: "engelsk", skill: "en.gloser", sk: "Gloser", key: x[1], prompt: `Skriv på engelsk: <b>${esc(x[0])}</b>`, a: x[1], lang: "en", hear: x[1] }));
    const gr = missFirst(C.EN_GRAM[g], x => x[2], 3).map(x => ({ type: "type", subj: "engelsk", skill: "en.grammatik", sk: "Grammatik", key: x[2] + "|" + x[0], prompt: `${esc(x[0]).replace("___", "<u>&nbsp;&nbsp;?&nbsp;&nbsp;</u>")}<br><span class="tip">(${esc(x[1])})</span>`, a: x[2], lang: "en", hear: x[0].replace("___", "blank") }));
    return shuffle(v.concat(gr));
  }
  if (kind === "tysk") {
    const v = missFirst(C.DE_VOCAB[g], x => x[1], 5).map(x => ({ type: "type", subj: "tysk", skill: "de.gloser", sk: "Gloser", key: x[1], prompt: `Skriv på tysk: <b>${esc(x[0])}</b>`, a: x[1], lang: "de", hear: x[1], ci: true }));
    const vb = missFirst(C.DE_VERB[g], x => x[1], 3).map(x => ({ type: "type", subj: "tysk", skill: "de.verber", sk: "Verber", key: x[0], prompt: esc(x[0]).replace("___", "<u>&nbsp;&nbsp;?&nbsp;&nbsp;</u>"), a: x[1], lang: "de", hear: x[1] }));
    return shuffle(v.concat(vb));
  }
  if (kind === "samf") {
    return missFirst(C.SAMF, x => x.q, 6).map(x => ({ type: "mc", subj: "samfundsfag", skill: "sf." + x.tema.split(" ")[0].toLowerCase(), sk: x.tema, key: x.q, q: x.q, o: x.o, a: x.a, lang: "da" }));
  }
  return [];
}

/* ---------------- tjek af svar ---------------- */
const norm = s => String(s).trim().replace(/\s+/g, " ").replace(/[.!?]$/, "").toLowerCase();
function numOk(v, a) {
  if (typeof a === "string") return norm(v).replace(/[:,]/g, ".").replace(/^kl\.?\s*/, "") === a;
  let t = String(v).replace(/[−–—]/g, "-").replace(/\s/g, "").replace(/^[a-z]+=/i, "").replace(/[^\d.,\-]/g, "");
  const cands = [];
  if (t.includes(",")) cands.push(t.replace(/\./g, "").replace(",", "."));   // dansk: 1.250,5
  else { cands.push(t); cands.push(t.replace(/\./g, "")); }                   // 0.375 eller 1.440
  return cands.some(c => { const x = parseFloat(c); return isFinite(x) && /\d/.test(c) && Math.abs(x - a) < 0.011; });
}
function diff(a, b) {
  const n = a.length, m = b.length, D = Array.from({ length: n + 1 }, () => new Array(m + 1).fill(0));
  for (let i = n - 1; i >= 0; i--) for (let j = m - 1; j >= 0; j--) D[i][j] = a[i].toLowerCase() === b[j].toLowerCase() ? D[i + 1][j + 1] + 1 : Math.max(D[i + 1][j], D[i][j + 1]);
  if (D[0][0] < m / 2) return `<u>${esc(b)}</u>`;
  let i = 0, j = 0, o = "";
  while (i < n || j < m) {
    if (i < n && j < m && a[i].toLowerCase() === b[j].toLowerCase()) { o += esc(b[j]); i++; j++; }
    else if (j < m && (i >= n || D[i][j + 1] >= D[i + 1][j])) { o += `<u>${esc(b[j])}</u>`; j++; }
    else { o += `<s>${esc(a[i])}</s>`; i++; }
  }
  return o;
}
const fmt = a => typeof a === "number" ? String(+a.toFixed(3)).replace(".", ",") : a;

/* ---------------- UI ---------------- */
function top() {
  $("#hstats").hidden = !P;
  if (!P) { $("#sub").textContent = "Ordforslag og oplæsning er tilladt"; return; }
  const L = lvl(P.xp);
  $("#sub").textContent = `${P.name} · ${P.grade}. klasse`;
  $("#lvl").textContent = `Level ${L.l} · ${title(L.l)}`; $("#xpb").style.width = (L.cur / L.need * 100) + "%";
  $("#coins").textContent = P.coins; $("#streak").textContent = alive(P) ? P.streak : 0;
}
function toast(m) { const e = $("#toast"); e.textContent = m; e.hidden = false; clearTimeout(e._t); e._t = setTimeout(() => e.hidden = true, 3200); }
function confetti(k) { const c = ["#ff6b4a", "#ffc83d", "#2aa3bd", "#3fd18a", "#8a5cf6"]; for (let i = 0; i < k; i++) { const d = document.createElement("i"); d.className = "cf"; d.style.left = Math.random() * 100 + "vw"; d.style.background = c[i % c.length]; d.style.animationDelay = Math.random() * .4 + "s"; document.body.appendChild(d); setTimeout(() => d.remove(), 2200); } }
const app = () => $("#app");
let AC = null;
function chime(step) {
  if (S.sound === false) return;
  try {
    AC = AC || new (window.AudioContext || window.webkitAudioContext)();
    const base = 660 * Math.pow(2, Math.min(step || 0, 8) / 12), t = AC.currentTime;
    [0, 0.09].forEach((d, i) => { const o = AC.createOscillator(), g = AC.createGain(); o.type = "triangle"; o.frequency.value = base * (i ? 1.5 : 1); g.gain.setValueAtTime(0.0001, t + d); g.gain.exponentialRampToValueAtTime(0.25, t + d + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + d + 0.35); o.connect(g); g.connect(AC.destination); o.start(t + d); o.stop(t + d + 0.4); });
  } catch (e) {}
}
function flyCoins(n) {
  const from = ($("#ans") || $("#mc") || $("#fb")).getBoundingClientRect(), to = $("#coins").getBoundingClientRect();
  const pop = document.createElement("div"); pop.className = "pop"; pop.textContent = "+" + n;
  pop.style.left = (from.left + from.width / 2) + "px"; pop.style.top = (from.top - 10) + "px"; document.body.appendChild(pop); setTimeout(() => pop.remove(), 1300);
  const k = Math.min(8, 2 + Math.floor(n / 5));
  for (let i = 0; i < k; i++) {
    const c = document.createElement("div"); c.className = "fly coin";
    c.style.left = (from.left + from.width / 2 + (Math.random() - .5) * 120) + "px"; c.style.top = (from.top + from.height / 2) + "px";
    document.body.appendChild(c);
    setTimeout(() => { c.style.transform = `translate(${to.left - parseFloat(c.style.left)}px, ${to.top - parseFloat(c.style.top)}px) scale(.6)`; c.style.opacity = ".2"; }, 30 + i * 60);
    setTimeout(() => c.remove(), 900 + i * 60);
  }
  setTimeout(() => { const e = $("#coins"); if (P) e.textContent = P.coins; e.classList.remove("bump"); void e.offsetWidth; e.classList.add("bump"); }, 650);
}

/* --- første opsætning --- */
function vSetup() {
  P = null; top();
  app().innerHTML = `<div class="card"><h2 style="font-size:30px;margin-bottom:6px">Velkommen til Locked In</h2>
  <p class="tip">Første opsætning – laves af far eller mor. Navne gemmes kun på denne computer.</p>
  <div class="grid2" style="margin-top:14px">
   <div><h3>Barn 1</h3><div class="row"><label>Navn<input id="n1"></label><label>Klasse<select id="g1"><option value="6">6. klasse</option><option value="8">8. klasse</option></select></label></div></div>
   <div><h3>Barn 2</h3><div class="row"><label>Navn<input id="n2"></label><label>Klasse<select id="g2"><option value="6">6. klasse</option><option value="8" selected>8. klasse</option></select></label></div></div>
  </div>
  <div class="row" style="margin-top:14px"><label>Forældre-kode (4 cifre) til "Fars side"<input id="pin" inputmode="numeric" maxlength="6"></label></div>
  <div class="row" style="margin-top:18px"><button class="main" id="go">Gem og start</button></div></div>`;
  $("#go").onclick = () => {
    const n1 = $("#n1").value.trim(), n2 = $("#n2").value.trim(), pin = $("#pin").value.trim();
    if (!n1 || !pin) { toast("Skriv mindst ét navn og en kode."); return; }
    S.pin = pin; S.profiles = [newProfile(n1, +$("#g1").value)]; if (n2) S.profiles.push(newProfile(n2, +$("#g2").value));
    save(); vWho();
  };
}

/* --- vælg profil --- */
function vWho() {
  P = null; RUN = null; top();
  app().innerHTML = `<h2 style="font-size:clamp(28px,4vw,40px);margin:6px 0 18px">Hvem skal locke in?</h2>
  <div class="who">${S.profiles.map((p, i) => { const L = lvl(p.xp), d = p.days[day()]; return `<button class="pf" data-i="${i}"><div class="av" style="background:${COLORS[i % 4]}">${esc(p.name[0] || "?")}</div><h2>${esc(p.name)}</h2><div>Level ${L.l} · ${esc(title(L.l))}</div><div class="tip">Streak ${alive(p) ? p.streak : 0} · ${d && d.done ? "Dagens blokke klaret ✓" : d ? `${d.b.length} af ${dayPlan(p).length} blokke i dag` : "Ikke startet i dag"}</div></button>`; }).join("")}</div>
  <div class="row" style="margin-top:28px"><button class="ghost" id="far">Fars side</button></div>`;
  app().querySelectorAll(".pf").forEach(b => b.onclick = () => { P = S.profiles[+b.dataset.i]; vHome(); });
  $("#far").onclick = vPin;
}

/* --- profilens forside --- */
function vHome(tab) {
  RUN = null; top();
  const d = P.days[day()] || { b: [], done: false }, plan = dayPlan(P), nx = plan.findIndex((k, i) => !d.b.includes(i));
  const nxS = alive(P) ? P.streak + 1 : 1, b = sbonus(nxS);
  tab = tab || "dag";
  app().innerHTML = `<div class="tabs"><button class="ghost" data-t="dag" aria-pressed="${tab === "dag"}">I dag</button><button class="ghost" data-t="lvl" aria-pressed="${tab === "lvl"}">Level &amp; stickers</button><button class="ghost" data-t="pr" aria-pressed="${tab === "pr"}">Præmier</button><button class="ghost" id="sw" style="margin-left:auto">Skift person</button></div><div id="tb"></div>`;
  app().querySelectorAll("[data-t]").forEach(x => x.onclick = () => vHome(x.dataset.t));
  $("#sw").onclick = vWho;
  const tb = $("#tb");
  if (tab === "dag") {
    tb.innerHTML = `<div class="card"><h2 style="font-size:clamp(26px,3.5vw,34px)">${d.done ? `Dagens blokke er klaret, ${esc(P.name)}. Du cookede!` : `Klar til at locke in, ${esc(P.name)}?`}</h2>
     <p style="margin:8px 0 0">${d.done ? "Du kan tage en ekstra blok for flere mønter, hvis du vil." : d.b.length ? `Du har lavet ${d.b.length} af ${plan.length} blokke. Færdiggør dagen og få <b>+${b.base + b.ms} i streak-bonus</b>.` : `${plan.length} blokke, cirka 25 minutter. Lav dem alle i dag og få <b>+${b.base + b.ms} i streak-bonus</b>${b.ms ? " (milepæl!)" : ""}.`}</p>
     <div class="blocks">${plan.map((k, i) => `<div class="bl ${d.b.includes(i) ? "done" : i === nx ? "now" : ""}"><b>${BL[k][0]}</b><small>${d.b.includes(i) ? "Klaret ✓" : BL[k][1]}</small></div>`).join("")}</div>
     <div class="row">${nx >= 0 ? `<button class="hot" id="go">Lock in · ${BL[plan[nx]][0]}</button>` : `<button class="main" id="extra">Ekstra blok</button>`}</div></div>`;
    if (nx >= 0) $("#go").onclick = () => startBlock(plan[nx], nx); else $("#extra").onclick = () => startBlock(pick(["stave", "regn", "blandet"]), -1);
  } else if (tab === "lvl") {
    const L = lvl(P.xp); let acc = 0, need = 150; const out = [];
    for (let k = 1; k <= Math.max(8, L.l + 1); k++) { const st = k < L.l ? "got" : k === L.l ? "now" : ""; out.push(`<div class="lv ${st}"><small>Level ${k}${k > 1 ? ` · ${acc} XP` : ""}</small><b>${esc(title(k))}</b>${st === "now" ? `<small>${L.cur} / ${L.need} XP</small><div class="bar" style="background:var(--teal2)"><i style="width:${L.cur / L.need * 100}%;background:var(--coral)"></i></div>` : st === "got" ? "<small>Klaret ✓</small>" : `<small>+${25 * k} mønter</small>`}</div>`); acc += need; need = Math.round(need * 1.25); }
    tb.innerHTML = `<div class="card"><h2 style="font-size:26px;margin-bottom:12px">Din level-sti</h2><div class="lvls">${out.join("")}</div></div><div class="card"><h2 style="font-size:26px;margin-bottom:12px">Stickers</h2><div class="stickers">${BG.map(stk).join("")}</div></div>`;
  } else {
    tb.innerHTML = `<div class="card"><h2 style="font-size:26px;margin-bottom:8px">Præmiekisten</h2>${P.prizes.map((p, i) => `<div class="prize"><div><b>${esc(p.n)}</b>${p.got ? ` <span class="tip">· indløst ${p.got}×</span>` : ""}</div><div class="row"><span class="stat"><span class="coin"></span>${p.c}</span><button class="${P.coins >= p.c ? "main" : "ghost"}" data-p="${i}" ${P.coins >= p.c ? "" : "disabled"}>${P.coins >= p.c ? "Indløs" : "Mangler " + (p.c - P.coins)}</button></div></div>`).join("") || "<p>Ingen præmier endnu.</p>"}<p class="tip">Når du indløser, så vis skærmen til far eller mor.</p></div>`;
    tb.querySelectorAll("[data-p]").forEach(x => x.onclick = () => { const p = P.prizes[+x.dataset.p]; if (P.coins < p.c) return; P.coins -= p.c; p.got = (p.got || 0) + 1; save(); confetti(80); toast(`Indløst: ${p.n}! Vis skærmen til far eller mor.`); vHome("pr"); });
  }
}
function stk(b) { const got = P.badges.includes(b.id); return `<div class="st ${got ? "got" : ""}"><svg viewBox="0 0 64 64"><circle cx="32" cy="32" r="28" fill="${b.col}"/><circle cx="32" cy="32" r="21" fill="none" stroke="#fff" stroke-width="3" stroke-dasharray="4 5" opacity=".7"/><path d="M32 17l4.4 9 9.9 1.4-7.2 7 1.7 9.8L32 39.6l-8.8 4.6 1.7-9.8-7.2-7 9.9-1.4z" fill="#fff"/></svg><b>${esc(b.n)}</b><span>${esc(b.d)}</span></div>`; }

/* --- blok --- */
function startBlock(kind, idx) {
  const items = makeBlock(kind);
  if (!items.length) { toast("Ingen opgaver her endnu."); return; }
  RUN = { kind, idx, items, i: 0, res: [], combo: 0, coins: 0, xp0: P.xp, lvChanges: [] };
  app().innerHTML = `<div class="card center"><div class="lk">${esc(BL[kind][0]).toUpperCase()}</div><h2 style="font-size:30px;margin:8px 0">${esc(BL[kind][1])}</h2><p class="tip" style="max-width:560px;margin:8px auto 16px">💡 ${esc(TIP[kind])}</p><div class="row"><button class="hot" id="go">Lock in</button><button class="ghost" id="bk">Tilbage</button></div></div>`;
  $("#go").onclick = () => showItem(); $("#bk").onclick = () => vHome();
}
/* ---------- slikkepindsmetoden som tegning ---------- */
function lollipop(n, d, maxDec) {
  const rows = []; let r = 0, ip = "", dec = "";
  for (const dg of String(n).split("").map(Number)) {
    const cur = r * 10 + dg, q = Math.floor(cur / d), rest = cur - q * d;
    rows.push({ c: r || "", dg, q, note: q === 0 ? `${d} går 0 gange i ${cur}. Rest ${rest}` : `${cur} : ${d} = ${q}, rest ${rest}` });
    ip += q; r = rest;
  }
  if (r > 0 && maxDec) {
    rows.push({ comma: true });
    let k = 0;
    while (r > 0 && k < maxDec) { const cur = r * 10, q = Math.floor(cur / d), rest = cur - q * d; rows.push({ c: r, dg: 0, q, note: `Sæt et 0 på: ${cur} : ${d} = ${q}, rest ${rest}` }); dec += q; r = rest; k++; }
  }
  const res = String(+ip) + (dec ? "," + dec : "");
  const html = `<div class="lp"><div class="lp-c">${d}</div><div class="lp-rows">${rows.map(x => x.comma
    ? `<div class="lp-r"><span class="lp-l">,</span><span class="lp-q">,</span><span class="lp-n">Ingen flere cifre: sæt komma på begge sider</span></div>`
    : `<div class="lp-r"><span class="lp-l">${x.c !== "" ? `<sup>${x.c}</sup>` : ""}${x.dg}</span><span class="lp-q">${x.q}</span><span class="lp-n">${x.note}</span></div>`).join("")}</div></div>`;
  return { html, res };
}
const rnd = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
function exFraction(q) {
  const m = q.match(/(\d+)\/(\d+)/), used = m ? m[1] + "/" + m[2] : "";
  const pool = [[3, 8], [1, 4], [2, 5], [5, 8], [7, 20], [3, 4], [1, 8], [9, 20], [3, 5], [7, 8]].filter(([a, b]) => a + "/" + b !== used);
  return pool[Math.floor(Math.random() * pool.length)];
}


/* ---------- mål og enheder: trappe-tegning + eksempel med andre tal ---------- */
const dk = v => (+v.toFixed(4)).toLocaleString("da-DK", { maximumFractionDigits: 4 });
function exMaal(q, own) {
  const m = q.match(/Omregn: ([\d.,]+) (\S+) = \? (\S+)/); if (!m) return "";
  const v0 = +m[1].replace(/\./g, "").replace(",", "."), from = m[2], to = m[3];
  const pickV = list => { if (own) return v0; const l = list.filter(x => x !== v0); return l[Math.floor(Math.random() * l.length)]; };
  const ladders = [
    { u: ["km", "hm", "dam", "m", "dm", "cm", "mm"], f: 10 },
    { u: ["kg", "hg", "dag", "g"], f: 10 },
    { u: ["l", "dl", "cl", "ml"], f: 10 },
    { u: ["m²", "dm²", "cm²"], f: 100 }
  ];
  const L = ladders.find(x => x.u.includes(from) && x.u.includes(to));
  if (L) {
    const i = L.u.indexOf(from), j = L.u.indexOf(to), n = Math.abs(j - i), down = j > i, fac = L.f ** n;
    const v = down ? pickV([1.5, 2.4, 3.2, 0.6, 4.5, 2.25]) : pickV([350, 1200, 4500, 80, 2600, 750]);
    const res = down ? v * fac : v / fac;
    const lo = Math.min(i, j), hi = Math.max(i, j);
    const stairs = `<div class="tr">${L.u.map((u, k) => `<div class="tr-s${k === i ? " tr-from" : ""}${k === j ? " tr-to" : ""}${k > lo && k <= hi ? " tr-on" : ""}" style="margin-top:${k * 14}px">${u}</div>`).join("")}</div>`;
    const steps = Array(n).fill(L.f).join(" · ");
    return `<b>Mål-trappen</b> – hvert trin er ${L.f === 10 ? "10" : "100"} gange større/mindre${stairs}` +
      `<div class="tr-rule">Fra <b class="c-from">${from}</b> til <b class="c-to">${to}</b> er <b>${n} trin ${down ? "NED" : "OP"}</b>.<br>` +
      `${down ? "Ned ad trappen: <b>gang</b>" : "Op ad trappen: <b>divider</b>"} med ${n > 1 ? steps + " = " : ""}<b>${dk(fac)}</b></div>` +
      `<div class="tr-ex"><b>${own ? "Udregning" : "Eksempel"}:</b> ${dk(v)} ${from} ${down ? "·" : ":"} ${dk(fac)} = <b>${dk(res)} ${to}</b></div>`;
  }
  const simple = (rule, ex) => `<div class="tr-rule">${rule}</div><div class="tr-ex"><b>${own ? "Udregning" : "Eksempel"}:</b> ${ex}</div>`;
  if (from === "timer") { const v = pickV([2.5, 1.25, 3.5, 0.5]); return simple("1 time = <b>60 min</b>.<br>Fra timer til minutter: <b>gang med 60</b>", `${dk(v)} timer · 60 = <b>${dk(v * 60)} min</b>`); }
  if (from === "min") { const v = pickV([60, 180, 75, 210, 30]); return simple("1 time = <b>60 min</b>.<br>Fra minutter til timer: <b>divider med 60</b>", `${v} min : 60 = <b>${dk(v / 60)} timer</b>`); }
  if (from === "m/s") { const v = pickV([8, 12, 30, 4]); return simple("Fra m/s til km/t: <b>gang med 3,6</b>", `${v} m/s · 3,6 = <b>${dk(v * 3.6)} km/t</b>`); }
  if (from === "ton") { const v = pickV([1.5, 3.2, 0.25, 5]); return simple("1 ton = <b>1000 kg</b>. Gang med 1000", `${dk(v)} ton · 1000 = <b>${dk(v * 1000)} kg</b>`); }
  if (from === "dm³") { const v = pickV([4.5, 2, 0.6, 15]); return simple("1 dm³ er <b>præcis 1 liter</b>. Tallet bliver det samme!", `${dk(v)} dm³ = <b>${dk(v)} l</b>`); }
  if (from === "cm³") { const v = pickV([1500, 500, 3200, 250]); return simple("1 liter = <b>1000 cm³</b>.<br>Fra cm³ til liter: <b>divider med 1000</b>", `${v} cm³ : 1000 = <b>${dk(v / 1000)} l</b>`); }
  if (from === "m" && to === "km") { const v = pickV([3500, 600, 12000, 250]); return simple("1 km = <b>1000 m</b>.<br>Fra m til km: <b>divider med 1000</b>", `${dk(v)} m : 1000 = <b>${dk(v / 1000)} km</b>`); }
  return "";
}


/* ---------- opstilling af plus og minus (også decimaltal) ---------- */
const PLACE = ["Enere", "Tiere", "Hundreder", "Tusinder", "Titusinder", "Hundredtusinder", "Millioner"];
const DECP = ["Tiendedele", "Hundrededele", "Tusindedele"];
function rndLen(n, noZero) { let s = String(rnd(1, 9)); for (let i = 1; i < n; i++) s += noZero ? rnd(1, 9) : rnd(0, 9); return s; }
const pNum = s => +String(s).replace(/\./g, "").replace(",", ".");
/* lav to tal-strenge til samme antal decimaler */
function align(A, B) {
  const da = (A.split(",")[1] || "").length, db = (B.split(",")[1] || "").length, dd = Math.max(da, db);
  const pad = (s, d) => dd ? (s.includes(",") ? s : s + ",") + "0".repeat(dd - d) : s;
  return { A: pad(A, da), B: pad(B, db), dd };
}
function colGrid(rows, w) { return `<div class="cg" style="grid-template-columns:28px repeat(${w},30px)">${rows.join("")}</div>`; }
/* digits: array af celle-strenge (kan indeholde komma), w: bredde */
function cells(sign, digits, w, cls = "") { const pad = Array(Math.max(0, w - digits.length)).fill(""); return `<span class="cg-s ${cls}">${sign}</span>` + pad.concat(digits).map(d => `<span class="cg-d ${cls}">${d}</span>`).join(""); }
const placeName = (i, dd) => i < dd ? DECP[dd - 1 - i] : PLACE[i - dd];
/* indsæt komma-celle i et array af cifre (bagfra-tællende decimaler) */
const withComma = (arr, dd) => dd ? [...arr.slice(0, arr.length - dd), ",", ...arr.slice(arr.length - dd)] : arr;

function colPlus(A0, B0) {
  const { A, B, dd } = align(A0, B0), a = A.replace(",", ""), b = B.replace(",", "");
  const n = Math.max(a.length, b.length), RA = a.split("").reverse().map(Number), RB = b.split("").reverse().map(Number);
  const res = [], carry = Array(n + 1).fill(""), notes = []; let c = 0;
  for (let i = 0; i < n; i++) {
    const x = RA[i], y = RB[i], t = (x || 0) + (y || 0) + c, parts = [c ? "1" : "", x !== undefined ? x : "", y !== undefined ? y : ""].filter(v => v !== "");
    const nc = t >= 10 ? 1 : 0; res.push(t % 10);
    notes.push(`<b>${placeName(i, dd)}:</b> ${parts.join(" + ")} = ${t}${nc ? ` → skriv <b>${t % 10}</b>, <span class="cg-m">1 i mente</span>` : ` → skriv <b>${t}</b>`}`);
    if (nc) carry[i + 1] = "1"; c = nc;
  }
  if (c) { res.push(1); notes.push(`<b>${placeName(n, dd)}:</b> mente-1'eren skrives ned → <b>1</b>`); }
  const R = res.reverse().map(String), w = R.length + (dd ? 1 : 0);
  const cr = carry.slice(0, R.length).reverse();
  const rows = [cells("", withComma(cr, dd).map(x => x === "," ? "" : x), w, "cg-m"), cells("", withComma(a.split(""), dd), w), cells("+", withComma(b.split(""), dd), w, "cg-line"), cells("", withComma(R, dd), w, "cg-res")];
  if (dd) notes.unshift(`Kommaerne skal stå <b>under hinanden</b>. Fyld ud med 0, så begge tal har lige mange decimaler.`);
  return colGrid(rows, w) + `<div class="cg-notes">${notes.join("<br>")}</div>`;
}
function colMinus(A0, B0) {
  const { A, B, dd } = align(A0, B0), a = A.replace(",", ""), b = B.replace(",", "");
  const n = a.length, RA = a.split("").reverse().map(Number), RB = b.split("").reverse().map(Number);
  const lent = Array(n).fill(0), recv = Array(n).fill(0), res = [], notes = []; let br = 0;
  for (let i = 0; i < n; i++) {
    lent[i] = br; let x = RA[i] - br; const y = RB[i] || 0, has = RB[i] !== undefined;
    let pre = "";
    if (br) pre = RA[i] === 0 ? `0 skal give 1 væk, men har ingen → den låner selv. ` : `${RA[i]} er blevet til ${x} (vi lånte 1 væk). `;
    if (x < y || x < 0) {
      recv[i] = 1; br = 1; const v = x + 10;
      notes.push(x < 0
        ? `<b>${placeName(i, dd)}:</b> 0 skal give 1 væk, men har ingen → <span class="cg-m">den låner selv 1 fra ${placeName(i + 1, dd).toLowerCase()}ne</span>, bliver til 10, giver 1 videre og er nu 9: 9 − ${y} = <b>${9 - y}</b>`
        : `<b>${placeName(i, dd)}:</b> ${pre}${x} − ${y} går ikke → <span class="cg-m">lån 1 fra ${placeName(i + 1, dd).toLowerCase()}ne</span>: ${v} − ${y} = <b>${v - y}</b>`);
      res.push(v - y);
    } else {
      br = 0; res.push(x - y);
      notes.push(`<b>${placeName(i, dd)}:</b> ${pre}${has || lent[i] ? `${x} − ${y} = <b>${x - y}</b>` : `${x} → skriv <b>${x}</b>`}`);
    }
  }
  /* visning */
  const top = Array(n).fill(""), mid = a.split("").map(String);
  for (let i = 0; i < n; i++) {
    const pos = n - 1 - i, d = RA[i];
    if (lent[i]) { top[pos] = String(d - 1 + (recv[i] ? 10 : 0)); mid[pos] = `<s>${d}</s>`; }
    else if (recv[i]) mid[pos] = `<sup class="cg-m">1</sup>${d}`;
  }
  let R = res.reverse().map(String); while (R.length > dd + 1 && R[0] === "0") R.shift();
  const w = n + (dd ? 1 : 0);
  const rows = [cells("", withComma(top, dd).map(x => x === "," ? "" : x), w, "cg-m"), cells("", withComma(mid, dd), w), cells("−", withComma(b.split(""), dd), w, "cg-line"), cells("", withComma(R, dd), w, "cg-res")];
  if (dd) notes.unshift(`Kommaerne skal stå <b>under hinanden</b>. Fyld ud med 0, så begge tal har lige mange decimaler.`);
  return colGrid(rows, w) + `<div class="cg-notes">${notes.join("<br>")}</div>`;
}
const qNums = q => (q.match(/\d[\d.]*(?:,\d+)?/g) || []);
/* tilfældigt tal med samme form (cifre før/efter komma) */
function sameShape(s, noZero) { const [i, d] = s.split(","); return rndLen(i.length, noZero) + (d ? "," + rndLen(d.length, true).slice(0, d.length) : ""); }
function exPlus(q) {
  const [A0, B0] = qNums(q); let A, B, k = 0;
  do { A = sameShape(A0 || "478"); B = sameShape(B0 || "356"); k++; } while ((A === A0 || !/i mente/.test(colPlus(A, B))) && k < 200);
  return `<b>Eksempel: ${A} + ${B}</b> – stil op og start bagfra${colPlus(A, B)}`;
}
function exMinus(q) {
  const [A0, B0] = qNums(q); let A, B, k = 0;
  do { A = sameShape(A0 || "523", true); B = sameShape(B0 || "178"); k++; } while ((A === A0 || pNum(B) >= pNum(A) || !/lån 1/.test(colMinus(A, B))) && k < 300);
  return `<b>Eksempel: ${A} − ${B}</b> – stil op og start bagfra${colMinus(A, B)}`;
}

/* ---------- gange ---------- */
function mulSteps(X, Y) {
  const dx = (X.split(",")[1] || "").length, dy = (Y.split(",")[1] || "").length, d = dx + dy;
  const xi = +X.replace(",", ""), yi = +Y.replace(",", "");
  const [s, L] = String(xi).length <= String(yi).length ? [xi, yi] : [yi, xi];
  const sd = String(s).split("").map(Number), parts = sd.map((dg, i) => dg * 10 ** (sd.length - 1 - i)).filter(Boolean);
  let h;
  if (parts.length === 1) {
    const Ld = String(L).split("").map(Number), lp = Ld.map((dg, i) => dg * 10 ** (Ld.length - 1 - i)).filter(Boolean);
    h = `Del det store tal op: ${L} = ${lp.join(" + ")}<br>` + lp.map(p => `${s} · ${p} = ${s * p}`).join("<br>") + `<br>Læg sammen: ${lp.map(p => s * p).join(" + ")} = <b>${s * L}</b>`;
  } else {
    h = `Del ${s} op: ${parts.join(" + ")}<br>` + parts.map(p => `${L} · ${p} = ${L * p}${p >= 10 ? " (husk 0'et)" : ""}`).join("<br>") + `<br>Læg sammen: ${parts.map(p => L * p).join(" + ")} = <b>${s * L}</b>`;
  }
  if (d) { const r = dk(s * L / 10 ** d); h = `Regn først uden komma: ${xi} · ${yi}<br>` + h + `<br>Der er ${d} ciffer efter kommaet i opgaven → sæt kommaet ${d} plads${d > 1 ? "er" : ""} fra højre: <b>${r}</b>`; }
  return h;
}
function exGange(q) {
  const [X0, Y0] = qNums(q); let X, Y, k = 0;
  do { X = sameShape(X0 || "4"); Y = sameShape(Y0 || "368"); k++; } while (X === X0 && Y === Y0 && k < 50);
  return `<b>Eksempel: ${X} · ${Y}</b><br>${mulSteps(X, Y)}`;
}

/* ---------- ligninger: vægten ---------- */
const xs = (a) => a === 1 ? "x" : a + "x";
function ligHTML(a, b, c, d) {
  const x = (d - b) / (a - c), L = [];
  const eq0 = `${xs(a)}${b ? " + " + b : ""} = ${c ? xs(c) + " + " : ""}${d}`;
  L.push(`<div class="lg-eq">${eq0}</div>`);
  L.push(`<div class="lg-tip">Tænk på en vægt: det, du gør på den ene side, skal du også gøre på den anden.</div>`);
  let A = a, D = d, n = 1;
  if (c) { L.push(`<b>${n++}. Saml x'erne på venstre side</b> – træk <span class="lg-op">${xs(c)}</span> fra på begge sider:<div class="lg-eq">${xs(a)} + ${b} <span class="lg-op">− ${xs(c)}</span> = ${xs(c)} + ${d} <span class="lg-op">− ${xs(c)}</span><br>${xs(a - c)} + ${b} = ${d}</div>`); A = a - c; }
  if (b) { L.push(`<b>${n++}. Få x'erne til at stå alene</b> – træk <span class="lg-op">${b}</span> fra på begge sider:<div class="lg-eq">${xs(A)} + ${b} <span class="lg-op">− ${b}</span> = ${D} <span class="lg-op">− ${b}</span><br>${xs(A)} = ${D - b}</div>`); D = D - b; }
  if (A !== 1) L.push(`<b>${n++}. Find én x</b> – ${A}x betyder ${A} · x, så divider med <span class="lg-op">${A}</span> på begge sider:<div class="lg-eq">${A}x <span class="lg-op">: ${A}</span> = ${D} <span class="lg-op">: ${A}</span><br><b>x = ${x}</b></div>`);
  else L.push(`<div class="lg-eq"><b>x = ${x}</b></div>`);
  L.push(`<b>Tjek:</b> sæt ${x} ind: ${a === 1 ? x : a + " · " + x}${b ? " + " + b : ""} = ${a * x + b}${c ? ` og ${c === 1 ? x : c + " · " + x} + ${d} = ${c * x + d}` : ""} ✓`);
  return L.join("");
}
function ligParse(q) {
  let m = q.match(/(\d*)x \+ (\d+) = (\d*)x \+ (\d+)/); if (m) return [+(m[1] || 1), +m[2], +(m[3] || 1), +m[4]];
  m = q.match(/(\d*)x \+ (\d+) = (\d+)/); if (m) return [+(m[1] || 1), +m[2], 0, +m[3]];
  return null;
}
function exLigning(q) {
  const p = ligParse(q) || [3, 5, 0, 20]; let a, b, c, d, x, k = 0;
  do { x = rnd(2, 9); a = p[0] === 1 ? 1 : rnd(2, 7); b = rnd(2, 15); c = p[2] ? rnd(1, a - 1 || 1) : 0; if (p[2] && a < 2) a = 3; d = a * x + b - c * x; k++; } while ((a === p[0] && b === p[1]) && k < 50);
  return `<b>Eksempel</b>${ligHTML(a, b, c, d)}`;
}

/* ---------- løsning med opgavens EGNE tal (vises ved forkert svar) ---------- */
function solve(it) {
  const k = (it.skill || "").replace("ma.", ""), q = it.q || "", N = qNums(q);
  try {
    if (it.sol) return it.sol;
    if (k === "plus") return colPlus(N[0], N[1]);
    if (k === "minus") return colMinus(N[0], N[1]);
    if (k === "gange") return mulSteps(N[0], N[1]);
    if (k === "div") { const L = lollipop(+N[0], +N[1], 0); return `Slikkepinden: ${N[0]} : ${N[1]}${L.html}Svar: <b>${L.res}</b>. Tjek: ${L.res} · ${N[1]} = ${N[0]}`; }
    if (k === "ligning") { const p = ligParse(q); if (p) return ligHTML(...p); }
    if (k === "maal") { const h = exMaal(q, true); if (h) return h; }
    if (k === "broek") {
      let m = q.match(/(\d+)\/(\d+) (som decimaltal|i procent)/);
      if (m) { const n = +m[1], d = +m[2], L = lollipop(n, d, 4); return `Brøkstregen betyder divider: ${n} : ${d}${L.html}${n}/${d} = <b>${L.res}</b>${/procent/.test(q) ? ` → gang med 100 → <b>${dk(n / d * 100)} %</b>` : ""}`; }
      m = q.match(/(\d+)\/(\d+) af (\d+)/);
      if (m) { const n = +m[1], d = +m[2], x = +m[3]; return `Find først én del: ${x} : ${d} = ${x / d}<br>Så ${n} dele: ${x / d} · ${n} = <b>${dk(x / d * n)}</b>`; }
      m = q.match(/Skriv ([\d,]+) i procent/);
      if (m) return `Gang med 100 – kommaet flytter 2 pladser til højre: ${m[1]} · 100 = <b>${dk(pNum(m[1]) * 100)} %</b>`;
    }
  } catch (e) { }
  return "";
}

/* ---------- udregnede eksempler (samme type, ANDRE tal end opgaven) ---------- */
function example(it) {
  if (it.tip) return it.tip;
  const k = (it.skill || "").replace("ma.", ""), q = it.q || "";
  if (k === "broek" && /som decimaltal|i procent/.test(q) && /\d+\/\d+/.test(q)) {
    const [n, d] = exFraction(q), L = lollipop(n, d, 4), pct = String(+(n / d * 100).toFixed(2)).replace(".", ",");
    return `<b>Eksempel: ${n}/${d}</b> – brøkstregen betyder divider: ${n} : ${d}${L.html}${n}/${d} = <b>${L.res}</b>${/procent/.test(q) ? ` → gang med 100 → <b>${pct} %</b>` : ""}`;
  }
  if (k === "plus") return exPlus(q);
  if (k === "minus") return exMinus(q);
  if (k === "gange") return exGange(q);
  if (k === "ligning") return exLigning(q);
  if (k === "maal") { const h = exMaal(q); if (h) return h; }
  if (k === "div") {
    const m = q.match(/(\d+) : (\d+)/), d0 = m ? +m[2] : 4;
    let d, qq; do { d = d0 < 10 ? rnd(3, 9) : rnd(12, 29); qq = d0 < 10 ? rnd(112, 489) : rnd(14, 89); } while (d === d0);
    const L = lollipop(d * qq, d, 0);
    return `<b>Eksempel: ${d * qq} : ${d}</b> med slikkepinden${L.html}Svar: <b>${L.res}</b>${String(d * qq)[0] < d ? " (et 0 helt forrest skrives ikke)" : ""}. Tjek: ${L.res} · ${d} = ${d * qq}`;
  }
  const E = {
    plus: "Stil op med enerne under hinanden og start bagfra:<br>&nbsp;&nbsp;478<br>+ 356<br>= 834 &nbsp;(8+6=14 → skriv 4, husk 1)",
    minus: "Stil op og start bagfra. Er tallet for lille, så lån 1 fra nabopladsen:<br>&nbsp;&nbsp;523<br>− 178<br>= 345",
    gange: /^\d{2,} · \d{2,}/.test(q) ? "27 · 23:<br>1) 3 · 27 = 81<br>2) 20 · 27 = 540 (husk 0'et)<br>3) 81 + 540 = <b>621</b>" : "4 · 368: start bagfra med enerne.<br>4 · 8 = 32 → skriv 2, husk 3<br>4 · 6 = 24 + 3 = 27 → skriv 7, husk 2<br>4 · 3 = 12 + 2 = 14 → <b>1472</b>",
    div: "Slikkepinden – 584 : 4:<br>5 : 4 = 1, rest 1<br>18 : 4 = 4, rest 2<br>24 : 4 = 6, rest 0 → <b>146</b><br>Tjek: 146 · 4 = 584",
    broek: /som decimaltal/.test(q) ? "3/4 som decimaltal: tæller : nævner → 3 : 4 = <b>0,75</b> (eller forlæng: 3/4 = 75/100)" : /af \d/.test(q) ? (() => { const [n, d] = exFraction(q), x = d * rnd(3, 9); return `Hvad er ${n}/${d} af ${x}?<br>${x} : ${d} = ${x / d} (én ${d === 4 ? "fjerdedel" : "del"})<br>${x / d} · ${n} = <b>${x / d * n}</b>`; })() : /\d,\d+ i procent/.test(q) ? "0,35 i procent: gang med 100 → <b>35 %</b>" : "3/4 i procent: 3 : 4 = 0,75 → gang med 100 → <b>75 %</b>",
    procent: /sættes .* ned/.test(q) ? "600 kr. sat 25 % ned:<br>600 · 25 : 100 = 150 kr. (rabatten)<br>600 − 150 = <b>450 kr.</b>" : /stiger/.test(q) ? "Fra 500 kr. til 600 kr.:<br>stigning = 100 kr.<br>100 : 500 · 100 = <b>20 %</b>" : /moms/.test(q) ? "400 kr. uden moms:<br>400 · 1,25 = <b>500 kr.</b> (moms er 25 %)" : "20 % af 600 kr.:<br>600 · 20 : 100 = <b>120 kr.</b>",
    ligning: /x \+ \d+ = \d+$/.test(q) && !/\dx/.test(q) ? "x + 7 = 12<br>træk 7 fra på begge sider: x = 12 − 7 = <b>5</b>" : /= \d+x/.test(q) ? "5x + 3 = 2x + 12<br>træk 2x fra: 3x + 3 = 12<br>træk 3 fra: 3x = 9<br>divider med 3: <b>x = 3</b>" : "3x + 5 = 20<br>træk 5 fra: 3x = 15<br>divider med 3: <b>x = 5</b>",
    funktion: /hældning/.test(q) ? "Gennem (2, 5) og (4, 11):<br>a = (11 − 5) : (4 − 2) = 6 : 2 = <b>3</b>" : "f(x) = 3x − 2. Find f(4):<br>sæt 4 ind på x's plads: 3 · 4 − 2 = 12 − 2 = <b>10</b>",
    pyth: /hypotenusen \d/.test(q) ? "Hypotenuse 13 og katete 5:<br>b² = 13² − 5² = 169 − 25 = 144<br>b = √144 = <b>12</b>" : "Kateter 6 og 8:<br>c² = 6² + 8² = 36 + 64 = 100<br>c = √100 = <b>10</b>",
    statistik: /gennemsnit/.test(q) ? "Gennemsnit af 2, 4, 9:<br>læg sammen: 2 + 4 + 9 = 15<br>divider med antal: 15 : 3 = <b>5</b>" : /median/.test(q) ? "Median af 8, 1, 7, 3, 9:<br>sortér: 1, 3, 7, 8, 9<br>tallet i midten = <b>7</b>" : /typetal/.test(q) ? "Typetal = det tal, der står flest gange.<br>3, 5, 5, 8, 5, 2 → <b>5</b>" : "Variationsbredde = største − mindste.<br>3, 9, 4, 1 → 9 − 1 = <b>8</b>",
    areal: /rektangel/.test(q) ? "Rektangel 8 cm × 5 cm:<br>A = l · b = 8 · 5 = <b>40 cm²</b>" : /trekant/.test(q) ? "Trekant g = 10 cm, h = 6 cm:<br>A = ½ · g · h = 10 · 6 : 2 = <b>30 cm²</b>" : /cirkel/.test(q) ? "Cirkel r = 5 cm:<br>A = π · r · r = 3,14 · 5 · 5 = <b>78,5 cm²</b>" : "Kasse 4 × 3 × 2 cm:<br>V = l · b · h = 4 · 3 · 2 = <b>24 cm³</b>",
    maal: "Trappen: km – hm – dam – m – dm – cm – mm. Ned ad trappen: · 10 pr. trin, op: : 10.<br>Eksempler: 250 cm = 2,5 m · 1,5 kg = 1500 g · 500 ml = 0,5 l · 90 min = 1,5 timer · 1 m² = 10.000 cm² · 1 dm³ = 1 l · m/s · 3,6 = km/t",
    regnehist: "1) Læs og find spørgsmålet. 2) Streg tallene under. 3) Vælg regneart: i alt → plus, tilbage → minus, hver/stykket → gange, deles → division. 4) Regn. 5) Svar med enhed.<br>Eksempel: 3 bøger à 45 kr., betaler 200 kr. → 3 · 45 = 135 → 200 − 135 = <b>65 kr.</b>"
  };
  return E[k] || "";
}
function lkLabel() { return RUN.combo >= 3 ? `LOCKED IN · COMBO ×${RUN.combo}` : "LOCKED IN"; }
function showItem() {
  const it = RUN.items[RUN.i]; RUN.t0 = performance.now(); RUN.stage = "q"; RUN.hint = false; RUN.tries = 0;
  const dots = RUN.items.map((_, k) => `<b class="${k < RUN.i ? (RUN.res[k] ? "ok" : "no") : k === RUN.i ? "now" : ""}"></b>`).join("");
  let body = "";
  if (it.type === "spell") body = `<h2 style="font-size:22px">Lyt og skriv ordet</h2><button class="spk" id="spk" aria-label="Hør ordet"><svg width="60" height="60" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round"><path d="M4 9h4l5-4v14l-5-4H4z" fill="#fff"/><path d="M16 8.5a5 5 0 0 1 0 7"/><path d="M18.8 6a8.5 8.5 0 0 1 0 12"/></svg></button><div class="row" style="justify-content:center"><button class="ghost" id="slow">Langsomt</button><button class="ghost" id="word">Kun ordet</button></div>${inp("skriv her")}`;
  if (it.type === "type") body = `<div class="prompt">${it.prompt}</div>${it.skill.startsWith("da.gram") ? "" : `<div class="row" style="justify-content:center"><button class="ghost" id="hear">Hør svaret (hjælp)</button></div>`}${inp("skriv her")}`;
  if (it.type === "num") body = `<div class="tip">${esc(it.sk)}</div><div class="prompt">${esc(it.q)}</div><div class="paper">✏️ Regn på papir – skriv kun svaret${it.hint ? " · " + esc(it.hint) : ""}</div>${it.q.length > 45 ? `<div class="tip">🔊 Brug IntoWords til at få opgaven læst op</div>` : ""}<div class="row" style="justify-content:center">${["x =", "kl."].includes(it.unit) ? `<span class="unit">${esc(it.unit)}</span>` : ""}${inp("svar", "decimal")}${it.unit && !["x =", "kl."].includes(it.unit) ? `<span class="unit">${esc(it.unit)}</span>` : ""}</div>`;
  if (it.type === "mc") body = `${it.passage ? `<div class="passage"><h3>${esc(it.passage.title)}</h3>${esc(it.passage.text)}</div><div class="tip">🔊 Brug IntoWords til at få teksten læst op</div>` : ""}<div><div class="qk">${esc(it.sk)}</div><div class="prompt" style="font-size:clamp(20px,3vw,26px)">${esc(it.q)}</div></div><div class="mc" id="mc">${(it.order = shuffle(it.o.map((_, k) => k))).map(k => `<button data-k="${k}">${esc(it.o[k])}</button>`).join("")}</div>`;
  const st = stars(it), ex = example(it);
  const exb = ex ? `<div><button class="ghost" id="exb">💡 ${it.subj === "matematik" ? "Vis eksempel" : "Vis reglen"}</button><div class="exbox" id="exbox" hidden>${ex}</div></div>` : "";
  app().innerHTML = `<div class="card play"><div class="lk" id="lk">${lkLabel()}</div><div class="dots">${dots}</div><div class="stars" title="Sværhedsgrad"><span>${"★".repeat(st)}</span><i>${"★".repeat(3 - st)}</i> ${["", "Let", "Mellem", "Svær"][st]} · ${ptsFor(it)} point</div>${body}${exb}
   ${it.type !== "mc" ? `<div class="row" style="justify-content:center"><button class="main" id="chk">Tjek</button></div>` : ""}<div class="fb" id="fb" aria-live="polite"></div>
   <div class="row" style="justify-content:center"><button class="ghost" id="quit">Stop blokken</button></div></div>`;
  $("#quit").onclick = () => vHome();
  if ($("#exb")) $("#exb").onclick = () => { RUN.hint = true; $("#exbox").hidden = false; $("#exb").hidden = true; };
  if (it.type === "spell") { const p = [it.sent, it.a, it.a]; $("#spk").onclick = () => say(p, "da"); $("#slow").onclick = () => say([it.a], "da", 0.6); $("#word").onclick = () => say([it.a], "da"); setTimeout(() => RUN && RUN.items[RUN.i] === it && say(p, "da"), 300); }
  if (it.type === "type" && $("#hear")) $("#hear").onclick = () => { RUN.hint = true; say([it.hear], it.lang); };
  if (it.type === "mc") {
    $("#mc").onclick = e => { const b = e.target.closest("button[data-k]"); if (b && RUN.stage === "q") answerMC(+b.dataset.k); };
  } else {
    const a = $("#ans"); a.focus();
    a.addEventListener("keydown", e => { if (e.key === "Enter" && !e.isComposing) { e.preventDefault(); check(); } });
    $("#chk").onclick = check;
  }
}
const inp = (ph, mode) => `<input id="ans" class="ans" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="${ph}" ${mode ? `inputmode="${mode}"` : ""}>`;

function praise() { return RUN.combo >= 5 ? pick(["Let her cook!", "Hun cooker helt vildt!", "Fuldt locked in!"]) : RUN.combo >= 3 ? pick(["Du cooker!", "Locked in!", "Det sad!"]) : pick(["Du cooker!", "Det sad!", "Clean!", "Sådan!", "Ren cooking."]); }
function gotRight(it, first) {
  const ms = Math.round(performance.now() - RUN.t0), c0 = P.coins;
  if (first) {
    RUN.combo++; P.maxCombo = Math.max(P.maxCombo, RUN.combo);
    const cb = RUN.combo >= 3 ? RUN.combo - 1 : 0, g = ptsFor(it) + cb + ((P.miss[it.key] || 0) > 0 ? 5 : 0);
    if ((P.miss[it.key] || 0) > 0) { P.miss[it.key]--; P.fixed++; }
    RUN.res[RUN.i] = 1; RUN.coins += g; P.coins += g; P.xp += 15; P.right++;
    log(it, 1, ms, RUN.hint); const ch = adapt(it.skill, 1); if (ch) RUN.lvChanges.push([it.sk, ch]);
    $("#fb").innerHTML = `<div class="good">${esc(praise())} +${g}</div>${RUN.combo >= 3 ? `<div class="tip">Combo ×${RUN.combo} – bonus +${cb}</div>` : ""}`;
    confetti(12); chime(RUN.combo); flyCoins(g);
  } else { const h = Math.max(1, Math.round(ptsFor(it) / 2)); RUN.coins += h; P.coins += h; P.xp += 5; $("#fb").innerHTML = `<div class="good">Fikset. Stadig locked in. +${h}</div>`; chime(0); flyCoins(h); }
  $("#lk").textContent = lkLabel(); nextBtn(); save(); top(); $("#coins").textContent = c0;
}
function gotWrong(it) {
  const ms = Math.round(performance.now() - RUN.t0);
  RUN.res[RUN.i] = 0; RUN.combo = 0; P.miss[it.key] = (P.miss[it.key] || 0) + 2;
  log(it, 0, ms, RUN.hint); const ch = adapt(it.skill, 0); if (ch) RUN.lvChanges.push([it.sk, ch]);
  $("#lk").textContent = lkLabel(); save();
}
function nextBtn() {
  const last = RUN.i === RUN.items.length - 1; RUN.stage = "next";
  const c = $("#chk"); if (c) { c.textContent = last ? "Se resultat" : "Næste"; }
  else { $("#fb").insertAdjacentHTML("beforeend", `<div class="row" style="justify-content:center;margin-top:10px"><button class="main" id="chk">${last ? "Se resultat" : "Næste"}</button></div>`); $("#chk").onclick = check; }
  const a = $("#ans"); if (a) a.disabled = true;
  setTimeout(() => { const b = $("#chk"); b && b.focus(); }, 30);
}
function check() {
  const it = RUN.items[RUN.i];
  if (RUN.stage === "next") { RUN.i++; if (RUN.i >= RUN.items.length) finishBlock(); else showItem(); return; }
  const v = $("#ans").value; if (!v.trim()) { $("#ans").focus(); return; }
  if (it.type === "num") {
    if (numOk(v, it.a)) { gotRight(it, RUN.tries === 0); return; }
    gotWrong(it);
    const ex = $("#exbox"); if (ex) ex.style.display = "none"; const eb = $("#exb"); if (eb) eb.remove();
    const sol = solve(it);
    $("#fb").innerHTML = `<div class="wrong">Forkert – svaret er <b style="font-size:26px">${esc(fmt(it.a))}${it.unit && it.unit !== "x =" ? " " + esc(it.unit) : ""}</b></div>${sol ? `<div class="exbox sol"><b>Sådan regnes den:</b>${sol}</div>` : ""}`;
    nextBtn(); return;
  }
  const ok = norm(v) === norm(it.a);
  if (RUN.stage === "q") {
    if (ok) { gotRight(it, true); return; }
    gotWrong(it);
    $("#fb").innerHTML = `<div>Tæt på – lock in igen. Sådan staves det:</div><div class="w">${diff(v.trim(), it.a)}</div><div class="tip">Skriv det rigtigt én gang – så får du ${Math.max(1, Math.round(ptsFor(it) / 2))} mønter.</div>`;
    $("#ans").value = ""; RUN.stage = "copy"; $("#ans").focus();
  } else if (RUN.stage === "copy") {
    if (ok) gotRight(it, false); else { $("#ans").value = ""; $("#fb").querySelector(".tip").textContent = `Kig godt efter: ${it.a}`; }
  }
}
function answerMC(k) {
  const it = RUN.items[RUN.i], ok = k === it.a;
  $("#mc").querySelectorAll("button").forEach(b => { const kk = +b.dataset.k; if (kk === it.a) b.classList.add("ok"); else if (kk === k) b.classList.add("no"); b.disabled = true; });
  if (ok) gotRight(it, true); else { gotWrong(it); $("#fb").innerHTML = `<div>Ikke helt – det rigtige svar er markeret med grønt.</div>`; nextBtn(); }
}
function finishBlock() {
  const r = RUN.res.filter(Boolean).length, n = RUN.items.length;
  const T = PT(); P.blocksDone++; RUN.coins += T.blok; P.coins += T.blok;
  if (r === n) { P.perfect++; P.coins += T.fejlfri; RUN.coins += T.fejlfri; }
  const d = P.days[day()] = P.days[day()] || { b: [], done: false };
  if (RUN.idx >= 0 && !d.b.includes(RUN.idx)) d.b.push(RUN.idx);
  let sb = null;
  if (!d.done && d.b.length >= dayPlan(P).length) {
    d.done = true;
    if (P.last !== day()) { P.streak = alive(P) ? P.streak + 1 : 1; P.best = Math.max(P.best, P.streak); P.last = day(); }
    const b = sbonus(P.streak); sb = b; P.coins += b.base + b.ms; RUN.coins += b.base + b.ms;
  }
  const l0 = lvl(RUN.xp0).l, l1 = lvl(P.xp).l; let lb = 0; for (let k = l0 + 1; k <= l1; k++) lb += 25 * k; if (lb) { P.coins += lb; RUN.coins += lb; }
  const nb = BG.filter(b => !P.badges.includes(b.id) && b.c(P)); nb.forEach(b => P.badges.push(b.id));
  let u = P.jk || []; if (u.length >= C.JOKES.length) u = []; const free = C.JOKES.map((_, i) => i).filter(i => !u.includes(i)), ji = pick(free); u.push(ji); P.jk = u; const jk = C.JOKES[ji];
  save(); top(); flush();
  app().innerHTML = `<div class="card play"><h2 style="font-size:clamp(28px,4.5vw,42px)">${r === n ? "Fejlfrit. Hun cookede!" : r >= n * 0.7 ? "Du cookede!" : "Godt locked in – næste gang cooker du"}</h2>
   <p style="font-size:21px;margin:0">${r} af ${n} rigtige i første forsøg</p>
   <div class="row stat" style="font-size:26px;justify-content:center"><div class="coin"></div>+${RUN.coins} mønter</div>
   ${RUN.lvChanges.filter(x => x[1] > 0).length ? `<p class="tip" style="margin:0">Sværere niveau låst op i: ${esc([...new Set(RUN.lvChanges.filter(x => x[1] > 0).map(x => x[0]))].join(", "))} 🔓</p>` : ""}
   ${sb ? `<div class="f" style="font-size:22px;color:var(--coral)">Alle dagens blokke klaret! Streak dag ${P.streak}: +${sb.base} i streak-bonus${sb.ms ? ` · MILEPÆL +${sb.ms}!` : ""}</div>` : ""}
   ${l1 > l0 ? `<div class="lu"><b>LEVEL UP!</b>Du er nu level ${l1}: ${esc(title(l1))} · +${lb} mønter</div>` : ""}
   ${nb.length ? `<div><p class="f" style="font-size:22px;margin:6px 0">Ny sticker!</p><div class="stickers" style="max-width:${nb.length * 160}px;margin:0 auto">${nb.map(stk).join("")}</div></div>` : ""}
   <div class="joke"><div class="f" style="font-size:15px;color:var(--teal)">${jk[2] ? "ENGLISH JOKE" : "DAGENS JOKE"}</div><div class="q">${esc(jk[0])}</div><button class="ghost" id="pl" style="background:#fff">${jk[2] ? "Show the punchline" : "Se pointen"}</button><div class="a" id="pa" hidden>${esc(jk[1])}</div></div>
   <div class="row" style="justify-content:center"><button class="main" id="hm">Videre</button></div></div>`;
  if (r === n || sb || l1 > l0 || nb.length) confetti(70);
  $("#pl").onclick = () => { $("#pa").hidden = false; $("#pl").hidden = true; };
  $("#hm").onclick = () => vHome();
  RUN = null;
}

/* --- Fars side --- */
function vPin() {
  P = null; top();
  app().innerHTML = `<div class="card" style="max-width:420px;margin:0 auto"><h2 style="font-size:26px">Fars side</h2><p class="tip">Skriv forældre-koden.</p><div class="row"><input id="pin" inputmode="numeric" type="password" style="width:140px"><button class="main" id="ok">Åbn</button><button class="ghost" id="bk">Tilbage</button></div></div>`;
  const go = () => { if ($("#pin").value === S.pin) vFar(); else toast("Forkert kode."); };
  $("#ok").onclick = go; $("#pin").addEventListener("keydown", e => e.key === "Enter" && go()); $("#bk").onclick = vWho; $("#pin").focus();
}
function median(a) { if (!a.length) return 0; const s = a.slice().sort((x, y) => x - y); return s[Math.floor(s.length / 2)]; }
function statsFor(p) {
  const now = Date.now(), d14 = 14 * 864e5, L = S.log.filter(e => e.p === p.name);
  const rows = {};
  for (const e of L) { const k = e.k; (rows[k] = rows[k] || { s: e.s, k, all: [], a: [], b: [] }).all.push(e); const age = now - Date.parse(e.t); if (age < d14) rows[k].a.push(e); else if (age < 2 * d14) rows[k].b.push(e); }
  const pct = l => l.length ? Math.round(l.reduce((x, e) => x + e.ok, 0) / l.length * 100) : null;
  return Object.values(rows).sort((x, y) => (x.s + x.k).localeCompare(y.s + y.k)).map(r => ({ s: r.s, k: r.k, n: r.all.length, now: pct(r.a), prev: pct(r.b), t: Math.round(median(r.a.map(e => e.ms)) / 1000), lv: p.lv[r.k] || 1 }));
}
function weekly(p, subj) {
  const L = S.log.filter(e => e.p === p.name && e.s === subj); if (!L.length) return "";
  const t0 = Date.parse(L[0].t), wk = {}; for (const e of L) { const w = Math.floor((Date.parse(e.t) - t0) / (7 * 864e5)); (wk[w] = wk[w] || []).push(e.ok); }
  const ks = Object.keys(wk).map(Number).sort((a, b) => a - b), v = ks.map(k => wk[k].reduce((a, b) => a + b, 0) / wk[k].length);
  if (v.length < 2) return "";
  const pts = v.map((y, i) => `${(i / (v.length - 1)) * 116 + 2},${26 - y * 24}`).join(" ");
  return `<svg class="spark" viewBox="0 0 120 28"><polyline points="${pts}" fill="none" stroke="#0f5c6e" stroke-width="2"/></svg>`;
}
const NICE = k => { const [s, ...r] = k.split("."); const x = r.join("."); return ({ ma: M.NAMES[x], "da": { "stave.hv": "Stumme bogstaver", "stave.dk": "Dobbelt konsonant", "stave.nr": "Nutid/datid", "stave.jul": "Juleord", "stave.hverdag": "Hverdagsord", "stave.ig": "-ig/-lig", "stave.fag": "Fagord", "stave.endelser": "Endelser", "laes.forforstaaelse": "Læsning: tænk over", "laes.staar": "Læsning: står der", "laes.mellem": "Læsning: mellem linjerne", "laes.viden": "Læsning: egen viden" }[x], en: { gloser: "Gloser", grammatik: "Grammatik" }[x], de: { gloser: "Gloser", verber: "Verber" }[x] }[s]) || x; };
function vFar() {
  P = null; top();
  const prof = S.profiles.map((p, i) => {
    const st = statsFor(p), subs = [...new Set(st.map(r => r.s))];
    const today = S.log.filter(e => e.p === p.name && e.t.slice(0, 10) === new Date().toISOString().slice(0, 10));
    return `<div class="card"><div class="row"><h2 style="font-size:28px;margin-right:auto">${esc(p.name)} <span class="tip">${p.grade}. klasse · level ${lvl(p.xp).l} · streak ${alive(p) ? p.streak : 0} · ${p.coins} mønter</span></h2></div>
     <p class="tip">I dag: ${today.length} opgaver, ${today.length ? Math.round(today.reduce((a, e) => a + e.ok, 0) / today.length * 100) : 0} % rigtige. I alt ${S.log.filter(e => e.p === p.name).length} opgaver.</p>
     ${subs.length ? `<div class="row" style="gap:18px;margin:8px 0">${subs.map(s => `<div><div class="tip">${esc(s)} (uge for uge)</div>${weekly(p, s) || '<span class="tip">for lidt data</span>'}</div>`).join("")}</div>
     <table><tr><th>Fag</th><th>Færdighed</th><th class="n">Niveau</th><th class="n">Opgaver</th><th class="n">Rigtige (14 dage)</th><th class="n">Udvikling</th><th class="n">Median tid</th></tr>
     ${st.map(r => `<tr><td>${esc(r.s)}</td><td>${esc(NICE(r.k))}</td><td class="n">${r.lv}/5</td><td class="n">${r.n}</td><td class="n">${r.now == null ? "–" : r.now + " %"}</td><td class="n">${r.prev == null || r.now == null ? "–" : r.now > r.prev ? `<span class="up">▲ ${r.now - r.prev}</span>` : r.now < r.prev ? `<span class="down">▼ ${r.prev - r.now}</span>` : "="}</td><td class="n">${r.t ? r.t + " sek." : "–"}</td></tr>`).join("")}</table>` : `<p>Ingen data endnu.</p>`}
     <details style="margin-top:14px"><summary>Rediger ${esc(p.name)}: navn, klasse og præmier</summary>
      <div class="row" style="margin-top:10px"><label>Navn<input data-n="${i}" value="${esc(p.name)}"></label><label>Klasse<select data-g="${i}"><option value="6" ${p.grade === 6 ? "selected" : ""}>6. klasse</option><option value="8" ${p.grade === 8 ? "selected" : ""}>8. klasse</option></select></label></div>
      <label style="margin-top:10px">Præmier – én pr. linje: navn; mønter<textarea data-pr="${i}" rows="4">${esc(p.prizes.map(x => x.n + "; " + x.c).join("\n"))}</textarea></label>
      <div class="row" style="margin-top:10px"><button class="main" data-sv="${i}">Gem</button></div></details></div>`;
  }).join("");
  app().innerHTML = `<div class="row" style="margin-bottom:14px"><h2 style="font-size:32px;margin-right:auto">Fars side</h2><button class="ghost" id="bk">Tilbage</button></div>${prof}
   <div class="card"><h3 style="font-size:22px">Pointsystem</h3><p class="tip">Gælder for begge børn. Mønterne bruges i præmiekisten.</p>
    <div class="grid2" style="gap:12px">
     <label>★ Let opgave – mønter<input type="number" min="0" id="p_s1" value="${PT().s1}"></label>
     <label>★★ Mellem opgave – mønter<input type="number" min="0" id="p_s2" value="${PT().s2}"></label>
     <label>★★★ Svær opgave – mønter<input type="number" min="0" id="p_s3" value="${PT().s3}"></label>
     <label>Ekstra pr. niveau, barnet er rykket op (%)<input type="number" min="0" id="p_svaer" value="${PT().svaer}"></label>
     <label>Bonus for en færdig blok<input type="number" min="0" id="p_blok" value="${PT().blok}"></label>
     <label>Ekstra bonus for en fejlfri blok<input type="number" min="0" id="p_fejlfri" value="${PT().fejlfri}"></label>
     <label>Bonus for at klare hele dagen<input type="number" min="0" id="p_dag" value="${PT().dag}"></label>
     <label>Streak-bonus pr. dag i træk<input type="number" min="0" id="p_streak" value="${PT().streak}"></label>
     <label>Streak-bonus stiger op til dag nr.<input type="number" min="1" id="p_streakMax" value="${PT().streakMax}"></label>
    </div>
    <p class="tip" id="p_ex" style="margin-top:12px"></p>
    <label style="display:flex;gap:8px;align-items:center;margin:4px 0 12px;color:var(--ink)"><input type="checkbox" id="p_snd" ${S.sound === false ? "" : "checked"} style="width:22px;height:22px"> Lyd ved rigtige svar</label>
    <div class="row"><button class="main" id="p_sv">Gem pointsystem</button><button class="ghost" id="p_rs">Standard</button></div></div>
   <div class="card"><h3 style="font-size:22px">Google-ark</h3><p class="tip">Alle svar sendes automatisk hertil, så Claude kan følge udviklingen. ${S.queue.length} svar venter på at blive sendt.</p>
    <div class="row"><input id="gurl" style="flex:1;min-width:260px" placeholder="https://script.google.com/macros/s/…/exec" value="${esc(S.gurl)}"><button class="main" id="gsv">Gem</button><button class="ghost" id="gsend">Send nu</button></div></div>
   <div class="card"><h3 style="font-size:22px">Andet</h3><div class="row"><button class="ghost" id="addp">Tilføj barn</button><button class="ghost" id="csv">Kopiér alle data (CSV)</button><button class="ghost" id="chpin">Skift kode</button></div></div>`;
  $("#bk").onclick = vWho;
  app().querySelectorAll("[data-sv]").forEach(b => b.onclick = () => {
    const i = +b.dataset.sv, p = S.profiles[i], old = p.name, nn = app().querySelector(`[data-n="${i}"]`).value.trim() || old;
    if (nn !== old) S.log.forEach(e => { if (e.p === old) e.p = nn; });
    p.name = nn; p.grade = +app().querySelector(`[data-g="${i}"]`).value;
    p.prizes = app().querySelector(`[data-pr="${i}"]`).value.split("\n").map(l => l.split(";")).filter(x => x[0] && x[0].trim()).map(([n, c]) => ({ n: n.trim(), c: Math.max(1, parseInt(c) || 100), got: (p.prizes.find(o => o.n === n.trim()) || {}).got || 0 }));
    save(); toast("Gemt."); vFar();
  });
  const pIds = Object.keys(PTS0);
  const readP = () => { const o = {}; pIds.forEach(k => { const v = parseInt($("#p_" + k).value); o[k] = isFinite(v) && v >= 0 ? v : PTS0[k]; }); o.streakMax = Math.max(1, o.streakMax); return o; };
  const ex = () => { const o = readP(), r = (s, lv) => Math.round(o["s" + s] * (1 + o.svaer / 100 * (lv - 1))); const day = 8 * (r(1, 2) + r(2, 2) + r(3, 2)) + 4 * o.blok + o.dag + Math.min(3, o.streakMax) * o.streak; $("#p_ex").textContent = `På niveau 1: let ${r(1, 1)}, mellem ${r(2, 1)}, svær ${r(3, 1)} mønter. På niveau 3: let ${r(1, 3)}, mellem ${r(2, 3)}, svær ${r(3, 3)}. En god dag (24 rigtige, blandet sværhed, niveau 2, 3 dages streak) giver ca. ${day} mønter.`; };
  pIds.forEach(k => $("#p_" + k).addEventListener("input", ex)); ex();
  $("#p_sv").onclick = () => { S.pts = readP(); S.sound = $("#p_snd").checked; save(); toast("Pointsystem gemt."); };
  $("#p_rs").onclick = () => { delete S.pts; save(); toast("Standard gendannet."); vFar(); };
  $("#gsv").onclick = () => { S.gurl = $("#gurl").value.trim(); save(); toast("Gemt."); flush(); };
  $("#gsend").onclick = async () => { S.gurl = $("#gurl").value.trim(); save(); if (!S.queue.length) { S.queue.push({ t: new Date().toISOString(), p: "TEST", g: 0, s: "test", k: "test", i: "forbindelsestest", ok: 1, ms: 0, h: 0, lv: 0 }); } await flush(); toast("Sendt – tjek arket."); vFar(); };
  $("#addp").onclick = () => { S.profiles.push(newProfile("Nyt barn", 6)); save(); vFar(); };
  $("#chpin").onclick = () => { if ($("#np")) return; $("#chpin").insertAdjacentHTML("afterend", `<input id="np" inputmode="numeric" placeholder="ny kode" style="width:120px"><button class="main" id="npok">Gem kode</button>`); $("#npok").onclick = () => { const v2 = $("#np").value.trim(); if (v2) { S.pin = v2; save(); toast("Kode skiftet."); } }; };
  $("#csv").onclick = async () => { const h = "tid,navn,klasse,fag,færdighed,opgave,rigtig,ms,hjælp,niveau"; const csv = [h].concat(S.log.map(e => [e.t, e.p, e.g, e.s, e.k, JSON.stringify(e.i), e.ok, e.ms, e.h, e.lv].join(","))).join("\n"); try { await navigator.clipboard.writeText(csv); toast("Kopieret."); } catch (e) { toast("Kunne ikke kopiere."); } };
}

/* testkrog (bruges kun af automatiske tests) */
window.__LI_TEST = { solve, example, fmt, start: (i, k) => { P = S.profiles[i]; top(); startBlock(k, -1); }, numOk, norm, stars, ptsFor: it => ptsFor(it), cur: () => RUN && RUN.items[RUN.i], state: () => S, alive, dayPlan, lvl };

/* ---------------- start ---------------- */
if (!TESTMODE && "serviceWorker" in navigator && location.protocol === "https:") navigator.serviceWorker.register("sw.js").catch(() => {});
if (TESTMODE && !S.profiles.length) { S.pin = "0000"; S.profiles = [newProfile("Test 6. kl.", 6), newProfile("Test 8. kl.", 8)]; save(); }
if (!S.profiles.length) vSetup(); else vWho();
flush();
}
