import { NextResponse } from 'next/server';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';
export const maxDuration = 30;

/* =====================================================================
   SETTINGS (Cost Optimized, Fast & Hard-Locked Model)
   ===================================================================== */
const MODEL = 'gemini-3.5-flash-lite'; // Hard-locked: sabse fast aur sasta model
const MAX_ROUNDS = 2;                   // 1 single call; fail hone par sirf 1 retry round
const CALL_TIMEOUT_MS = 12000;          // 12 second timeout
const MAX_OUTPUT_TOKENS = 560;          // 1 to 8 lines ke liye proper token cap
const HISTORY_SIZE = 120;               // Server memory: pichhle 120 reviews track honge
const RECENT_WINDOW = 25;               // Lagatar 25-50 reviews me pattern repeat nahi hoga

/* =====================================================================
   BUSINESS PACK  (Client: Skin Hub Mobile Clinic, Mathura, Uttar Pradesh)
   Verified Address: Shop Number 104, Aparna Tower, Vikas Market,
                     Vikash Bazar, Dampier Nagar, Mathura, Uttar Pradesh
   Verified Phone: +91 80771 99347 | Rating: 5.0★ (85 Reviews) | Closes 10 PM
   Note: Best known for custom device wrapping, mobile skins ("panni chadana"),
   lamination and protective accessories — NOT heavy hardware repairs!
   100% Verified Specialties & Offerings:
   1. Custom Mobile Skins & Full-Body Wraps (CORE FOCUS — 85%+ weight):
      - Custom vinyl mobile skins, matte/gloss/textured/themed skins
      - Full back & side edge-to-edge wrapping with clean heat-trimmed finish
      - Mobile lamination ("panni" / transparent & matte protective layer)
   2. Laptop 3D Vinyl Wraps & Smartwatch Wraps:
      - Full laptop 3D vinyl wraps (themed & custom designs)
      - Smartwatch & gadget wraps
   3. Screen & Surface Protection:
      - HD clear membrane screen protectors & matte membranes
      - Scratch-proof back & front lamination
   4. Accessories & Conversion Kits:
      - iPhone covers & trendy cases
      - iPhone conversion kits (e.g., iPhone 16 to 17 Pro converters)
   5. Application Quality & Convenience:
      - Careful cleaning, alignment, bubble-free smoothing & precision trimming
      - In-shop application at Vikas Market + Pan-India delivery
   ===================================================================== */
const OWNER_NAME = process.env.OWNER_NAME || 'Skin Hub Mobile Clinic team';
const SHOP_WORD = 'custom mobile skin, lamination and device wrapping studio';
const PRODUCT_WORD = 'custom mobile skin wrapping, mobile lamination, matte/textured back wrap, laptop 3D vinyl wrap, smartwatch wrap, HD clear membrane, iPhone cover or conversion kit';

// Core Mobile Skin & Wrapping Category groups (MODEL_SERIES):
const MODEL_SERIES = [
  { n: 'mobile skin|phone skin|vinyl wrap|back skin|custom skin|wrap',           w: 10, variants: [['Custom Mobile Skin Wrap', 5], ['Edge-to-Edge Phone Skin', 5]] },
  { n: 'lamination|panni|matte|gloss|textured|scratch proof',                    w: 10, variants: [['Bubble-Free Mobile Lamination', 5], ['Matte & Gloss Protective Skin', 4]] },
  { n: 'laptop wrap|3d vinyl|laptop skin|themed laptop',                         w: 8,  variants: [['Full Laptop 3D Vinyl Wrap', 5]] },
  { n: 'smartwatch|watch wrap|membrane|hd clear|screen protection',              w: 8,  variants: [['HD Clear Membrane & Screen Protection', 5], ['Smartwatch Wrap', 3]] },
  { n: 'iphone cover|case|conversion kit|16 to 17 pro|converter|accessories',    w: 8,  variants: [['iPhone Cover & Protective Case', 4], ['iPhone Conversion Kit (16 to 17 Pro)', 4]] },
];

// Dedicated Local SEO Keywords covering Dampier Nagar, Vikas Market, Aparna Tower & Mathura
const SEO_KEYWORDS = [
  'best mobile skin shop in Mathura',
  'Skin Hub Mobile Clinic Mathura',
  'custom mobile skin wrapping in Vikas Market Mathura',
  'mobile lamination shop in Dampier Nagar Mathura',
  'phone skin and back wrap near Aparna Tower Mathura',
  '3D laptop vinyl wrap in Mathura Uttar Pradesh',
  'HD clear membrane screen protector in Mathura',
  'iPhone cover and conversion kit shop in Mathura',
  'scratch proof mobile lamination in Vikash Bazar',
  'bubble free mobile skin application in Mathura',
  'smartwatch wrap and phone skin in Mathura UP',
  'iPhone 16 to 17 Pro converter in Mathura',
  'best mobile wrapping studio in Mathura',
  'custom device skins in Dampier Nagar Mathura',
  'top rated mobile skin clinic in Mathura',
  'mobile back lamination in Vikas Market Mathura',
];

const KEYWORD_PLACEMENTS = [
  'in the first half of the review (never as the very first words)',
  'somewhere naturally in the middle of the review',
  'near the end of the review',
  'wherever it blends most naturally into a sentence',
];

