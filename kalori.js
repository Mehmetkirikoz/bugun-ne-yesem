// Malzeme miktarlarından yaklaşık kalori hesabı.
// Değerler yaygın besin tablolarındaki yuvarlak ortalamalardır (kcal / 100 g).
import { norm, sameWord } from './match.js?v=my5x7o9z';

// [adlar, kcal/100g, 1 adet kaç gram, 1 su bardağı kaç gram, 1 paket/kutu kaç gram]
const FOODS = [
  // birleşik adlar tek kelimelerden önce denenir (kelime sayısına göre sıralanır)
  ['domates salcasi|biber salcasi|salca', 90, 0, 220, 200], ['tavuk suyu|et suyu|kemik suyu|sebze suyu', 10, 0, 200, 0],
  ['limon suyu|limon kabugu', 25, 45, 200, 0], ['portakal suyu|elma suyu|visne suyu|meyve suyu|seftali suyu', 46, 80, 200, 200], ['domates suyu|domates puresi|domates sosu|domates rendesi', 30, 0, 200, 400],
  ['nar eksisi', 280, 0, 260, 0], ['misir unu|yulaf unu|pirinc unu|nohut unu|tam bugday unu|galeta unu|irmik', 360, 0, 130, 200], ['badem unu|toz badem|file badem|hindistan cevizi', 600, 0, 90, 50],
  ['misir nisastasi|bugday nisastasi|patates nisastasi|nisasta|nisastasi', 370, 0, 120, 100], ['kabartma tozu|karbonat|vanilya|vanilin|maya|tuz|karabiber|pul biber|toz biber|kirmizi toz biber|kimyon|kekik|nane|sumak|kori|zerdecal|tarcin|yenibahar|isot|defne|corek otu|hashas|hashas tohumu|baharat|karanfil|muskat|biberiye|feslegen|sirke|sirkesi|su|buz|soda|maden suyu|jelatin|kakule|safran|cemen|kisnis', 0, 1, 0, 8],
  ['puding|krem santi|toz krem santi', 380, 0, 120, 100], ['pudra sekeri', 390, 0, 110, 150], ['toz seker|esmer seker|seker', 390, 4, 170, 0], ['bal|pekmez|recel|agave|surup', 300, 0, 280, 0],
  ['sivi yag|zeytinyagi|aycicek yagi|misir yagi|aycicekyagi|findik yagi|susam yagi|hindistan cevizi yagi|yag|yagi', 880, 0, 180, 0], ['tereyagi|margarin|sade yag', 730, 0, 190, 250],
  ['sut tozu', 490, 0, 90, 0], ['badem sutu|yulaf sutu', 35, 0, 200, 1000], ['hindistan cevizi sutu', 190, 0, 200, 400], ['sut', 60, 0, 200, 1000], ['yogurt|suzme yogurt', 65, 0, 210, 200], ['ayran|kefir', 45, 0, 200, 200],
  ['krema|kaymak', 290, 0, 200, 200], ['labne|krem peynir|mascarpone|maskarpone', 250, 0, 200, 180], ['lor|lor peyniri|cokelek', 130, 0, 120, 250], ['beyaz peynir|peynir|ezine peyniri|feta|hellim|tulum peyniri', 290, 60, 120, 200], ['kasar|kasar peyniri|mozzarella|cheddar|gravyer|parmesan|dil peyniri', 370, 25, 90, 200],
  ['yumurta aki|yumurta beyazi', 50, 35, 0, 0], ['yumurta sarisi', 330, 18, 0, 0], ['yumurta', 145, 52, 0, 0],
  ['kiyma|kofte', 235, 35, 0, 0], ['tavuk but|tavuk baget|tavuk kanat|butun tavuk', 170, 120, 0, 0], ['tavuk|tavuk gogsu|hindi|hindi gogsu', 125, 200, 140, 0], ['dana|kuzu|biftek|kusbasi|antrikot|bonfile|et|kuzu kusbasi', 200, 150, 150, 0], ['sucuk', 430, 0, 0, 250], ['sosis|salam|jambon', 280, 40, 120, 200], ['pastirma', 250, 0, 0, 100],
  ['ton baligi', 170, 0, 0, 120], ['somon', 200, 180, 0, 0], ['hamsi|levrek|cupra|palamut|balik|mezgit', 130, 200, 0, 0], ['karides|kalamar|midye', 95, 0, 0, 250],
  ['un', 355, 0, 120, 1000], ['pirinc|bulgur', 350, 0, 175, 1000], ['makarna|spagetti|penne|sehriye|eriste|noodle|lazanya|manti|fettucine|kuskus', 360, 0, 120, 500], ['yulaf|yulaf ezmesi|musli|granola|kinoa', 370, 0, 90, 500],
  ['kirmizi mercimek|yesil mercimek|mercimek|kuru fasulye|nohut|barbunya|borulce', 340, 0, 180, 1000], ['haslanmis nohut|haslanmis fasulye|haslanmis mercimek|konserve nohut|haslanmis barbunya|haslanmis borulce', 130, 0, 170, 400], ['taze fasulye|bezelye|ic bakla|bakla', 55, 0, 150, 400], ['misir|konserve misir', 90, 150, 160, 220],
  ['yufka', 290, 170, 0, 500], ['milfoy|milfoy hamuru', 400, 50, 0, 500], ['tost ekmegi|dilim ekmek|galeta', 260, 28, 50, 400], ['hamburger ekmegi|sandvic ekmegi|tortilla ekmegi|tortilla|lavas|bazlama', 280, 65, 50, 300], ['ekmek|ekmek ici|pide', 260, 200, 50, 300], ['biskuvi|kedi dili|kraker', 440, 7, 90, 150], ['kadayif', 330, 0, 60, 500],
  ['bebek patates', 77, 40, 150, 0], ['patates', 77, 150, 150, 0], ['tatli patates', 86, 200, 0, 0], ['sogan|arpacik sogan', 40, 100, 120, 0], ['taze sogan|yesil sogan|frenk sogani', 30, 15, 60, 0], ['sarimsak', 140, 4, 0, 0], ['domates', 18, 120, 180, 400], ['kiraz domates|cherry domates|ceri domates', 18, 15, 150, 250], ['biber|kapya', 25, 50, 100, 0], ['dolmalik biber', 25, 80, 0, 0], ['havuc', 41, 80, 110, 0], ['kabak', 17, 200, 130, 0], ['bal kabagi|balkabagi', 26, 0, 130, 0], ['patlican', 25, 220, 90, 0], ['ispanak|pazi|semizotu|roka|marul|kivircik|ebegumeci|asma yapragi|yaprak', 22, 0, 40, 0], ['pirasa', 60, 120, 100, 0], ['lahana|karnabahar|brokoli|bruksel lahanasi', 30, 700, 90, 0], ['kereviz|pancar|yer elmasi|turp|salgam', 42, 200, 130, 0], ['enginar', 47, 120, 0, 0], ['mantar', 22, 18, 80, 400], ['salatalik|tursu|kornison', 15, 100, 120, 0], ['bamya', 33, 0, 100, 400],
  ['maydanoz|dereotu|taze nane|taze feslegen|taze kekik|reyhan', 35, 0, 30, 0], ['zeytin', 145, 4, 130, 0], ['avokado', 160, 150, 0, 0], ['zencefil', 80, 20, 0, 0],
  ['elma|armut|ayva|seftali|kayisi|portakal|mandalina|greyfurt|nar|kivi|ananas|mango|incir|erik', 52, 150, 150, 0], ['limon|misket limonu', 29, 80, 0, 0], ['muz', 89, 110, 0, 0], ['cilek|yaban mersini|ahududu|frambuaz|bogurtlen|visne|kiraz|karpuz|kavun|uzum', 48, 12, 150, 0], ['kuru uzum|kuru kayisi|kuru incir|hurma|kus uzumu|kuru erik', 285, 9, 150, 0],
  ['ceviz|findik|badem|antep fistigi|yer fistigi|fistik|dolmalik fistik|kaju|susam|cekirdek|kabak cekirdegi|keten tohumu|chia', 620, 4, 110, 0], ['tahin|fistik ezmesi', 620, 0, 250, 0], ['kakao', 300, 0, 90, 50], ['cikolata|damla cikolata|bitter cikolata|sutlu cikolata|beyaz cikolata|kuvertur', 540, 0, 160, 80], ['kahve|cay', 2, 0, 80, 2], ['mayonez', 680, 0, 220, 0], ['ketcap|hardal|barbeku sosu', 100, 0, 240, 0], ['soya sosu|sriracha|aci sos|worcestershire|soya sos', 60, 0, 240, 0],
].flatMap(([names, kcal, piece, cup, pack]) => names.split('|').map(n => ({ words: n.split(' '), kcal, piece, cup, pack })))
  .sort((a, b) => b.words.length - a.words.length);

