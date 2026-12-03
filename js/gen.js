/* Locked In – matematikopgaver. Hver generator: (lv 1-5, rnd) => {q, a, unit?, hint?} */
"use strict";
window.LI_MATH = (function () {
  const R = (r, a, b) => { a = Math.ceil(a); b = Math.floor(b); return a + Math.floor(r() * (b - a + 1)); };
  const P = (r, arr) => arr[Math.floor(r() * arr.length)];
  const f = x => { const s = (Math.round(x * 1000) / 1000).toString(); return s.replace(".", ","); };

  const G = {
    /* fælles grundregning */
    plus(lv, r, g) {
      if (g === 8 && lv >= 3) { const a = R(r, 100, 9999) / 10, b = R(r, 100, 99999) / 100; return { q: `${f(a)} + ${f(b)}`, a: +(a + b).toFixed(2) }; }
      const m = [0, 999, 4999, 9999, 49999, 99999][lv]; const a = R(r, m / 10, m), b = R(r, m / 20, m); return { q: `${a} + ${b}`, a: a + b };
    },
    minus(lv, r, g) {
      if (g === 8 && lv >= 3) { const a = R(r, 2000, 99999) / 100, b = R(r, 100, Math.floor(a * 100) - 50) / 100; return { q: `${f(a)} − ${f(b)}`, a: +(a - b).toFixed(2) }; }
      const m = [0, 999, 4999, 9999, 49999, 99999][lv]; const a = R(r, m / 5, m), b = R(r, m / 20, a * 0.85); return { q: `${a} − ${b}`, a: a - b };
    },
    gange(lv, r, g) {
      const t = P(r, [1, 1, 2]);
      if (lv <= 2 && t === 1) { const b = R(r, 2, lv === 1 ? 5 : 9), a = R(r, 12, lv === 1 ? 99 : 499); return { q: `${b} · ${a}`, a: a * b }; }
      if (lv <= 2) { const a = R(r, 11, 19), b = R(r, 11, 29); return { q: `${a} · ${b}`, a: a * b }; }
      if (lv === 3) { const b = R(r, 3, 9), a = R(r, 124, 989); return P(r, [0, 1]) ? { q: `${b} · ${a}`, a: a * b } : (() => { const x = R(r, 13, 49), y = R(r, 13, 49); return { q: `${x} · ${y}`, a: x * y }; })(); }
      if (g === 8 && lv >= 4 && P(r, [0, 1])) { const b = R(r, 3, 9), a = R(r, 105, 999) / 10; return { q: `${b} · ${f(a)}`, a: +(a * b).toFixed(2) }; }
      const x = R(r, 14, 89), y = R(r, 125, lv === 5 ? 999 : 499); return { q: `${x} · ${y}`, a: x * y };
    },
    div(lv, r) {
      let d, q;
      if (lv === 1) { d = R(r, 2, 5); q = R(r, 11, 49); }
      else if (lv === 2) { d = R(r, 3, 9); q = R(r, 25, 199); }
      else if (lv === 3) { d = R(r, 3, 9); q = R(r, 112, 1999); }
      else if (lv === 4) { d = R(r, 11, 25); q = R(r, 12, 99); }
      else { d = R(r, 12, 48); q = R(r, 21, 499); }
      return { q: `${d * q} : ${d}`, a: q, hint: "Slikkepindsmetoden" };
    },
    broek(lv, r, g) {
      const easy = [[1, 2], [1, 4], [3, 4], [1, 5], [2, 5], [1, 10], [3, 10], [7, 10]], hard = [[3, 8], [5, 8], [7, 20], [9, 20], [3, 25], [11, 25], [1, 8], [17, 50]];
      const t = R(r, 0, lv >= 3 ? 3 : 1);
      const [n, d] = P(r, lv >= 3 ? hard : easy);
      if (t === 0) return { q: `Skriv ${n}/${d} som decimaltal`, a: +(n / d).toFixed(4) };
      if (t === 1) return { q: `Skriv ${n}/${d} i procent`, a: +(n / d * 100).toFixed(2), unit: "%" };
      if (t === 2) { const x = d * R(r, 2, 12); return { q: `Hvad er ${n}/${d} af ${x}?`, a: n * x / d }; }
      const p = P(r, [0.25, 0.4, 0.75, 0.6, 0.35, 0.125]); return { q: `Skriv ${f(p)} i procent`, a: +(p * 100).toFixed(2), unit: "%" };
    },
    procent(lv, r, g) {
      const t = R(r, 0, g === 8 ? 3 : 1);
      if (t === 0) { const p = P(r, lv < 3 ? [10, 25, 50] : [15, 20, 30, 35, 40]), x = P(r, [200, 400, 600, 800, 1200, 1500]); return { q: `Hvad er ${p} % af ${x} kr.?`, a: x * p / 100, unit: "kr.", sol: `Find først 1 %: ${x} : 100 = ${f(x / 100)} kr.<br>Så ${p} %: ${f(x / 100)} · ${p} = <b>${f(x * p / 100)} kr.</b>` }; }
      if (t === 1) { const p = P(r, [10, 20, 25, 50]), x = P(r, [300, 400, 600, 800, 1000]); return { q: `En jakke koster ${x} kr. Den sættes ${p} % ned. Hvad er den nye pris?`, a: x - x * p / 100, unit: "kr.", sol: `1) Find rabatten: ${p} % af ${x} kr. = ${x} : 100 · ${p} = ${f(x * p / 100)} kr.<br>2) Træk rabatten fra: ${x} − ${f(x * p / 100)} = <b>${f(x - x * p / 100)} kr.</b>` }; }
      if (t === 2) { const x = P(r, [200, 250, 400, 500, 800]), y = x + x * P(r, [0.1, 0.2, 0.25, 0.4]) ; return { q: `Prisen stiger fra ${x} kr. til ${f(y)} kr. Hvor mange procent er stigningen?`, a: +((y - x) / x * 100).toFixed(1), unit: "%", sol: `1) Hvor meget steg den? ${f(y)} − ${x} = ${f(y - x)} kr.<br>2) Hvor stor en del er det af startprisen? ${f(y - x)} : ${x} = ${f((y - x) / x)}<br>3) Gang med 100: <b>${f((y - x) / x * 100)} %</b>` }; }
      const u = P(r, [240, 360, 480, 800, 1000]); return { q: `En vare koster ${u} kr. uden moms. Hvad koster den med 25 % moms?`, a: u * 1.25, unit: "kr.", sol: `25 % er det samme som en fjerdedel.<br>1) Momsen: ${u} : 4 = ${f(u / 4)} kr.<br>2) Læg til: ${u} + ${f(u / 4)} = <b>${f(u * 1.25)} kr.</b>` };
    },
    ligning(lv, r) {
      const x = R(r, 2, 12), a = R(r, 2, lv >= 3 ? 9 : 5), b = R(r, 1, 30);
      if (lv <= 2) return { q: `Løs ligningen: x + ${b} = ${x + b}`, a: x, unit: "x =" };
      if (lv === 3) return { q: `Løs ligningen: ${a}x + ${b} = ${a * x + b}`, a: x, unit: "x =" };
      const c = R(r, 1, a - 1 || 1), d = a * x + b - c * x;
      return { q: `Løs ligningen: ${a}x + ${b} = ${c}x + ${d}`, a: x, unit: "x =" };
    },
    funktion(lv, r) {
      const a = R(r, 2, 6) * P(r, [1, 1, -1]), b = R(r, -10, 10), x = R(r, -5, 9);
      const sg = v => v < 0 ? "(" + v + ")" : v;
      if (lv <= 3) return { q: `f(x) = ${a}x ${b < 0 ? "− " + -b : "+ " + b}. Find f(${x}).`, a: a * x + b, sol: `Sæt ${x} ind på x's plads:<br>f(${x}) = ${a} · ${sg(x)} ${b < 0 ? "− " + -b : "+ " + b} = ${a * x} ${b < 0 ? "− " + -b : "+ " + b} = <b>${a * x + b}</b>` };
      const x1 = R(r, 0, 3), x2 = x1 + R(r, 1, 4);
      return { q: `En ret linje går gennem (${x1}, ${a * x1 + b}) og (${x2}, ${a * x2 + b}). Find hældningen a.`, a: a, sol: `Hældning = hvor meget y ændrer sig, delt med hvor meget x ændrer sig.<br>y: ${a * x2 + b} − ${sg(a * x1 + b)} = ${a * (x2 - x1)}<br>x: ${x2} − ${x1} = ${x2 - x1}<br>a = ${a * (x2 - x1)} : ${x2 - x1} = <b>${a}</b>` };
    },
    pyth(lv, r) {
      const [a, b, c] = P(r, [[3, 4, 5], [6, 8, 10], [5, 12, 13], [9, 12, 15], [12, 16, 20], [30, 40, 50]]);
      if (lv <= 3) return { q: `En retvinklet trekant har kateterne ${a} cm og ${b} cm. Hvor lang er hypotenusen?`, a: c, unit: "cm", sol: `c² = a² + b²<br>c² = ${a}² + ${b}² = ${a * a} + ${b * b} = ${c * c}<br>Hvilket tal ganget med sig selv giver ${c * c}? ${c} · ${c} = ${c * c}<br>c = <b>${c} cm</b>` };
      return { q: `En retvinklet trekant har hypotenusen ${c} cm og den ene katete ${a} cm. Hvor lang er den anden katete?`, a: b, unit: "cm", sol: `b² = c² − a²<br>b² = ${c}² − ${a}² = ${c * c} − ${a * a} = ${b * b}<br>Hvilket tal ganget med sig selv giver ${b * b}? ${b} · ${b} = ${b * b}<br>b = <b>${b} cm</b>` };
    },
    statistik(lv, r) {
      const n = lv <= 2 ? 5 : 7, arr = Array.from({ length: n }, () => R(r, 1, lv <= 2 ? 10 : 30)).sort((a, b) => a - b);
      const s = arr.slice().sort(() => r() - 0.5).join(", ");
      const t = R(r, 0, lv <= 2 ? 1 : 3);
      if (t === 0) { const sum = arr.reduce((a, b) => a + b, 0); const fix = (n - sum % n) % n; arr[n - 1] += fix; const s2 = arr.slice().sort(() => r() - 0.5).join(", "); return { q: `Find gennemsnittet af: ${s2}`, a: (sum + fix) / n, sol: `1) Læg alle tallene sammen: ${s2.split(", ").join(" + ")} = ${sum + fix}<br>2) Divider med antallet (${n}): ${sum + fix} : ${n} = <b>${(sum + fix) / n}</b>` }; }
      if (t === 1) return { q: `Find den største og mindste værdi og regn variationsbredden: ${s}`, a: arr[n - 1] - arr[0], sol: `Største: ${arr[n - 1]}, mindste: ${arr[0]}<br>Variationsbredde = største − mindste = ${arr[n - 1]} − ${arr[0]} = <b>${arr[n - 1] - arr[0]}</b>` };
      if (t === 2) return { q: `Find medianen af: ${s}`, a: arr[Math.floor(n / 2)], sol: `1) Sortér tallene fra mindst til størst: ${arr.join(", ")}<br>2) Tag tallet i midten (nr. ${Math.floor(n / 2) + 1} af ${n}): <b>${arr[Math.floor(n / 2)]}</b>` };
      const v = R(r, 1, 9), arr2 = [v, v, v, R(r, 10, 20), R(r, 10, 20), R(r, 21, 30)].sort(() => r() - 0.5);
      return { q: `Find typetallet (det tal, der optræder flest gange): ${arr2.join(", ")}`, a: v, sol: `Tæl hvor mange gange hvert tal står. ${v} står 3 gange – det er flest.<br>Typetal = <b>${v}</b>` };
    },
    areal(lv, r, g) {
      const t = R(r, 0, g === 8 ? 3 : 1);
      if (t === 0) { const l = R(r, 4, 15), b = R(r, 2, 9); return { q: `Et rektangel er ${l} cm langt og ${b} cm bredt. Find arealet.`, a: l * b, unit: "cm²", sol: `A = længde · bredde = ${l} · ${b} = <b>${l * b} cm²</b>` }; }
      if (t === 1) { const gg = R(r, 2, 10) * 2, h = R(r, 3, 12); return { q: `En trekant har grundlinje ${gg} cm og højde ${h} cm. Find arealet.`, a: gg * h / 2, unit: "cm²", sol: `En trekant er et halvt rektangel: A = grundlinje · højde : 2<br>A = ${gg} · ${h} : 2 = ${gg * h} : 2 = <b>${gg * h / 2} cm²</b>` }; }
      if (t === 2) { const rr = R(r, 2, 6); return { q: `En cirkel har radius ${rr} cm. Find arealet (brug π = 3,14).`, a: +(3.14 * rr * rr).toFixed(2), unit: "cm²", sol: `A = π · r · r<br>1) r · r = ${rr} · ${rr} = ${rr * rr}<br>2) 3,14 · ${rr * rr}: regn 314 · ${rr * rr} = ${314 * rr * rr}, sæt komma 2 pladser fra højre<br>A = <b>${f(3.14 * rr * rr)} cm²</b>` }; }
      const l = R(r, 3, 12), b = R(r, 2, 8), h = R(r, 2, 6); return { q: `En kasse er ${l} cm lang, ${b} cm bred og ${h} cm høj. Find rumfanget.`, a: l * b * h, unit: "cm³", sol: `V = længde · bredde · højde<br>${l} · ${b} = ${l * b}, og ${l * b} · ${h} = <b>${l * b * h} cm³</b>` };
    },
    maal(lv, r, g) {
      const six = [
        () => { const v = P(r, [150, 230, 75, 345, 1200, 408, 90, 615]); return [`${v} cm`, "m", v / 100]; },
        () => { const v = P(r, [2.5, 1.75, 3.4, 0.8, 4.05, 12]); return [`${f(v)} m`, "cm", Math.round(v * 100)]; },
        () => { const v = P(r, [500, 1250, 750, 2300, 250, 80]); return [`${v} g`, "kg", v / 1000]; },
        () => { const v = P(r, [1.5, 2.25, 0.4, 3, 0.75]); return [`${f(v)} kg`, "g", Math.round(v * 1000)]; },
        () => { const v = P(r, [500, 250, 1500, 330, 2000, 750]); return [`${v} ml`, "l", v / 1000]; },
        () => { const v = P(r, [1.5, 2, 0.5, 3.5]); return [`${f(v)} l`, "dl", Math.round(v * 10)]; },
        () => { const v = P(r, [45, 120, 8, 350, 95]); return [`${v} mm`, "cm", v / 10]; },
        () => { const v = P(r, [2.5, 1.2, 0.6, 10, 3.75]); return [`${f(v)} km`, "m", Math.round(v * 1000)]; },
        () => { const v = P(r, [30, 90, 120, 150, 45, 15]); return [`${v} min`, "timer", v / 60]; }
      ];
      const eight = [
        () => { const v = P(r, [2.5, 1.2, 0.35, 3, 0.08]); return [`${f(v)} m²`, "cm²", Math.round(v * 10000)]; },
        () => { const v = P(r, [4500, 25000, 800, 12000]); return [`${v} cm²`, "m²", v / 10000]; },
        () => { const v = P(r, [3.2, 12, 0.75, 250]); return [`${f(v)} dm³`, "l", v]; },
        () => { const v = P(r, [2500, 750, 330, 1200]); return [`${v} cm³`, "l", v / 1000]; },
        () => { const v = P(r, [1.5, 2.25, 0.75, 3.2, 0.4]); return [`${f(v)} timer`, "min", Math.round(v * 60)]; },
        () => { const v = P(r, [4500, 850, 12300, 75]); return [`${v} m`, "km", v / 1000]; },
        () => { const v = P(r, [0.75, 1.5, 0.33, 2]); return [`${f(v)} l`, "cl", Math.round(v * 100)]; },
        () => { const v = P(r, [2.4, 0.65, 1.05, 12]); return [`${f(v)} ton`, "kg", Math.round(v * 1000)]; },
        () => { const v = P(r, [10, 5, 20, 15, 25]); return [`${v} m/s`, "km/t", +(v * 3.6).toFixed(1)]; }
      ];
      const pool = g === 8 && lv >= 2 ? six.concat(eight, eight) : six;
      const [frm, to, a] = P(r, pool)();
      return { q: `Omregn: ${frm} = ? ${to}`, a: +(+a).toFixed(4), unit: to };
    },
    regnehist(lv, r, g) {
      const t = R(r, 0, 4);
      if (t === 0) { const n = R(r, 3, 6), p = P(r, [15, 24, 35, 45]), pay = n * p < 200 ? 200 : 500; return { q: `Du køber ${n} julegaver til ${p} kr. stykket og betaler med ${pay} kr. Hvor mange penge får du tilbage?`, a: pay - n * p, unit: "kr.", sol: `1) Hvad koster gaverne i alt? ${n} · ${p} = ${n * p} kr.<br>2) Hvad får du tilbage? ${pay} − ${n * p} = <b>${pay - n * p} kr.</b>` }; }
      if (t === 1) { const k = R(r, 3, 6), per = R(r, 8, 25); return { q: `${k * per} pebernødder skal deles ligeligt mellem ${k} personer. Hvor mange får hver?`, a: per, sol: `"Deles ligeligt" betyder division:<br>${k * per} : ${k} = <b>${per}</b>` }; }
      if (t === 2) { const v = P(r, [60, 70, 80, 90]), h = P(r, [2, 3, 1.5]); return { q: `En bil kører ${v} km i timen. Hvor langt kommer den på ${f(h)} timer?`, a: v * h, unit: "km", sol: `Hver time kører den ${v} km, så gang med antal timer:<br>${v} · ${f(h)} = <b>${f(v * h)} km</b>${h % 1 ? ` (${v} · ${Math.floor(h)} = ${v * Math.floor(h)} og en halv time = ${v / 2})` : ""}` }; }
      if (t === 3) { const st = R(r, 14, 18), mm = P(r, [0, 15, 30]), dur = P(r, [45, 75, 90, 105]); const e = st * 60 + mm + dur; return { q: `Filmen starter kl. ${st}.${String(mm).padStart(2, "0")} og varer ${dur} minutter. Hvad er klokken, når den slutter? (Skriv fx 16.45)`, a: `${Math.floor(e / 60)}.${String(e % 60).padStart(2, "0")}`, unit: "kl.", sol: (() => { const hh = Math.floor(dur / 60), m2 = dur % 60, s0 = `${st}.${String(mm).padStart(2, "0")}`, fin = `${Math.floor(e / 60)}.${String(e % 60).padStart(2, "0")}`; return hh ? `${dur} minutter = 1 time og ${m2} minutter.<br>1) Kl. ${s0} + 1 time = kl. ${st + 1}.${String(mm).padStart(2, "0")}<br>2) + ${m2} minutter = kl. <b>${fin}</b>` : `Kl. ${s0} + ${dur} minutter = kl. <b>${fin}</b>`; })() }; }
      const w = R(r, 4, 10), c = P(r, [50, 75, 100]); return { q: `Du sparer ${c} kr. op om ugen i ${w} uger. Hvor mange penge har du?`, a: w * c, unit: "kr.", sol: `Samme beløb hver uge → gange:<br>${c} · ${w} = <b>${w * c} kr.</b>` };
    }
  };

  /* hvilke færdigheder hver klasse trænes i (kan justeres efter årsplan) */
  const SKILLS = {
    6: ["plus", "minus", "gange", "div", "broek", "procent", "statistik", "areal", "regnehist"],
    8: ["plus", "minus", "gange", "div", "broek", "procent", "ligning", "funktion", "pyth", "statistik", "areal", "regnehist"]
  };
  const NAMES = { plus: "Plus", minus: "Minus", gange: "Gange", div: "Division", broek: "Brøk, decimal og procent", procent: "Procent", ligning: "Ligninger", funktion: "Funktioner", pyth: "Pythagoras", statistik: "Statistik", areal: "Areal og rumfang", regnehist: "Regnehistorier", maal: "Mål og enheder" };
  return { G, SKILLS, NAMES };
})();