// Topics: id, prompt text, aur check regex — 100% focused on Skins, Wraps & Protection
const TOPICS = {
  location: {
    id: 'location',
    text: 'the convenient Mathura location: easy to spot at Shop No. 104, Aparna Tower in Vikas Market (Vikash Bazar), Dampier Nagar, Mathura, Uttar Pradesh',
    must: /mathura|aparna tower|vikas market|vikash bazar|dampier nagar|uttar pradesh|104|location|shop/i,
  },
  custom_mobile_skin: {
    id: 'custom_mobile_skin',
    text: 'custom mobile skin wrapping: stylish vinyl skins wrapped edge-to-edge on the phone back and frame with crisp cut-outs around cameras and buttons',
    must: /skin|skins|mobile skin|phone skin|wrap|wrapping|vinyl|back|camera|edge/i,
  },
  lamination_scratchproof: {
    id: 'lamination_scratchproof',
    text: 'mobile lamination and scratch-proof protection: neat protective layer (matte, gloss or clear panni/lamination) that shields the phone from daily scratches without making it bulky',
    must: /lamination|panni|layer|scratch|scratch-proof|matte|gloss|protect|protection|bulky/i,
  },
  textured_themed_skins: {
    id: 'textured_themed_skins',
    text: 'wide variety of textured, matte, carbon and themed mobile skins: cool custom designs that give the phone a brand-new look instantly',
    must: /texture|textured|matte|carbon|theme|themed|design|designs|variety|look|style/i,
  },
  laptop_3d_wrap: {
    id: 'laptop_3d_wrap',
    text: 'full laptop 3D vinyl wraps: themed and custom 3D wraps applied smoothly over the laptop lid and body to prevent scuffs and refresh its style',
    must: /laptop|3d|vinyl|wrap|wraps|lid|scuff|design/i,
  },
  smartwatch_wrap: {
    id: 'smartwatch_wrap',
    text: 'smartwatch wraps: neat custom protective wraps trimmed cleanly around smartwatch edges',
    must: /smartwatch|watch|wrap|wraps|edge|edges|protect/i,
  },
  hd_membrane: {
    id: 'hd_membrane',
    text: 'HD clear membrane screen protection: flexible, crystal-clear membrane applied without bubbles that keeps touch response smooth',
    must: /membrane|hd|clear|screen|protector|protection|touch|bubble/i,
  },
  iphone_covers_kits: {
    id: 'iphone_covers_kits',
    text: 'iPhone covers and conversion kits: trendy protective iPhone covers and neat conversion kits like iPhone 16 to 17 Pro converters',
    must: /iphone|cover|covers|case|conversion|converter|16|17 pro|kit/i,
  },
  bubble_free_finish: {
    id: 'bubble_free_finish',
    text: 'bubble-free, precision hands-on application: technician carefully cleans, aligns, smooths and heat-trims the skin so there are zero bubbles or peeling edges',
    must: /bubble|bubbles|align|alignment|smooth|trim|trimming|clean|precision|neat|finish|fit/i,
  },
  pan_india_delivery: {
    id: 'pan_india_delivery',
    text: 'in-shop application and pan-India delivery: get it neatly applied at Aparna Tower Vikas Market or order custom skins delivered across India',
    must: /delivery|deliver|india|shipping|order|in-shop|shop|vikas market/i,
  },
  repeat: {
    id: 'repeat',
    text: 'go-to mobile skin spot in Mathura: visited with friends for phone skins and lamination and always come back whenever switching devices',
    must: /again|regular|always|often|repeat|friends|recommend|trust|mathura|favourite|favorite/i,
  },
};