const NUMS = { yarim: 0.5, ceyrek: 0.25, bir: 1, iki: 2, uc: 3, dort: 4, bes: 5, alti: 6 };
const FR = { '½': '1/2', '¼': '1/4', '¾': '3/4', '⅓': '1/3', '⅔': '2/3' };

/** "1,5 su bardağı un" -> { qty: 1.5, rest: "su bardagi un" } */
export function amount(line) {
  let s = line.replace(/[½¼¾⅓⅔]/g, c => ' ' + FR[c]).replace(/(\d),(\d)/g, '$1.$2').trim().replace(/^(yaklaşık|toplam|tepeleme|silme|dolu)\s+/i, '');
  const one = '(\\d+\\s+\\d+\\/\\d+|\\d+\\/\\d+|\\d+(?:\\.\\d+)?)';
  const val = t => t.trim().split(/\s+/).reduce((a, p) => { const [x, y] = p.split('/'); return a + (y ? x / y : +x); }, 0);
  const m = new RegExp(`^${one}(?:\\s*([-–+])\\s*${one})?`).exec(s);
  let qty = null;
  if (m) {
    qty = m[3] ? (m[2] === '+' ? val(m[1]) + val(m[3]) : (val(m[1]) + val(m[3])) / 2) : val(m[1]);
    s = s.slice(m[0].length);
    if (/^\s*buçuk/i.test(s)) { qty += 0.5; s = s.replace(/^\s*buçuk/i, ''); }
  } else {
    const w = norm(s.split(/\s+/)[0] ?? '');
    if (w in NUMS) { qty = NUMS[w]; s = s.replace(/^\S+/, ''); if (/^\s*buçuk/i.test(s)) { qty += 0.5; s = s.replace(/^\s*buçuk/i, ''); } }
  }
  return { qty, rest: norm(s) };
}

