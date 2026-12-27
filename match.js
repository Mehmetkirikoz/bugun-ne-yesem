// Türkçe malzeme eşleştirme ve tarif puanlama (ağ erişimi yok, saf fonksiyonlar)

const UNITS = /\b(su bardagi|cay bardagi|cay kasigi|tatli kasigi|yemek kasigi|corba kasigi|kahve fincani|kahve kasigi|fincan)\b/g;

// Telefonda dil verisine bağlı kalmamak için Türkçe harfler elle çevrilir
const TR = { ı: 'i', ş: 's', ğ: 'g', ü: 'u', ö: 'o', ç: 'c', â: 'a', î: 'i', û: 'u' };
export function norm(s) {
  return s.replace(/İ/g, 'i').toLowerCase().replace(/[ışğüöçâîû]/g, c => TR[c]).replace(/[^a-z0-9]+/g, ' ').trim()
    .replace(/\b(zeytin|tere) yag/g, '$1yag').replace(/\bkara biber/g, 'karabiber')
    .replace(/\b(zeytin|tere)yag\b/g, '$1yagi').replace(/\bsiviyag/g, 'sivi yag').replace(/\baycicegi yag/g, 'aycicek yag')
    .replace(/\b(kirmizi|yesil|dolmalik)biber/g, '$1 biber').replace(/\btozseker/g, 'toz seker');
}

const SUFFIX = new Set(['', 'i', 'u', 'si', 'su', 'ler', 'lar', 'leri', 'lari', 'in', 'un', 'nin', 'nun']);
const SLUG_SUFFIX = new Set([...SUFFIX, 'li', 'lu']);
const SOFT = { k: 'g', t: 'd', p: 'b' };

/** "kabak" ~ "kabağı", "yoğurt" ~ "yoğurdu", "domates" ~ "domatesler" */
export function sameWord(word, base, slug = false) {
  if (word === base) return true;
  if (base.length <= 2) return (base === 'et' && word === 'eti') || (slug && word === base + 'li');
  const set = slug ? SLUG_SUFFIX : SUFFIX;
  if (word.startsWith(base)) return set.has(word.slice(base.length));
  const soft = SOFT[base.at(-1)];
  if (!soft) return false;
  const b = base.slice(0, -1) + soft;
  return word.startsWith(b) && word.length > b.length && set.has(word.slice(b.length));
}

// "domates salçası" domates değildir; "elma sirkesi" elma değildir.
const DERIVED = ['salcasi', 'eksisi', 'sirkesi', 'ezmesi', 'nisastasi', 'cipsi', 'receli', 'bulyon', 'yagi', 'unu', 'sutu', 'tozu', 'cekirdegi', 'gevregi'];
const EXCLUDE = {
  bal: ['kabagi'],
  kabak: ['bal'],
  biber: ['pul', 'toz', 'tane'],
  et: ['tavuk', 'hindi', 'balik', 'suyu', 'kiyma', 'kiymasi'],
  tavuk: ['suyu'], balik: ['suyu'], sut: ['tozu'],
};
const SYNONYMS = {
  et: ['dana', 'kuzu', 'biftek', 'kusbasi', 'antrikot'],
  makarna: ['spagetti', 'penne', 'fettucine', 'linguine', 'fusilli'],
  peynir: ['kasar', 'lor', 'mozzarella', 'cheddar', 'parmesan'],
  balik: ['somon', 'levrek', 'cupra', 'hamsi', 'palamut'],
};

function partHas(tokens, item) {
  const words = item.split(' ');
  if (DERIVED.some(d => tokens.includes(d) && !words.some(w => sameWord(d, w)) && !(d === 'tozu' && item === 'kakao'))) return false;
  if (EXCLUDE[item]?.some(x => tokens.includes(x))) return false;
  if (words.every(w => tokens.some(t => sameWord(t, w)))) return true;
  return !!SYNONYMS[item]?.some(s => tokens.some(t => sameWord(t, s)));
}

/** Malzeme satırı (ör. "2 su bardağı süt") verilen malzemeyi içeriyor mu? */
export function lineHas(line, item) {
  let parts = LINES.get(line);
  if (!parts) {
    parts = norm(line.replace(/\([^)]*\)/g, ' ')).replace(UNITS, ' ').split(/\b(?:veya|ya da|yada)\b/).map(p => p.split(' ').filter(Boolean));
    LINES.set(line, parts);
  }
  let key = ITEMS.get(item);
  if (key === undefined) ITEMS.set(item, key = norm(item));
  return parts.some(p => partHas(p, key));
}
// Telefonda aynı satırları tekrar tekrar çözümlememek için bellek
const LINES = new Map(), ITEMS = new Map();

export const STAPLES = {
  baharat: ['karabiber', 'pul biber', 'toz biber', 'kimyon', 'kekik', 'kuru nane', 'sumak', 'kori', 'zerdeçal', 'tarçın', 'yenibahar', 'isot'],
  'sıvı yağ': ['sıvı yağ', 'ayçiçek yağı', 'ayçiçekyağı', 'mısır yağı'],
  zeytinyağı: ['zeytinyağı'],
  tereyağı: ['tereyağı'],
  un: ['un'],
  şeker: ['şeker'],
  salça: ['salça'],
};
const ALWAYS = ['su', 'buz', 'tuz'];
const OPTIONAL = /arzuya|isteğe|isteğe bağlı|tercihe|opsiyonel/i;