// Frontend skin-hub-mobile-clinic-mathura/app/page.js ke exact short chip labels (13 total = All + 12 categories)
const CHIPS = {
  'All': {
    id: 'chip_all',
    text: 'overall custom mobile skin wrapping, lamination, laptop 3D wraps, HD membranes, iPhone accessories and bubble-free finish at Skin Hub Mobile Clinic Mathura',
    must: /skin|wrap|lamination|panni|membrane|laptop|iphone|bubble|finish|mathura|dampier/i,
  },
  'Mobile Skins & Wraps': {
    id: 'chip_mobile_skins',
    text: 'custom vinyl mobile skins wrapped neatly edge-to-edge with crisp camera and button cutouts',
    must: /skin|skins|mobile skin|phone skin|wrap|wrapping|vinyl/i,
    forbid: /laptop|smartwatch|motherboard|battery replacement|soldering/i,
    strictRule: 'Focus strictly on custom Mobile Skins and Phone Wraps (vinyl skin applied over the phone). Do NOT mention laptop wraps, smartwatch wraps, or hardware repairs.',
    personas: [
      'a youth from Mathura who got a custom mobile skin wrapped on their phone at Skin Hub Mobile Clinic, thrilled with the crisp edge finish and new look',
    ],
    buyerLines: ['You got a custom vinyl mobile skin wrapped on your phone here.'],
    openers: ['start with getting a custom mobile skin wrapped at Skin Hub Mobile Clinic in Mathura'],
    middleFlows: ['highlight how cleanly the technician aligned the vinyl skin around camera lenses and edges with zero bubbles'],
    seoKeywords: ['best mobile skin shop in Mathura', 'custom mobile skin wrapping in Vikas Market Mathura', 'Skin Hub Mobile Clinic Mathura'],
  },
  'Mobile Lamination': {
    id: 'chip_lamination',
    text: 'clean scratch-proof mobile lamination (transparent, matte or textured protective layer/panni) without bulk',
    must: /lamination|panni|scratch|matte|gloss|protect|protection|layer/i,
    forbid: /laptop|smartwatch|motherboard|soldering|display change/i,
    strictRule: 'Focus strictly on Mobile Lamination (protective panni / matte / gloss / scratch-proof back and side lamination). Do NOT mention laptop wraps, smartwatch wraps, or hardware repairs.',
    personas: [
      'a phone user in Dampier Nagar Mathura who got full mobile lamination done to protect against scratches, pleased with the neat bubble-free finish',
    ],
    buyerLines: ['You got full-body scratch-proof mobile lamination done on your phone here.'],
    openers: ['start with getting mobile lamination done at Skin Hub Mobile Clinic in Vikas Market'],
    middleFlows: ['mention how smooth, neat and scratch-proof the protective lamination feels without making the phone feel thick'],
    seoKeywords: ['mobile lamination shop in Dampier Nagar Mathura', 'scratch proof mobile lamination in Vikash Bazar', 'mobile back lamination in Vikas Market Mathura'],
  },
  'Custom & Textured Skins': {
    id: 'chip_textured',
    text: 'trendy matte, carbon, textured and themed custom mobile skins that transform the phone look',
    must: /texture|textured|matte|carbon|theme|themed|custom|design|designs|skin/i,
    forbid: /laptop|smartwatch|motherboard|soldering/i,
    strictRule: 'Focus strictly on Custom, Matte, Carbon, Textured and Themed Mobile Skins. Do NOT mention hardware repairs.',
    personas: ['a style-conscious student in Mathura who picked a cool textured matte mobile skin and loved how fresh the phone looked immediately'],
    buyerLines: ['You chose a matte textured custom skin for your phone here.'],
    openers: ['start with picking out a custom textured or themed skin at Skin Hub Mobile Clinic'],
    middleFlows: ['highlight the rich variety of matte, textured and custom designs available to give your phone a unique vibe'],
    seoKeywords: ['custom device skins in Dampier Nagar Mathura', 'best mobile skin shop in Mathura', 'Skin Hub Mobile Clinic Mathura'],
  },
  'Laptop 3D Vinyl Wraps': {
    id: 'chip_laptop_wrap',
    text: 'full laptop 3D vinyl wraps in themed and custom designs applied smoothly for scratch protection',
    must: /laptop|3d|vinyl|wrap|wraps/i,
    forbid: /smartwatch|motherboard|soldering|iphone 16/i,
    strictRule: 'Focus strictly on full Laptop 3D Vinyl Wraps (themed and custom designs). Do NOT mention smartwatch wraps, iPhone converters, or hardware repairs.',
    personas: ['a college student or working professional in Mathura who got a full 3D vinyl wrap on their laptop, impressed by the crisp edges and design'],
    buyerLines: ['You got a full 3D vinyl wrap applied on your laptop here.'],
    openers: ['start with getting a full 3D vinyl wrap on your laptop at Skin Hub Mobile Clinic'],
    middleFlows: ['describe how cleanly they wrapped and trimmed the 3D vinyl across the laptop lid with zero creases or bubbles'],
    seoKeywords: ['3D laptop vinyl wrap in Mathura Uttar Pradesh', 'Skin Hub Mobile Clinic Mathura', 'best mobile wrapping studio in Mathura'],
  },
  'Smartwatch Wraps': {
    id: 'chip_watch_wrap',
    text: 'neat custom smartwatch wraps trimmed accurately around curves and bezels',
    must: /smartwatch|watch|wrap|wraps|bezel|curve/i,
    forbid: /laptop|motherboard|soldering|iphone 16/i,
    strictRule: 'Focus strictly on Smartwatch Wraps. Do NOT mention laptop wraps, iPhone converters, or hardware repairs.',
    personas: ['a gadget lover in Mathura who got a clean protective wrap applied on their smartwatch at Skin Hub Mobile Clinic'],
    buyerLines: ['You got a custom protective wrap applied on your smartwatch here.'],
    openers: ['start with getting a smartwatch wrap done at Skin Hub Mobile Clinic in Mathura'],
    middleFlows: ['highlight the neat edge trimming around the watch bezels that keeps it protected without adding bulk'],
    seoKeywords: ['smartwatch wrap and phone skin in Mathura UP', 'Skin Hub Mobile Clinic Mathura', 'custom device skins in Dampier Nagar Mathura'],
  },
  'HD Clear Membranes': {
    id: 'chip_membrane',
    text: 'crystal-clear HD membrane screen protectors with smooth touch response and bubble-free fit',
    must: /membrane|hd|clear|screen|protector|touch|bubble/i,
    forbid: /laptop|motherboard|soldering|iphone 16/i,
    strictRule: 'Focus strictly on HD Clear Membranes and scratch-proof screen protection. Do NOT mention hardware screen replacements or soldering.',
    personas: ['a customer in Mathura who got an HD clear membrane applied on their phone screen, happy with the crisp clarity and smooth touch feel'],
    buyerLines: ['You got an HD clear membrane applied on your phone screen here.'],
    openers: ['start with getting an HD clear membrane applied at Skin Hub Mobile Clinic Mathura'],
    middleFlows: ['mention the bubble-free clarity, edge-to-edge coverage and silky touch response of the HD membrane'],
    seoKeywords: ['HD clear membrane screen protector in Mathura', 'Skin Hub Mobile Clinic Mathura', 'best mobile skin shop in Mathura'],
  },
  'iPhone Covers & Cases': {
    id: 'chip_iphone_covers',
    text: 'trendy, well-fitted iPhone covers and protective cases in stylish finishes',
    must: /iphone|cover|covers|case|cases/i,
    forbid: /laptop|smartwatch|motherboard|soldering/i,
    strictRule: 'Focus strictly on iPhone Covers and protective cases. Do NOT mention laptop wraps, smartwatch wraps, or hardware repairs.',
    personas: ['an iPhone user in Mathura who picked up a sleek protective iPhone cover at Skin Hub Mobile Clinic in Vikas Market'],
    buyerLines: ['You bought a stylish protective iPhone cover here.'],
    openers: ['start with picking up an iPhone cover at Skin Hub Mobile Clinic in Mathura'],
    middleFlows: ['highlight the snug fit, camera bump protection and classy look of their iPhone covers'],
    seoKeywords: ['iPhone cover and conversion kit shop in Mathura', 'Skin Hub Mobile Clinic Mathura', 'best mobile skin shop in Mathura'],
  },
  'iPhone Conversion Kits': {
    id: 'chip_converter',
    text: 'neat iPhone conversion kits such as iPhone 16 to 17 Pro converters fitted cleanly',
    must: /conversion|converter|16 to 17|17 pro|kit|iphone/i,
    forbid: /laptop|smartwatch|motherboard|soldering/i,
    strictRule: 'Focus strictly on iPhone Conversion Kits (like iPhone 16 to 17 Pro converters). Do NOT mention laptop wraps, smartwatch wraps, or hardware repairs.',
    personas: ['an iPhone owner in Mathura excited about getting an iPhone 16 to 17 Pro conversion kit neatly installed at Skin Hub Mobile Clinic'],
    buyerLines: ['You got an iPhone conversion kit (like 16 to 17 Pro converter) installed here.'],
    openers: ['start with getting an iPhone conversion kit at Skin Hub Mobile Clinic in Mathura'],
    middleFlows: ['highlight how cleanly and accurately the converter sat around the camera module for an instant upgraded look'],
    seoKeywords: ['iPhone 16 to 17 Pro converter in Mathura', 'iPhone cover and conversion kit shop in Mathura', 'Skin Hub Mobile Clinic Mathura'],
  },
  'Bubble-Free Precision': {
    id: 'chip_precision',
    text: 'hands-on cleaning, exact alignment, smoothing and heat-trimming for a zero-bubble finish',
    must: /bubble|bubbles|align|alignment|smooth|trim|trimming|clean|precision|neat|finish/i,
  },
  'Scratch-Proof Protection': {
    id: 'chip_scratchproof',
    text: 'reliable scratch-proof wrap and lamination protection that keeps devices looking brand new',
    must: /scratch|scratch-proof|protect|protection|new|safe|scuff/i,
  },
  'All-India Delivery': {
    id: 'chip_delivery',
    text: 'convenient in-shop application at Vikas Market plus reliable delivery across India',
    must: /delivery|deliver|india|shipping|order|in-shop|shop/i,
  },
  'Vikas Market Mathura': {
    id: 'chip_location',
    text: 'convenient Shop No. 104, Aparna Tower, Vikas Market (Vikash Bazar), Dampier Nagar, Mathura',
    must: /mathura|aparna tower|vikas market|vikash bazar|dampier nagar|104|location/i,
  },
};

const ALL_TOPICS = [
  'location', 'custom_mobile_skin', 'lamination_scratchproof', 'textured_themed_skins',
  'laptop_3d_wrap', 'smartwatch_wrap', 'hd_membrane', 'iphone_covers_kits',
  'bubble_free_finish', 'pan_india_delivery', 'repeat',
];

// 85%+ weight on Mobile Skins, Lamination & Wraps when on "All"
const SKIN_PRIORITY_TOPICS = [
  'custom_mobile_skin', 'lamination_scratchproof', 'textured_themed_skins',
  'bubble_free_finish', 'hd_membrane', 'location',
];

const SUPPORTING_TOPICS = [
  'location', 'bubble_free_finish', 'pan_india_delivery', 'repeat',
];