const UNIT = [
  [/^(kilogram|kilo|kg)\b/, () => 1000], [/^(gram|gr|g)\b/, () => 1], [/^(litre|lt|l)\b/, f => 1000 * (f.cup || 200) / 200], [/^(mililitre|ml|cc)\b/, f => (f.cup || 200) / 200], [/^cl\b/, f => 10 * (f.cup || 200) / 200],
  [/^(\w+ )?(su bardagi|bardak)\b/, f => f.cup || 150], [/^(\w+ )?cay bardagi\b/, f => (f.cup || 150) / 2], [/^(\w+ )?(kahve fincani|fincan)\b/, f => (f.cup || 150) * 0.375],
  [/^(\w+ )?(yemek|corba) kasigi\b/, f => (f.cup || 150) * 0.075], [/^(\w+ )?tatli kasigi\b/, f => (f.cup || 150) * 0.04], [/^(\w+ )?cay kasigi\b/, f => (f.cup || 150) * 0.02], [/^(\w+ )?kahve kasigi\b/, f => (f.cup || 150) * 0.02],
  [/^(\w+ )?(paket|poset|kutu|kavanoz|konserve)\b/, f => f.pack || null], [/^(\w+ )?kase\b/, f => (f.cup || 150) * 1.2], [/^(\w+ )?(demet|bag)\b/, () => 60], [/^(\w+ )?dis\b/, () => 4], [/^(\w+ )?(dilim)\b/, f => f.kcal === 430 ? 8 : 25], [/^(\w+ )?dal\b/, () => 4], [/^(\w+ )?avuc\b/, f => (f.cup || 100) * 0.25], [/^(\w+ )?(tutam|damla|cimdik|fiske)\b/, () => 0.5], [/^(\w+ )?yaprak\b/, () => 5], [/^(\w+ )?bas\b/, f => f.piece === 4 ? 40 : f.piece || 400],
];
const UNIT_WORDS = /\b(su bardagi|cay bardagi|bardak|kahve fincani|fincan|yemek kasigi|corba kasigi|tatli kasigi|cay kasigi|kahve kasigi)\b/g;

/** Satırın kalorisi; hesaplanamıyorsa null. */
export function lineCalories(line, fried = false) {
  const { qty, rest } = amount(line.replace(/\([^)]*\)/g, ' ').split(/\s(?:veya|ya da)\s/i)[0]);
  const tokens = rest.replace(UNIT_WORDS, ' ').split(' ').filter(Boolean);
  const f = FOODS.find(x => x.words.every(w => tokens.some(t => sameWord(t, w))));
  if (!f) return null;
  if (f.kcal === 0) return 0;
  if (qty === null) return /kızart|servis|üzeri|yağlamak|süsle/i.test(line) || f.kcal < 45 ? 0 : null;
  const u = UNIT.find(([re]) => re.test(rest));
  let grams = u ? u[1](f) : f.piece || null;
  if (grams === null) return null;
  grams *= qty;
  // Kızartma yağının büyük kısmı tavada kalır
  if (f.kcal === 880 && (fried ? grams >= 80 : grams >= 240)) grams *= 0.2;
  return grams * f.kcal / 100;
}

/** Tarifin toplamı ve hesaplanabilen satırların oranı. */
export function totalCalories(r) {
  let sum = 0, miss = 0;
  for (const l of r.ing) { const c = lineCalories(l, r.fried); if (c === null) miss++; else sum += c; }
  return { sum, miss, share: 1 - miss / r.ing.length };
}

export function portions(y) {
  const m = /(\d+)(?:\s*[-–]\s*(\d+))?\s*(kişi|adet|dilim|porsiyon)?/i.exec(y ?? '');
  if (!m) return null;
  const n = m[2] ? (+m[1] + +m[2]) / 2 : +m[1], unit = (m[3] ?? '').toLowerCase();
  if (!n || (!unit && (n > 12 || /[a-z]/i.test(y)))) return null;
  return { n, unit: unit === 'adet' || unit === 'dilim' ? unit : 'kişi' };
}