export function compare(recipe, items, staples) {
  const basics = [...ALWAYS, ...staples.flatMap(s => STAPLES[s] ?? [])];
  const used = new Set(), have = [], basic = [], optional = [], missing = [];
  for (const line of recipe.ing) {
    const hit = items.filter(i => lineHas(line, i));
    if (hit.length) { hit.forEach(h => used.add(h)); have.push(line); }
    else if (basics.some(b => lineHas(line, b))) basic.push(line);
    else if (OPTIONAL.test(line)) optional.push(line);
    else missing.push(line);
  }
  return { used: [...used], have, basic, optional, missing };
}

const GOOD = ['domates', 'biber', 'kabak', 'patlıcan', 'ıspanak', 'brokoli', 'karnabahar', 'havuç', 'pırasa', 'lahana', 'bezelye', 'enginar', 'kereviz', 'semizotu', 'marul', 'salatalık', 'fasulye', 'mercimek', 'nohut', 'bulgur', 'yulaf', 'kinoa', 'yoğurt', 'balık', 'mantar', 'roka', 'maydanoz'];
const HEAVY = ['krema', 'margarin', 'mayonez', 'sucuk', 'sosis', 'salam', 'pastırma', 'çikolata', 'cips', 'tereyağı', 'krem şanti', 'milföy'];
const SWEET = ['şeker', 'pudra şekeri'];

/** 0-1 arası sağlık tahmini. Tıbbi değil, malzemeye dayalı kaba bir ölçü. */
const HEALTH = new WeakMap();
export function health(r) {
  if (!HEALTH.has(r)) HEALTH.set(r, computeHealth(r));
  return HEALTH.get(r);
}
function computeHealth(r) {
  const any = l => x => lineHas(l, x);
  const good = r.ing.filter(l => GOOD.some(any(l))).length;
  const heavy = r.ing.filter(l => HEAVY.some(any(l))).length;
  const sweet = r.ing.some(l => SWEET.some(any(l)) && /bardağı|\bkg\b|gram|\bgr?\b/i.test(l));
  let s = 0.5 + Math.min(good, 4) * 0.09 - heavy * 0.12;
  const why = [];
  if (good >= 2) why.push('Sebze veya bakliyat ağırlıklı');
  if (r.fried) s -= 0.3; else if (!sweet && !heavy) why.push('Kızartma ve ağır yağ yok');
  if (sweet) s -= 0.3;
  if (r.cal) {
    if (r.cal <= 250) s += 0.12;
    else if (r.cal > 500) s -= 0.15;
  }
  return { score: Math.max(0, Math.min(1, s)), why };
}

/** Az oylu 5.0 yerine çok oylu 4.7'yi öne alan ağırlıklı puan. */
export function taste(r) {
  const avg = ((r.rating || 0) * (r.votes || 0) + 4 * 8) / ((r.votes || 0) + 8);
  const why = [];
  if (r.votes >= 5 && r.rating >= 4.3) why.push(r.votes >= 50 ? 'Çok oylanmış ve beğenilmiş' : 'Yapanlar beğenmiş');
  return { score: Math.max(0, Math.min(1, (avg - 3) / 2)), why };
}

export function rank(recipes, items, staples, mode) {
  const out = [];
  for (const r of recipes) {
    const c = compare(r, items, staples);
    if (!c.used.length) continue;
    const need = c.have.length + c.missing.length;
    const cover = c.have.length / need;
    if (cover < 0.3 || c.missing.length > 6) continue;
    const pref = mode === 'saglikli' ? health(r) : taste(r);
    if (mode === 'saglikli' && pref.score < 0.45) continue;
    const fit = 0.5 * cover + 0.25 * (c.used.length / items.length) + 0.25 * (1 - c.missing.length / 7);
    out.push({ ...r, ...c, why: pref.why, score: 0.62 * fit + 0.38 * pref.score });
  }
  out.sort((a, b) => b.score - a.score);
  // Aynı yemeğin "-2", "-3" sürümlerini tekrar gösterme
  const seen = new Set();
  return out.filter(r => { const k = norm(r.name); return !seen.has(k) && seen.add(k); });
}

const MODE_WORDS = {
  saglikli: ['firinda', 'haslama', 'salata', 'salatasi', 'corbasi', 'zeytinyagli', 'diyet', 'fit', 'buharda', 'sebzeli', 'yemegi'],
  lezzet: ['soslu', 'kremali', 'kasarli', 'tereyagli', 'citir', 'graten', 'kavurma', 'sote', 'borek', 'boregi', 'usulu'],
};
/** Site haritasındaki adreslerden okunmaya değer olanları seçer. */
export function pickCandidates(urls, known, items, mode, limit) {
  const its = items.map(i => norm(i).split(' ')), groups = new Map();
  const stems = its.map(ws => ws[0].length > 2 ? ws[0].slice(0, -1) : ws[0]);
  for (const url of urls) {
    if (!stems.some(s => url.includes(s)) || known(url)) continue;
    const words = url.split('/').filter(Boolean).at(-1).split('-').filter(w => !/^\d+$/.test(w));
    const hits = its.map((ws, i) => ws.every(w => words.some(t => sameWord(t, w, true))) ? i : -1).filter(i => i >= 0);
    if (!hits.length) continue;
    const bonus = words.some(w => MODE_WORDS[mode].includes(w)) ? 1.5 : 0;
    const key = hits.join();
    if (!groups.has(key)) groups.set(key, { n: hits.length, list: [] });
    groups.get(key).list.push({ url, s: bonus - words.length * 0.4 });
  }
  const gs = [...groups.values()].sort((a, b) => b.n - a.n);
  gs.forEach(g => g.list.sort((a, b) => b.s - a.s));
  // Her malzeme birleşiminden sırayla al: tek malzeme listeyi doldurmasın
  const res = [];
  while (res.length < limit && gs.some(g => g.list.length))
    for (const g of gs) for (const x of g.list.splice(0, g.n)) if (res.length < limit) res.push(x.url);
  return res;
}