const PERSONAS = [
  { id: 'mathura_youth', cls: 'middle', text: 'a young phone lover in Mathura who got a custom mobile skin and lamination done at Aparna Tower Vikas Market, hyped about the zero-bubble finish' },
  { id: 'dampier_local', cls: 'mass', text: 'a local resident from Dampier Nagar / Vikas Market Mathura, speaks plain and natural, short sentences, a little loose grammar is fine' },
  { id: 'laptop_student', cls: 'upper', text: 'a college student in Mathura who got a full 3D vinyl laptop wrap alongside a phone skin, upbeat and genuinely pleased' },
  { id: 'iphone_user', cls: 'upper', text: 'an iPhone owner in Mathura who picked up a cover, HD membrane and iPhone conversion kit, crisp and appreciative tone' },
  { id: 'blunt', cls: 'mass', text: 'a straightforward no-nonsense buyer, few words, says only what mattered about the clean wrap and zero bubbles' },
];

const WRITING_STYLES = [
  'neat spelling and proper grammar',
  'casual WhatsApp-style typing, relaxed',
  'all small letters, casual typing, no capital letters',
  'simple and direct everyday typing',
];

const HINGLISH_LEVELS = [
  'mostly Hindi words, only a few English words like mobile skin, lamination, panni, wrap, bubble-free, matte, laptop wrap, membrane, iPhone cover',
  'half Hindi, half English words',
  'Hindi grammar but many common English words mixed in',
];

const OPENERS = [
  'start with getting a custom mobile skin or lamination wrapped on your phone at Skin Hub Mobile Clinic',
  'start with visiting Shop No. 104 Aparna Tower in Vikas Market, Dampier Nagar, Mathura',
  'start with how cleanly and bubble-free the vinyl wrap was aligned and trimmed',
  'start with giving your phone or laptop a brand-new look with their textured skins',
  'start in the middle of a thought, casually',
  'start with your plain verdict in your own words',
];

const MIDDLE_FLOWS = [
  'highlight the careful cleaning, exact alignment, smoothing and heat-trimming that gave a zero-bubble edge-to-edge mobile skin finish',
  'mention the rich variety of matte, gloss, textured and themed mobile skins or scratch-proof lamination',
  'describe their full 3D vinyl laptop wraps, smartwatch wraps or crystal-clear HD membrane screen protectors',
  'talk about the trendy iPhone covers, conversion kits (like 16 to 17 Pro) and all-India delivery option',
];

const ENDINGS = [
  'end with a small thanks to the Skin Hub Mobile Clinic team',
  'end by saying you would recommend Skin Hub Mobile Clinic to anyone in Mathura wanting neat mobile skins',
  'end by saying you will definitely visit again whenever you change your phone or skin design',
  'just stop naturally after your last point, no wrap-up line',
];

const BUYER_LINES = [
  'You got a custom vinyl mobile skin wrapped on your phone here.',
  'You got full-body scratch-proof mobile lamination done at Vikas Market.',
  'You wrapped your laptop with a 3D vinyl skin here.',
  'You picked up an HD clear membrane and iPhone cover / converter kit.',
];

const EXAMPLES = {
  ENGLISH: [
    'Got a neat bubble-free mobile skin wrap at Skin Hub Mobile Clinic in Mathura.',
    'Visited Aparna Tower in Vikas Market for mobile lamination and an HD clear membrane, super clean trimming and zero bubbles.',
    'Went to Skin Hub Mobile Clinic at Shop No. 104 Aparna Tower in Dampier Nagar Mathura for a custom mobile skin wrap, and the finish came out super clean. The technician cleaned the phone properly, aligned every edge around the camera carefully and trimmed the vinyl neatly with zero bubbles. Great spot in Mathura for mobile lamination, 3D laptop wraps and iPhone covers.',
  ],
  HINGLISH: [
    'vikas market mathura me mobile skin aur lamination ka kaam ekdum saaf mila.',
    'dampier nagar me Aparna Tower par Skin Hub se phone par matte skin aur HD membrane lagwayi, zero bubbles ke saath mast fitting aayi.',
    'mathura vikas market me Shop No. 104 par Skin Hub Mobile Clinic gaya tha apne phone par custom skin wrap lagwane ke liye. Unhone phone achhe se clean karke vinyl ko bilkul edge-to-edge align aur heat-trim kiya, ek bhi bubble nahi aaya. Mobile lamination, laptop 3D wrap aur iPhone cover ke liye Mathura me best jagah hai.',
  ],
};

/* =====================================================================
   ENGINE  (Master Length Rotation + Single-Keyword Selection + Strict Alignment)
   ===================================================================== */
const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
const chance = (p) => Math.random() < p;
const shuffle = (arr) => [...arr].sort(() => Math.random() - 0.5);
const countWords = (t) => t.trim().split(/\s+/).filter(Boolean).length;

function pickWeighted(items) {
  const total = items.reduce((s, i) => s + i.w, 0);
  let r = Math.random() * total;
  for (const i of items) {
    if ((r -= i.w) <= 0) return i;
  }
  return items[0];
}

function pickModel(recentModels) {
  const flat = [];
  for (const sr of MODEL_SERIES) {
    const total = sr.variants.reduce((a, v) => a + v[1], 0);
    for (const [name, vw] of sr.variants) {
      if (recentModels.includes(name)) continue;
      flat.push({ name, series: sr.n, w: sr.w * (vw / total) });
    }
  }
  return pickWeighted(flat.length ? flat : [{ name: MODEL_SERIES[0].variants[0][0], series: MODEL_SERIES[0].n, w: 1 }]);
}

const LENGTHS = [
  { w: 11, lines: 1, bucket: 'short',  min: 9,  max: 15,  rule: 'STRICTLY ONE short line (1 crisp sentence, 10 to 15 words total). Be super brief and direct.' },
  { w: 20, lines: 2, bucket: 'short',  min: 16, max: 24,  rule: 'STRICTLY TWO short lines (1 to 2 crisp sentences, 17 to 23 words total). Keep it short and punchy.' },
  { w: 15, lines: 3, bucket: 'medium', min: 26, max: 35,  rule: 'THREE lines (2 natural sentences, 27 to 34 words total).' },
  { w: 16, lines: 4, bucket: 'medium', min: 37, max: 47,  rule: 'FOUR lines (3 sentences, 38 to 46 words total).' },
  { w: 11, lines: 5, bucket: 'medium', min: 49, max: 60,  rule: 'FIVE lines (3 to 4 sentences, 50 to 59 words total).' },
  { w: 12, lines: 6, bucket: 'long',   min: 62, max: 74,  rule: 'SIX detailed lines (4 sentences, 63 to 73 words total). Share concrete details about the skin/wrap applied, edge alignment, zero-bubble finish and look.' },
  { w: 9,  lines: 7, bucket: 'long',   min: 75, max: 88,  rule: 'SEVEN detailed lines (4 to 5 sentences, 76 to 87 words total). Tell the full experience at Aparna Tower Vikas Market Mathura from choosing the skin design to cleaning, precision wrapping and final finish.' },
  { w: 6,  lines: 8, bucket: 'long',   min: 89, max: 105, rule: 'EIGHT rich lines (5 to 6 sentences, 90 to 103 words total). Write a thorough heartfelt review covering the device wrapped, skin/lamination texture, careful technician alignment, zero bubbles, accessory variety and recommendation in Mathura.' },
];

const SERVER_LENGTHS = [];

function chooseLength(recent, minLines = 1) {
  const history = recent.length ? recent : SERVER_LENGTHS;
  const lastEntries = history.filter((r) => r && r.lines).slice(-3);
  const lastLines = lastEntries.map((r) => r.lines);
  const lastBucket = lastEntries.length
    ? lastEntries[lastEntries.length - 1].bucket ||
      (lastEntries[lastEntries.length - 1].lines <= 2
        ? 'short'
        : lastEntries[lastEntries.length - 1].lines <= 5
          ? 'medium'
          : 'long')
    : null;
  const recentBuckets = lastEntries.slice(-2).map(
    (r) => r.bucket || (r.lines <= 2 ? 'short' : r.lines <= 5 ? 'medium' : 'long')
  );

  let pool = LENGTHS.filter((x) => x.lines >= minLines);

  if (lastBucket) {
    const diffBucket = pool.filter((x) => x.bucket !== lastBucket);
    if (diffBucket.length) pool = diffBucket;
  }

  if (recentBuckets.length === 2 && recentBuckets[0] !== recentBuckets[1]) {
    const thirdBucket = pool.filter((x) => !recentBuckets.includes(x.bucket));
    if (thirdBucket.length && chance(0.82)) {
      pool = thirdBucket;
    }
  }

  const freshLines = pool.filter((x) => !lastLines.includes(x.lines));
  if (freshLines.length) pool = freshLines;

  return pickWeighted(pool);
}

function choosePersona(recent) {
  const lastVoices = recent.map((r) => r.voice).filter(Boolean).slice(-12);
  const lastClass = recent.map((r) => r.cls).filter(Boolean).slice(-2);

  let pool = PERSONAS.filter((v) => !lastVoices.includes(v.id));
  if (lastClass.length === 2 && lastClass[0] === lastClass[1]) {
    const diffClass = pool.filter((v) => v.cls !== lastClass[1]);
    if (diffClass.length) pool = diffClass;
  }
  return pick(pool.length ? pool : PERSONAS);
}

function chooseTopic(recent) {
  const last = recent.map((r) => r.topic).filter(Boolean).slice(-12);
  // 80% Mobile Skins, Lamination & Wraps focus · 20% Laptop/Watch/iPhone/Delivery
  if (Math.random() < 0.8) {
    const pool = SKIN_PRIORITY_TOPICS.filter((t) => !last.includes(t));
    return TOPICS[pick(pool.length ? pool : SKIN_PRIORITY_TOPICS)];
  }
  const pool = ALL_TOPICS.filter((t) => !last.includes(t));
  return TOPICS[pick(pool.length ? pool : ALL_TOPICS)];
}

function chosenChips(body) {
  const labels = Array.isArray(body.selectedChips) ? body.selectedChips : [];
  const valid = labels.filter((l) => typeof l === 'string' && CHIPS[l]).slice(0, 1);
  return valid.map((l) => ({ label: l, ...CHIPS[l] }));
}

function chooseFrom(list, key, recent, n = 8) {
  const last = recent.map((r) => r[key]).filter((v) => v !== undefined && v !== null).slice(-n);
  const pool = list.filter((x) => !last.includes(x));
  return pick(pool.length ? pool : list);
}

const SERVER_KWS = [];

function chooseKeyword(recent, allowedList = SEO_KEYWORDS) {
  let used = recent.map((r) => r.seo).filter(Boolean).slice(-15);
  if (!used.length) used = SERVER_KWS.slice(-15);
  const pool = allowedList.filter((k) => !used.includes(k));
  return pick(pool.length ? pool : allowedList);
}

const BANNED_OPENINGS = [
  'Great', 'Best', 'Amazing', 'Excellent', 'Highly recommend', 'Bhai', 'Superb', 'Awesome', 'The staff here',
  'Outstanding', 'Fantastic', 'Wonderful', 'Perfect', 'Must visit', 'Trust me',
];

const AI_PHRASES = /seamless|hassle[- ]free|top[- ]notch|look no further|go-to|game[- ]changer|one[- ]stop|unparalleled|exceptional|impeccable|commendable|must[- ]visit|highly recommended|hands down|truly|delighted|kudos|—|–/i;

const DANGLING = new Set([
  'to', 'aur', 'ki', 'ke', 'ka', 'se', 'me', 'mein', 'par', 'pe', 'ko', 'toh',
  'and', 'but', 'the', 'a', 'an', 'of', 'in', 'on', 'for', 'with', 'at', 'that',
  'so', 'if', 'or', 'because', 'jo', 'jab', 'agar', 'lekin', 'ya', 'jaise', 'kyunki',
]);

const HINDI_WORDS = new Set([
  'hai', 'hain', 'nahi', 'nahin', 'bahut', 'bohot', 'bhot', 'mera', 'meri', 'mere', 'mujhe', 'hume',
  'aur', 'ki', 'ke', 'ka', 'ko', 'se', 'par', 'pe', 'tha', 'thi', 'kiya', 'mila', 'mil', 'gaya', 'gayi',
  'liya', 'wala', 'wale', 'jo', 'kaafi', 'accha', 'acha', 'achha', 'sach', 'yahan', 'yaha', 'kar', 'karke', 'raha',
  'rahe', 'rahi', 'laga', 'lagi', 'bilkul', 'ekdum', 'sab', 'kuch', 'koi', 'phir', 'fir', 'bhi', 'toh', 'lekin',
  'isliye', 'abhi', 'dekh', 'dekha', 'diya', 'dikhaya', 'samjhaya', 'sahi', 'panni', 'safai', 'aap', 'aapne',
  'paise', 'kam', 'jyada', 'zyada', 'badhiya', 'mast', 'yaar', 'mein', 'yeh', 'ye', 'woh', 'wo', 'ne', 'hu', 'hun', 'tak', 'wahan', 'sabse',
]);

const KW_STOP_WORDS = new Set([
  'skin', 'hub', 'mobile', 'clinic', 'mathura', 'aparna', 'tower', 'vikas', 'vikash',
  'market', 'bazar', 'dampier', 'nagar', 'uttar', 'pradesh', 'best', 'near', 'in', 'and', 'for', 'shop',
]);

const HISTORY = [];
const HITS = new Map();

const openingOf = (text) => text.toLowerCase().replace(/[^a-z0-9\s]/g, '').split(/\s+/).filter(Boolean).slice(0, 3).join(' ');
const wordSet = (t) =>
  new Set(
    t
      .toLowerCase()
      .replace(/[^a-z0-9\s]/g, ' ')
      .split(/\s+/)
      .filter((w) => w.length > 2 && !KW_STOP_WORDS.has(w))
  );

function tooSimilar(text, recentOpenings) {
  const open = openingOf(text);
  if (recentOpenings.includes(open)) return true;
  const ws = wordSet(text);
  for (const h of HISTORY) {
    if (h.open === open) return true;
    if (ws.size < 7 || h.ws.size < 7) continue;
    let inter = 0;
    for (const w of ws) if (h.ws.has(w)) inter++;
    const union = ws.size + h.ws.size - inter || 1;
    if (inter / union > 0.36) return true;
  }
  return false;
}

function remember(text) {
  HISTORY.push({ open: openingOf(text), ws: wordSet(text) });
  while (HISTORY.length > HISTORY_SIZE) HISTORY.shift();
}

function rateLimited(request) {
  const ip = (request.headers.get('x-forwarded-for') || 'unknown').split(',')[0].trim();
  const now = Date.now();
  const arr = (HITS.get(ip) || []).filter((t) => now - t < 5 * 60 * 1000);
  arr.push(now);
  HITS.set(ip, arr);
  if (HITS.size > 2000) {
    for (const [k, v] of HITS) if (!v.some((t) => now - t < 5 * 60 * 1000)) HITS.delete(k);
  }
  return arr.length > 35;
}

function scrubRobotic(text) {
  const startedUpper = /^[A-Z]/.test(text);
  let t = text
    .replace(/\s*[—–]\s*/g, ', ')
    .replace(/\btruly\s+/gi, '')
    .replace(/\bseamless(ly)?\b/gi, (m, ly) => (ly ? 'smoothly' : 'smooth'))
    .replace(/\bhassle[- ]free\b/gi, 'easy')
    .replace(/\btop[- ]notch\b/gi, 'very good')
    .replace(/\bexceptional(ly)?\b/gi, (m, ly) => (ly ? 'very' : 'very good'))
    .replace(/\bimpeccabl(e|y)\b/gi, (m, e) => (e === 'y' ? 'very well' : 'very good'))
    .replace(/\bcommendable\b/gi, 'good')
    .replace(/\bunparalleled\b/gi, 'very good')
    .replace(/\bgo-to\b/gi, 'favourite')
    .replace(/\bgame[- ]changer\b/gi, 'big plus')
    .replace(/\bone[- ]stop\b/gi, 'complete')
    .replace(/\bmust[- ]visit\b/gi, 'worth visiting')
    .replace(/\bhighly recommended\b/gi, 'recommended')
    .replace(/\bhands down,?\s*/gi, '')
    .replace(/\bdelighted\b/gi, 'happy')
    .replace(/\bkudos( to)?\b/gi, (m, to) => (to ? 'thanks to' : 'thanks'));
  t = t.replace(/\s{2,}/g, ' ').replace(/\s+([.,])/g, '$1').trim();
  if (startedUpper && /^[a-z]/.test(t)) t = t[0].toUpperCase() + t.slice(1);
  return t;
}

function cleanReview(text, useFullStop) {
  let t = text
    .replace(/[*#]/g, '')
    .replace(/^["'`\s]+|["'`\s]+$/g, '')
    .replace(/\s*\n+\s*/g, ' ')
    .replace(/[—–]/g, ', ');

  if (useFullStop) {
    t = t
      .replace(/!+/g, '.')
      .replace(/\.{2,}|…/g, '.')
      .replace(/\s+([.,])/g, '$1')
      .replace(/\.(?=[A-Za-z])/g, '. ')
      .replace(/\.\s*\./g, '.')
      .replace(/,\s*\./g, '.');
  } else {
    t = t
      .replace(/!+/g, ',')
      .replace(/\.{2,}|…/g, ' ')
      .replace(/\.\s+/g, ', ')
      .replace(/\.+$/g, '');
  }

  return t
    .replace(/,\s*,/g, ',')
    .replace(/\s{2,}/g, ' ')
    .trim();
}

function fixCutOff(text) {
  let parts = text.trim().replace(/[,\-\s]+$/g, '').split(/\s+/);
  while (parts.length > 5) {
    const last = parts[parts.length - 1].toLowerCase().replace(/[^a-z]/g, '');
    if (!DANGLING.has(last)) break;
    parts.pop();
    parts = parts.join(' ').replace(/[,\-\s]+$/g, '').split(/\s+/);
  }
  return parts.join(' ');
}

function trimToLimit(text, maxWords, stillOk) {
  const m = text.match(/^([\s\S]*?)([\s\uFE0F\u200D\p{Extended_Pictographic}]*)$/u);
  const core = m ? m[1].trim() : text;
  const tail = m ? m[2].trim() : '';
  const sentences = core.split(/(?<=[.,])\s+/).filter(Boolean);

  while (countWords(sentences.join(' ')) > maxWords && sentences.length > 2) {
    let removed = false;
    for (let i = sentences.length - 1; i >= 1; i--) {
      const test = sentences.filter((_, j) => j !== i).join(' ');
      if (!stillOk(test)) continue;
      sentences.splice(i, 1);
      removed = true;
      break;
    }
    if (!removed) break;
  }
  const out = sentences.join(' ');
  return tail ? `${out} ${tail}` : out;
}

function finalizeReview(text, useFullStop) {
  const m = text.match(/^([\s\S]*?)([\s\p{Extended_Pictographic}\uFE0F\u200D]*)$/u);
  let core = (m ? m[1] : text).replace(/[,;:\-\s]+$/g, '').trim();
  const tail = (m ? m[2] : '').replace(/\s+/g, '');

  if (useFullStop) {
    if (!/\.$/.test(core)) core += '.';
  } else {
    core = core.replace(/\.+$/g, '').trim();
  }
  return tail ? `${core} ${tail}` : core;
}

function looksCutOff(text) {
  const last = text.split(/\s+/).pop().toLowerCase().replace(/[^a-z]/g, '');
  return DANGLING.has(last) || /[,\-]$/.test(text.trim());
}

function hindiCount(text) {
  return text.toLowerCase().replace(/[^a-z\s]/g, ' ').split(/\s+/).filter((w) => HINDI_WORDS.has(w)).length;
}

function languageOk(text, language, words) {
  const h = hindiCount(text);
  if (language === 'HINGLISH') return h >= Math.max(2, Math.floor(words * 0.18));
  return h <= 2;
}

function startsBanned(text) {
  const t = text.trim().toLowerCase();
  return BANNED_OPENINGS.some((b) => t.startsWith(b.toLowerCase()));
}

function buildPrompt(body, recent) {
  const language = body.language === 'HINGLISH' ? 'HINGLISH' : 'ENGLISH';
  const businessName = String(body.businessName || 'Skin Hub Mobile Clinic').slice(0, 120);
  const category = String(body.category || 'CUSTOM MOBILE SKINS, LAMINATION & DEVICE WRAPS IN MATHURA').slice(0, 200);
  const description = String(
    body.description ||
      '5.0-star rated mobile skin, lamination and custom device wrapping studio at Shop No. 104, Aparna Tower, Vikas Market, Vikash Bazar, Dampier Nagar, Mathura, Uttar Pradesh (closes 10 PM), best known for custom vinyl mobile skins, scratch-proof lamination, full laptop 3D vinyl wraps, smartwatch wraps, HD clear membranes, iPhone covers and conversion kits (like iPhone 16 to 17 Pro converters) with bubble-free precision application and pan-India delivery.'
  ).slice(0, 600);
  const city = String(body.city || 'Dampier Nagar, Mathura, Uttar Pradesh').slice(0, 120);

  const recentModels = recent.map((r) => r.model).filter(Boolean).slice(-6);
  const chips = chosenChips(body);
  const activeChip = chips[0] || null;
  const isStrictChip = Boolean(activeChip && activeChip.strictRule);

  const length = chooseLength(recent, 1);
  const isShort = length.bucket === 'short';
  const isLong = length.bucket === 'long';

  const picked = !isStrictChip && !isShort && chance(0.58) ? pickModel(recentModels) : null;
  const model = picked ? picked.name : null;

  const persona = isStrictChip
    ? { id: `chip_${activeChip.id}`, cls: 'middle', text: pick(activeChip.personas) }
    : choosePersona(recent);

  const primaryTopic = activeChip
    ? { id: activeChip.id, text: activeChip.text, must: activeChip.must, forbid: activeChip.forbid || null }
    : chooseTopic(recent);
  const extraChips = [];

  let bonusTopic = null;
  let secondBonusTopic = null;
  if (length.lines >= 4 && (isLong || chance(0.65))) {
    const bonusPool = isStrictChip ? SUPPORTING_TOPICS : ALL_TOPICS;
    const recentTopics = recent.map((r) => r.topic).filter(Boolean).slice(-12);
    const freshPool = bonusPool.filter((t) => t !== primaryTopic.id && !recentTopics.includes(t));
    const candidateKey = pick(freshPool.length ? freshPool : bonusPool.filter((t) => t !== primaryTopic.id));
    if (candidateKey && TOPICS[candidateKey]) bonusTopic = TOPICS[candidateKey];

    if (isLong) {
      const secondPool = SUPPORTING_TOPICS.filter(
        (t) => t !== primaryTopic.id && (!bonusTopic || t !== bonusTopic.id)
      );
      const secondKey = pick(secondPool);
      if (secondKey && TOPICS[secondKey]) secondBonusTopic = TOPICS[secondKey];
    }
  }

  const opener = isStrictChip
    ? pick(activeChip.openers)
    : chooseFrom(OPENERS, 'opener', recent, 9);
  const middleFlow = isStrictChip
    ? pick(activeChip.middleFlows)
    : chooseFrom(MIDDLE_FLOWS, 'mid', recent, 5);
  const ending = chooseFrom(ENDINGS, 'ending', recent, 5);

  const hasSpellingSlip = chance(0.10);
  const style = hasSpellingSlip
    ? 'casual WhatsApp typing with 1 or 2 natural human spelling slips (like real customers typing fast on phone)'
    : pick(WRITING_STYLES);
  const useFullStop = chance(0.80);
  const hinglishLevel = pick(HINGLISH_LEVELS);
  const buyerLine = isShort
    ? ''
    : isStrictChip
      ? pick(activeChip.buyerLines) + ' '
      : length.lines >= 3 && chance(0.5)
        ? pick(BUYER_LINES) + ' '
        : '';

  const mentionName = length.lines >= 3 && chance(0.45);
  const mentionOwner = false;
  const useEmoji = chance(0.08);

  const includeSeo = length.lines >= 2;
  const seo = chooseKeyword(recent, isStrictChip ? activeChip.seoKeywords : SEO_KEYWORDS);
  const kwPlacement = pick(KEYWORD_PLACEMENTS);

  const languageBlock =
    language === 'HINGLISH'
      ? `LANGUAGE: HINGLISH = Hindi sentences typed in Roman/English letters like a Mathura / UP customer on WhatsApp. Level: ${hinglishLevel}. Hindi grammar (hai, tha, kiya, mila, nahi, bahut, aur, ke liye). Mobile/skin/wrap/lamination/SEO words can stay in English. Never write a full English sentence. No Devanagari.`
      : `LANGUAGE: Simple natural Indian English. Do not use Hindi words.`;

  const examples = shuffle(EXAMPLES[language]).map((e) => `- ${e}`).join('\n');

  const punctuationRule = useFullStop
    ? `- FULL STOPS: End every sentence with a full stop (.) and end the review with a full stop (.). No exclamation marks or dashes.`
    : `- NO FULL STOPS: Do NOT use a full stop (.) anywhere. Use commas, "aur"/"and", or natural flow.`;

  const prompt = `${languageBlock}

You are ${persona.text}. ${buyerLine}You visited this ${SHOP_WORD} for ${isStrictChip ? activeChip.text : PRODUCT_WORD} and are writing a Google Maps review.
Business: ${businessName} (${city}) | ${category}
About: ${description}

Tone samples (feel only, never copy words/structure):
${examples}

THIS REVIEW:
- TARGET LENGTH (CRITICAL — DO NOT IGNORE): ${length.rule} You MUST stay strictly within ${length.min} to ${length.max} words.
- Main topic: ${primaryTopic.text}.
${isStrictChip ? `- STRICT SERVICE BOUNDARY: ${activeChip.strictRule}` : ''}
${bonusTopic ? `- Also weave in a natural mention of ${bonusTopic.text}.` : '- Keep it focused strictly on the main topic.'}
${secondBonusTopic ? `- Since this is a longer review, also naturally touch on ${secondBonusTopic.text}.` : ''}
- Style: ${style}.
- Opening: ${opener}.
${length.lines >= 4 ? `- Middle flow: ${middleFlow}.` : ''}
${length.lines >= 3 ? `- Ending: ${ending}.` : '- Stop immediately after the short point — no extra wrap-up sentence.'}
${includeSeo ? `- SEO KEYWORD (MANDATORY): Naturally include the phrase "${seo}" ${kwPlacement}.` : '- Keep it ultra-brief; no need to force a long keyword phrase.'}
${mentionName ? `- Mention "Skin Hub Mobile Clinic" or "Skin Hub" once naturally.` : '- Do not repeat the full shop name.'}
${model ? `- You may mention ${model}.` : ''}
${mentionOwner ? `- Mention "${OWNER_NAME}" once naturally.` : '- Do not name any person.'}
${useEmoji ? '- One emoji at the very end is allowed.' : '- No emojis.'}

RULES:
- ONE single paragraph. No line breaks, bullets, or title.
${punctuationRule}
- Never start with: ${BANNED_OPENINGS.join(', ')}.
- Sound like a real human praising from the heart, not an ad. No hashtags, slogans, keyword stuffing, or heavy marketing words.
- BUSINESS ACCURACY: Skin Hub Mobile Clinic is best known for custom mobile skins, protective vinyl wrapping, mobile lamination (panni), laptop 3D vinyl wraps, smartwatch wraps, HD clear membranes, iPhone covers and conversion kits (16 to 17 Pro). NEVER mention heavy hardware repairs like motherboard soldering, IC work, or battery replacement.
- No fake facts: no other shop names, no exact rupee prices, no fake discount percentages.
- Complete thought only. Output ONLY the review text.`;

  return { prompt, length, persona, topic: primaryTopic, extraChips, opener, middleFlow, ending, seo, model, language, useFullStop };
}

async function callGemini(apiKey, payload, signal) {
  const res = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent?key=${apiKey}`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
      signal,
    }
  );
  const data = await res.json();
  return { res, data };
}

async function attempt(apiKey, body, recent, signal, strict = true) {
  const built = buildPrompt(body, recent);
  const { prompt, length, persona, topic, extraChips, opener, middleFlow, ending, seo, model, language, useFullStop } = built;

  const payload = {
    contents: [{ role: 'user', parts: [{ text: `Write the review for ${body.businessName || 'Skin Hub Mobile Clinic'} now.` }] }],
    systemInstruction: { parts: [{ text: prompt }] },
    generationConfig: {
      temperature: 1.0,
      topP: 0.95,
      maxOutputTokens: MAX_OUTPUT_TOKENS,
    },
  };

  try {
    const { res, data } = await callGemini(apiKey, payload, signal);
    if (!res.ok) return { ok: false, error: data?.error?.message || 'Gemini API request failed.' };

    const candidate = data.candidates?.[0];
    const parts = candidate?.content?.parts || [];
    const raw = parts.filter((p) => !p.thought).map((p) => p.text || '').join('');
    const usage = data.usageMetadata;

    if (!raw.trim()) return { ok: false, error: 'Empty response from Gemini.' };
    if (candidate?.finishReason === 'MAX_TOKENS') return { ok: false, error: 'Response was cut off.' };

    let review = scrubRobotic(raw);
    review = fixCutOff(cleanReview(review, useFullStop));
    if (looksCutOff(review)) return { ok: false, error: 'Review ended mid-sentence.' };

    const stillOk = (t) => topic.must.test(t) && extraChips.every((c) => c.must.test(t));

    let words = countWords(review);
    if (words > length.max + 4) {
      review = trimToLimit(review, length.max + 2, stillOk);
      words = countWords(review);
    }

    review = finalizeReview(review, useFullStop);
    words = countWords(review);

    const maxPad = length.bucket === 'short' ? (strict ? 3 : 6) : (strict ? 7 : 14);
    const minFactor = length.bucket === 'long' ? (strict ? 0.82 : 0.72) : (strict ? 0.78 : 0.68);
    const maxAllowed = length.max + maxPad;
    const minAllowed = Math.max(7, Math.floor(length.min * minFactor));

    if (words > maxAllowed) return { ok: false, error: 'Review too long for target length.' };
    if (words < minAllowed) return { ok: false, error: 'Review too short for target length.' };
    if (/[\u0900-\u097F]/.test(review)) return { ok: false, error: 'Devanagari used.' };
    if (AI_PHRASES.test(review)) return { ok: false, error: 'Robotic phrase used.' };
    if (startsBanned(review)) return { ok: false, error: 'Banned opening used.' };
    if (!languageOk(review, language, words)) return { ok: false, error: 'Wrong language style.' };
    if (!topic.must.test(review)) return { ok: false, error: 'Review missed the selected topic.' };
    if (topic.forbid && topic.forbid.test(review)) return { ok: false, error: 'Review mentioned an unrelated service.' };
    if (/\b(motherboard|soldering|ic repair|battery replacement)\b/i.test(review)) {
      return { ok: false, error: 'Mentioned heavy hardware repair instead of skins/wraps.' };
    }
    if (extraChips.some((c) => !c.must.test(review))) return { ok: false, error: 'Review missed a selected keyword.' };

    const recentOpenings = recent.map((r) => r.open).filter(Boolean);
    if (tooSimilar(review, recentOpenings)) return { ok: false, error: 'Too similar to an earlier review.' };

    return {
      ok: true,
      review,
      usage,
      meta: {
        lines: length.lines,
        bucket: length.bucket,
        voice: persona.id,
        cls: persona.cls,
        topic: topic.id,
        opener,
        mid: middleFlow,
        ending,
        seo,
        model: model || null,
        open: openingOf(review),
      },
    };
  } catch (e) {
    return {
      ok: false,
      error: e?.name === 'AbortError' ? 'Request timed out.' : e?.message || 'Request failed.',
    };
  }
}

export async function POST(request) {
  try {
    const body = await request.json();
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return NextResponse.json({ error: 'API Key not configured.' }, { status: 500 });
    }
    if (rateLimited(request)) {
      return NextResponse.json({ error: 'Too many requests. Please wait a minute.' }, { status: 429 });
    }

    const recent = (Array.isArray(body.recentLengths) ? body.recentLengths : [])
      .filter((r) => r && typeof r === 'object')
      .slice(-RECENT_WINDOW);

    let lastError = 'Failed to generate review draft.';

    for (let round = 0; round < MAX_ROUNDS; round++) {
      const strict = round === 0;
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), CALL_TIMEOUT_MS);

      const result = await attempt(apiKey, body, recent, controller.signal, strict);
      clearTimeout(timer);

      if (result.ok) {
        remember(result.review);
        SERVER_KWS.push(result.meta.seo);
        while (SERVER_KWS.length > SEO_KEYWORDS.length) SERVER_KWS.shift();
        SERVER_LENGTHS.push({ lines: result.meta.lines, bucket: result.meta.bucket });
        while (SERVER_LENGTHS.length > RECENT_WINDOW) SERVER_LENGTHS.shift();

        if (result.usage) {
          console.log(
            `[API Cost] ${MODEL} | In: ${result.usage.promptTokenCount} | Out: ${result.usage.candidatesTokenCount} | Total: ${result.usage.totalTokenCount}`
          );
        }
        return NextResponse.json({ review: result.review, meta: result.meta });
      }
      lastError = result.error;
    }

    throw new Error(lastError);
  } catch (error) {
    console.error('API Review Generation Error:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to generate review draft.' },
      { status: 500 }
    );
  }
}
