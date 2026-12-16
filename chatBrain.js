/**
 * chatBrain.js
 * Conversational Intent Parser & Perceptual Color Analyst Logic
 */

import {
  NAMED_COLORS,
  normalizeHex,
  resolveColorToken,
  hexToRgb,
  rgbToHex,
  hslToRgb,
  rgbToOklch,
  oklchToHex,
  SKIN_TONE_PRESETS,
  getNearestColorName,
  analyzeUndertone,
  analyzeSkinTone,
  getSeasonalPalette,
  getContrastRatio,
  generateHarmonies,
  deltaE2000
} from './colorEngine.js';

const quizSession = {
  active: false,
  step: 0,
  answers: {}
};

function extractColorsFromText(text) {
  const found = [];
  const seen = new Set();

  const addColor = (token, hex) => {
    const norm = normalizeHex(hex);
    if (norm && !seen.has(norm)) {
      seen.add(norm);
      found.push({ token, hex: norm });
    }
  };

  // 1. Match explicit hex codes (#RGB or #RRGGBB)
  const hexMatches = text.match(/#[0-9a-fA-F]{3,6}\b/g) || [];
  for (const m of hexMatches) {
    addColor(m, m);
  }

  // 2. Match rgb(r, g, b)
  const rgbRegex = /rgb\(\s*(\d{1,3})\s*,\s*(\d{1,3})\s*,\s*(\d{1,3})\s*\)/gi;
  let rgbMatch;
  while ((rgbMatch = rgbRegex.exec(text)) !== null) {
    const hex = rgbToHex(Number(rgbMatch[1]), Number(rgbMatch[2]), Number(rgbMatch[3]));
    addColor(rgbMatch[0], hex);
  }

  // 3. Match hsl(h, s%, l%)
  const hslRegex = /hsl\(\s*(\d{1,3})\s*,\s*(\d{1,3})%?\s*,\s*(\d{1,3})%?\s*\)/gi;
  let hslMatch;
  while ((hslMatch = hslRegex.exec(text)) !== null) {
    const rgb = hslToRgb(Number(hslMatch[1]), Number(hslMatch[2]), Number(hslMatch[3]));
    addColor(hslMatch[0], rgbToHex(rgb.r, rgb.g, rgb.b));
  }

  // 4. Match multi-word & single-word named colors (e.g. "hot pink" -> "hotpink", "sky blue" -> "skyblue")
  const COLOR_ALIASES = {
    'navy blue': '#000080',
    'olive green': '#556B2F',
    'baby blue': '#89CFF0',
    'wine red': '#6D1A36',
    'burnt orange': '#CC5500',
    'mustard yellow': '#CA8A04',
    'off white': '#F5F5F5'
  };
  const words = text.toLowerCase().replace(/[^a-z0-9\s-]/g, ' ').trim().split(/\s+/).filter(Boolean);
  for (let i = 0; i < words.length; i++) {
    const w3 = i + 2 < words.length ? `${words[i]}${words[i + 1]}${words[i + 2]}` : '';
    const w2 = i + 1 < words.length ? `${words[i]}${words[i + 1]}` : '';
    const w2Space = i + 1 < words.length ? `${words[i]} ${words[i + 1]}` : '';

    if (w3 && NAMED_COLORS[w3]) {
      addColor(`${words[i]} ${words[i + 1]} ${words[i + 2]}`, NAMED_COLORS[w3]);
      i += 2;
    } else if (w2Space && COLOR_ALIASES[w2Space]) {
      addColor(w2Space, COLOR_ALIASES[w2Space]);
      i += 1;
    } else if (w2 && NAMED_COLORS[w2]) {
      addColor(w2Space, NAMED_COLORS[w2]);
      i += 1;
    } else if (NAMED_COLORS[words[i]]) {
      addColor(words[i], NAMED_COLORS[words[i]]);
    }
  }

  return found;
}

function handleGeneralConversation(lower) {
  if (/^(hi|hello|hey|yo|hola|namaste|good morning|good afternoon|good evening)\b/.test(lower)) {
    return {
      title: 'Hey there! 👋',
      text: "I'm Chroma Analyst — your perceptual color & UI assistant. You can chat with me normally, inspect any color (like \"pink\" or \"#2E4057\"), drop a photo to extract its palette, or build a dark UI theme.",
      quickReplies: [
        'Find my color season',
        'Analyze pink',
        'Dark UI with cyan',
        'What is OKLCH?'
      ]
    };
  }

  if (/\b(how are you|how's it going|what's up|sup)\b/.test(lower)) {
    return {
      title: 'Doing great!',
      text: "All color engines are calibrated and ready. What are we working on today — an outfit palette, a UI theme, or checking contrast?",
      quickReplies: [
        'Dark monochrome UI + emerald',
        'Find my color season',
        'Contrast #121212 and #00E5FF'
      ]
    };
  }

  if (/\b(thank|thanks|thx|awesome|nice|cool|great|love it|perfect)\b/.test(lower)) {
    return {
      title: 'Happy to help!',
      text: 'Anytime! Feel free to paste another color, upload an image, or click Export Palette whenever you want CSS, Tailwind, JSON, or a PNG card.',
      quickReplies: [
        'Analyze #FF6B6B',
        'Find my color season'
      ]
    };
  }

  if (/\b(bye|goodbye|see ya|cya)\b/.test(lower)) {
    return {
      title: 'See you later!',
      text: 'Your saved palettes stay stored right in your browser whenever you come back.'
    };
  }

  if (/\b(what is oklch|explain oklch|why oklch)\b/.test(lower)) {
    return {
      title: 'What is OKLCH?',
      text: 'OKLCH (Lightness, Chroma, Hue) is a modern perceptually uniform color space. Unlike HSL, shifting the hue in OKLCH keeps perceived brightness consistent, which is why our UI sliders and harmonies use it.'
    };
  }

  if (/\b(what is cielab|explain cielab|what is lab|delta e|ita)\b/.test(lower)) {
    return {
      title: 'CIELAB, ΔE00 & ITA° Explained',
      text: 'CIELAB models human vision across Lightness (L*), green–red (a*), and blue–yellow (b*). We use CIEDE2000 (ΔE00) to measure perceptual color distance during image clustering, and ITA° (Individual Typology Angle) to classify Warm, Cool, and Neutral undertones.'
    };
  }

  if (/\b(what is wcag|explain wcag|contrast ratio)\b/.test(lower)) {
    return {
      title: 'WCAG 2.1 Contrast Ratios',
      text: 'WCAG 2.1 measures relative luminance difference between text and background: 3.0:1 passes AA Large (headings/icons), 4.5:1 passes AA Normal (body text), and 7.0:1 passes AAA Normal.'
    };
  }

  if (/\b(what can you do|help|features|how to use)\b/.test(lower)) {
    return {
      title: 'What I Can Do',
      text: 'I combine normal chat with client-side color science: inspect any #HEX, rgb(), hsl(), or named color; extract 5 dominant colors from any image via K-Means++; check WCAG 2.1 contrast; run a 3-step color season quiz; and generate live 6-token Dark UI themes.',
      quickReplies: [
        'Find my color season',
        'Analyze #2E4057',
        'Dark monochrome UI + emerald',
        'Contrast #121212 and #00E5FF'
      ]
    };
  }

  return null;
}

function handleQuizStep(text) {
  const lower = text.toLowerCase();

  if (quizSession.step === 1) {
    if (lower.includes('blue') || lower.includes('purple') || lower.includes('cool')) {
      quizSession.answers.veins = 'cool';
    } else if (lower.includes('green') || lower.includes('olive') || lower.includes('warm')) {
      quizSession.answers.veins = 'warm';
    } else {
      quizSession.answers.veins = 'neutral';
    }
    quizSession.step = 2;
    return {
      title: 'Color Season Diagnostic · Step 2 of 3',
      text: 'Which metal jewelry makes your skin look brighter and more rested?',
      quickReplies: [
        'Silver or Platinum',
        'Gold or Brass',
        'Both look equally good'
      ]
    };
  }

  if (quizSession.step === 2) {
    if (lower.includes('silver') || lower.includes('platinum') || lower.includes('white gold')) {
      quizSession.answers.metal = 'cool';
    } else if (lower.includes('gold') || lower.includes('brass')) {
      quizSession.answers.metal = 'warm';
    } else {
      quizSession.answers.metal = 'neutral';
    }
    quizSession.step = 3;
    return {
      title: 'Color Season Diagnostic · Step 3 of 3',
      text: 'How would you describe the natural contrast between your hair, eyes, and skin?',
      quickReplies: [
        'High contrast (deep hair, bright/dark eyes)',
        'Low-to-medium contrast (soft, blended)',
        'Bright & clear features'
      ]
    };
  }

  if (quizSession.step === 3) {
    let contrast = 'Medium';
    if (lower.includes('high') || lower.includes('deep') || lower.includes('dark')) {
      contrast = 'High';
    } else if (lower.includes('bright') || lower.includes('clear')) {
      contrast = 'Bright';
    } else {
      contrast = 'Low';
    }

    let coolScore = 0;
    let warmScore = 0;
    if (quizSession.answers.veins === 'cool') coolScore += 1;
    if (quizSession.answers.veins === 'warm') warmScore += 1;
    if (quizSession.answers.metal === 'cool') coolScore += 1;
    if (quizSession.answers.metal === 'warm') warmScore += 1;

    let undertone = 'Neutral';
    if (coolScore > warmScore) undertone = 'Cool';
    else if (warmScore > coolScore) undertone = 'Warm';

    const seasonData = getSeasonalPalette(undertone, contrast);
    quizSession.active = false;
    quizSession.step = 0;
    quizSession.answers = {};

    return {
      title: `Your Color Season: ${seasonData.season}`,
      text: `${seasonData.summary} ${seasonData.colorTypeAdvice} Best metals: ${seasonData.metals}.`,
      everydayColors: seasonData.everydayColors,
      metrics: [
        { label: 'Undertone', value: seasonData.undertone },
        { label: 'Contrast', value: seasonData.contrastLevel },
        { label: 'Season', value: seasonData.season }
      ],
      swatches: seasonData.swatches.map((s) => ({
        hex: s.hex,
        label: `${s.name} · ${s.role}`
      })),
      palette: {
        name: `${seasonData.season} Palette`,
        colors: seasonData.swatches.map((s) => ({
          name: s.name.toLowerCase().replace(/\s+/g, '-'),
          hex: s.hex,
          role: s.role
        }))
      },
      quickReplies: [
        'Retake color season quiz',
        'Dark monochrome UI + emerald'
      ]
    };
  }

  quizSession.active = false;
  return null;
}


function buildSkinToneResponse(hex, rawLabel = '') {
  const skin = analyzeSkinTone(hex);
  if (!skin) return null;
  const label = rawLabel ? `${rawLabel} (${skin.hex})` : skin.hex;
  return {
    heroColor: { hex: skin.hex, badge: `${skin.depth} · ${skin.undertone}`, sub: `Season: ${skin.season.season}` },
    title: `Skin Tone Analysis · ${label}`,
    text: `${skin.depth} skin depth (ITA ${skin.ita}°) with a ${skin.undertone} undertone. ${skin.season.colorTypeAdvice} Best metals: ${skin.season.metals}.`,
    everydayColors: skin.season.everydayColors,
    metrics: [
      { label: 'Depth (ITA°)', value: `${skin.depth} (${skin.ita}°)` },
      { label: 'Undertone', value: skin.undertone },
      { label: 'Season Match', value: skin.season.season },
      { label: 'CIELAB', value: `L*${skin.lab.L} a*${skin.lab.a} b*${skin.lab.b}` }
    ],
    swatches: [
      { hex: skin.hex, label: 'Skin Tone' },
      ...skin.season.swatches.map((sw) => ({ hex: sw.hex, label: `${sw.name} · ${sw.role}` }))
    ],
    palette: {
      name: `${skin.season.season} for ${skin.depth} Skin`,
      colors: skin.season.swatches.map((sw) => ({
        name: sw.name.toLowerCase().replace(/\s+/g, '-'),
        hex: sw.hex,
        role: sw.role
      }))
    }
  };
}



const COMMAND_DOCS = {
  analyze: {
    name: 'analyze',
    aliases: ['analyze', 'inspect', 'color'],
    summary: 'Inspect any color for its undertone (Warm/Cool/Neutral), ITA°, HSL/OKLCH/CIELAB values, WCAG contrast, harmonies, and 5-step shades.',
    usage: 'analyze <color>  (supports #HEX, rgb(), hsl(), or color names)',
    examples: ['Analyze #2E4057', 'Analyze hot pink', 'Analyze rgb(16, 185, 129)']
  },
  shades: {
    name: 'shades',
    aliases: ['shades', 'tints', 'scale', 'more shades'],
    summary: 'Generate a full 9-step (100–900) OKLCH tint & shade scale for any color, ready to copy or export as CSS/Tailwind.',
    usage: 'shades <color>  or  more shades of <color>',
    examples: ['shades hot pink', 'more shades of #2E4057', 'shades emerald']
  },
  outfit: {
    name: 'outfit matcher',
    aliases: ['outfit', 'matcher', 'outfit matcher', 'wardrobe'],
    summary: 'Build 3 complete outfit combinations (Smart Casual, Tonal Monochrome, Statement Contrast) around any clothing color.',
    usage: 'outfit matcher <color>  or  matcher <color>',
    examples: ['Outfit matcher hot pink', 'Outfit matcher navy blue', 'matcher olive']
  },
  compare: {
    name: 'compare',
    aliases: ['compare', 'diff', 'distance', 'delta'],
    summary: 'Compare two colors side-by-side with perceptual ΔE00 distance, OKLCH shifts (ΔL/ΔC/ΔH), and WCAG contrast.',
    usage: 'compare <color1> and <color2>',
    examples: ['Compare #FF69B4 and #EC4899', 'Compare navy blue and teal']
  },
  contrast: {
    name: 'contrast',
    aliases: ['contrast', 'wcag', 'check'],
    summary: 'Check the WCAG 2.1 contrast ratio between any two colors with AA/AAA badges and a swappable live preview.',
    usage: 'contrast <color1> and <color2>',
    examples: ['Contrast #121212 and #00E5FF', 'Contrast white and rebeccapurple']
  },
  gradient: {
    name: 'gradient',
    aliases: ['gradient', 'mesh', 'blend'],
    summary: 'Open the Live Gradient & Mesh Studio with Linear, Radial, and Mesh modes, an angle slider, and 1-click CSS copy.',
    usage: 'gradient <color1> and <color2>',
    examples: ['Gradient pink and peachpuff', 'Gradient #6366F1 and #EC4899']
  },
  ui: {
    name: 'dark ui',
    aliases: ['ui', 'dark ui', 'theme', 'monochrome'],
    summary: 'Generate a WCAG-checked 6-token Dark UI System with a live preview card and real-time OKLCH hue/lightness sliders.',
    usage: 'dark ui <accent color>',
    examples: ['Dark monochrome UI + emerald', 'Dark obsidian UI with cyan']
  },
  skin: {
    name: 'skin tone',
    aliases: ['skin', 'skin tone'],
    summary: 'Analyze skin depth (ITA°), undertone, best jewelry metals, seasonal palette, and everyday wearable colors.',
    usage: 'skin tone analyzer  or  analyze skin tone <#HEX>',
    examples: ['Skin tone analyzer', 'Analyze skin tone #CFA37E']
  },
  season: {
    name: 'color season',
    aliases: ['season', 'color season', 'quiz'],
    summary: 'Take a 3-step interactive diagnostic (vein color, jewelry metal, contrast) to find your personal Color Season.',
    usage: 'find my color season',
    examples: ['Find my color season']
  }
};

function buildHelpResponse(topic = '') {
  const clean = topic.trim().toLowerCase();
  if (clean) {
    const doc = Object.values(COMMAND_DOCS).find(
      (d) => d.name === clean || d.aliases.some((a) => clean.includes(a) || a.includes(clean))
    );
    if (doc) {
      return {
        title: `Command Guide · ${doc.name.toUpperCase()}`,
        text: doc.summary,
        helpDetail: {
          command: doc.name,
          usage: doc.usage,
          aliases: doc.aliases.join(', ')
        },
        quickReplies: doc.examples
      };
    }
    return {
      title: `No help entry for "${topic}"`,
      text: 'Available commands: analyze, shades, outfit matcher, contrast, gradient, dark ui, skin tone, and color season.',
      quickReplies: ['help analyze', 'help shades', 'help outfit', 'help gradient']
    };
  }

  const accents = ['#06B6D4', '#EC4899', '#10B981', '#F59E0B', '#A855F7', '#3B82F6', '#F97316', '#14B8A6'];
  const helpCards = Object.values(COMMAND_DOCS).map((d, idx) => ({
    name: d.name,
    usage: d.usage.split('  ')[0],
    summary: d.summary.split('.')[0] + '.',
    accent: accents[idx % accents.length]
  }));

  return {
    title: 'Chroma Analyst · Command Studio',
    text: 'Click any command card below—or type "help <command>" (e.g. help shades)—to see usage and live examples.',
    helpCards,
    quickReplies: [
      'help shades',
      'help outfit',
      'shades hot pink'
    ]
  };
}

function buildShadesResponse(colors) {
  const base = colors[0] ? colors[0].hex : '#6366F1';
  const analysis = analyzeUndertone(base);
  const ok = analysis.oklch;
  const friendly = getNearestColorName(base);

  const steps = [
    { scale: '100', L: 0.94, C: ok.C * 0.35 },
    { scale: '200', L: 0.86, C: ok.C * 0.55 },
    { scale: '300', L: 0.77, C: ok.C * 0.75 },
    { scale: '400', L: 0.68, C: ok.C * 0.92 },
    { scale: '500', L: ok.L, C: ok.C, exact: true },
    { scale: '600', L: Math.max(0.24, ok.L - 0.10), C: ok.C * 0.95 },
    { scale: '700', L: Math.max(0.20, ok.L - 0.20), C: ok.C * 0.85 },
    { scale: '800', L: Math.max(0.15, ok.L - 0.30), C: ok.C * 0.72 },
    { scale: '900', L: Math.max(0.11, ok.L - 0.40), C: ok.C * 0.58 }
  ];

  const swatches = steps.map((st) => {
    const hex = st.exact ? base : oklchToHex(st.L, st.C, ok.h);
    return {
      hex,
      label: st.exact ? `500 · Base` : `${st.scale}`
    };
  });

  return {
    heroColor: {
      hex: base,
      badge: '9-Step OKLCH Scale',
      sub: `${friendly} · Tints 100 → Shades 900`
    },
    title: `Color Shades & Tints · ${friendly} (${base})`,
    text: `Generated a 9-step perceptually uniform OKLCH scale (100–900) for ${friendly}. Click any card to copy its HEX or export as Tailwind/CSS variables.`,
    swatches,
    palette: {
      name: `${friendly} Scale`,
      colors: swatches.map((s, idx) => ({
        name: `${friendly.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${steps[idx].scale}`,
        hex: s.hex,
        role: s.label
      }))
    }
  };
}

function buildOutfitMatcherResponse(colors) {
  const base = colors[0] ? colors[0].hex : '#2E4057';
  const second = colors[1] ? colors[1].hex : null;
  const analysis = analyzeUndertone(base);
  const h = generateHarmonies(base);
  const ok = analysis.oklch;
  const lightTint = oklchToHex(Math.min(0.94, ok.L + 0.28), Math.max(0.02, ok.C * 0.25), ok.h);
  const deepShade = oklchToHex(Math.max(0.18, ok.L - 0.22), Math.max(0.02, ok.C * 0.5), ok.h);
  const isWarm = analysis.undertone === 'Warm';

  if (second) {
    const a2 = analyzeUndertone(second);
    const h2 = generateHarmonies(second);
    const bothWarm = analysis.undertone === 'Warm' || a2.undertone === 'Warm';
    const outfits = [
      {
        style: 'Smart Casual',
        pieces: [
          { role: 'Top', hex: base },
          { role: 'Bottom', hex: second },
          { role: 'Shoes', hex: bothWarm ? '#F5EFE6' : '#F4F7FA' },
          { role: 'Hardware', hex: bothWarm ? '#D4AF37' : '#C0C0C8' }
        ]
      },
      {
        style: 'Layered Editorial',
        pieces: [
          { role: 'Top', hex: base },
          { role: 'Bottom', hex: second },
          { role: 'Outerwear', hex: lightTint },
          { role: 'Shoes', hex: deepShade }
        ]
      },
      {
        style: 'Weekend Contrast',
        pieces: [
          { role: 'Top', hex: base },
          { role: 'Bottom', hex: second },
          { role: 'Shoes', hex: '#121215' },
          { role: 'Accent', hex: h2.complementary[1] }
        ]
      }
    ];
    const allSwatches = [
      { hex: base, label: 'Piece 1' },
      { hex: second, label: 'Piece 2' },
      { hex: lightTint, label: 'Layering Tint' },
      { hex: h2.complementary[1], label: 'Accent Pop' }
    ];
    return {
      title: `2-Piece Outfit Matcher · ${getNearestColorName(base)} + ${getNearestColorName(second)}`,
      text: `Built 3 complete outfits pairing ${base} (${analysis.undertone}) with ${second} (${a2.undertone}), plus matching shoes, outerwear, and hardware.`,
      outfits,
      swatches: allSwatches,
      palette: {
        name: `${base} + ${second} Outfit`,
        colors: allSwatches.map((s) => ({
          name: s.label.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
          hex: s.hex,
          role: s.label
        }))
      }
    };
  }

  const outfits = [
    {
      style: 'Smart Casual',
      pieces: [
        { role: 'Top', hex: base },
        { role: 'Bottom', hex: isWarm ? '#3B2820' : '#1E293B' },
        { role: 'Shoes', hex: isWarm ? '#F5EFE6' : '#F4F7FA' },
        { role: 'Hardware', hex: isWarm ? '#D4AF37' : '#C0C0C8' }
      ]
    },
    {
      style: 'Tonal Monochrome',
      pieces: [
        { role: 'Top', hex: lightTint },
        { role: 'Bottom', hex: base },
        { role: 'Shoes', hex: deepShade },
        { role: 'Accent', hex: h.analogous[2] }
      ]
    },
    {
      style: 'Statement Contrast',
      pieces: [
        { role: 'Top', hex: base },
        { role: 'Bottom', hex: isWarm ? '#E6DEC8' : '#CBD5E1' },
        { role: 'Shoes', hex: '#121215' },
        { role: 'Pop', hex: h.complementary[1] }
      ]
    }
  ];

  const allSwatches = [
    { hex: base, label: 'Base Piece' },
    { hex: h.complementary[1], label: 'Contrast Pop' },
    { hex: lightTint, label: 'Light Neutral' },
    { hex: deepShade, label: 'Deep Anchor' }
  ];

  return {
    title: `Outfit & Wardrobe Matcher · ${getNearestColorName(base)} (${base})`,
    text: `Built 3 complete outfit combinations around ${base} (${analysis.undertone} undertone). Click any swatch to copy its HEX.`,
    outfits,
    swatches: allSwatches,
    palette: {
      name: `${base} Outfit Palette`,
      colors: allSwatches.map((s) => ({
        name: s.label.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
        hex: s.hex,
        role: s.label
      }))
    }
  };
}

function buildGradientResponse(colors) {
  let c1 = colors[0] ? colors[0].hex : '#6366F1';
  let c2 = colors[1] ? colors[1].hex : null;
  let c3 = colors[2] ? colors[2].hex : null;

  if (!c2) {
    const h = generateHarmonies(c1);
    c2 = h.analogous[2];
    c3 = h.complementary[1];
  } else if (!c3) {
    const h = generateHarmonies(c2);
    c3 = h.analogous[2];
  }

  return {
    title: `Live Gradient & Mesh Studio · ${getNearestColorName(c1)} → ${getNearestColorName(c2)}`,
    text: 'Switch between Linear, Radial, and Mesh gradients, adjust the angle slider, and copy the ready-to-use CSS.',
    gradientData: { c1, c2, c3, angle: 135 },
    swatches: [
      { hex: c1, label: 'Stop 1' },
      { hex: c2, label: 'Stop 2' },
      { hex: c3, label: 'Mesh Accent' }
    ],
    palette: {
      name: 'Gradient Palette',
      colors: [
        { name: 'stop-1', hex: c1, role: 'Stop 1' },
        { name: 'stop-2', hex: c2, role: 'Stop 2' },
        { name: 'mesh-accent', hex: c3, role: 'Mesh Accent' }
      ]
    }
  };
}

function buildColorInspectionResponse(hex, rawToken) {
  const analysis = analyzeUndertone(hex);
  const harmonies = generateHarmonies(hex);
  const darkContrast = getContrastRatio(hex, '#0B0B0D');
  const lightContrast = getContrastRatio(hex, '#FFFFFF');

  const friendly = getNearestColorName(analysis.hex);
  const labelNote = rawToken && rawToken.toUpperCase() !== analysis.hex ? ` (${rawToken})` : ` (${friendly})`;

  const harmonySets = {
    All: [
      { hex: analysis.hex, label: 'Base' },
      { hex: harmonies.complementary[1], label: 'Complementary' },
      { hex: harmonies.analogous[0], label: 'Analogous -30°' },
      { hex: harmonies.analogous[2], label: 'Analogous +30°' },
      { hex: harmonies.triadic[1], label: 'Triadic 1' },
      { hex: harmonies.triadic[2], label: 'Triadic 2' }
    ],
    Complementary: [
      { hex: harmonies.complementary[0], label: 'Base' },
      { hex: harmonies.complementary[1], label: 'Complementary 180°' }
    ],
    Analogous: [
      { hex: harmonies.analogous[0], label: 'Analogous -30°' },
      { hex: harmonies.analogous[1], label: 'Base' },
      { hex: harmonies.analogous[2], label: 'Analogous +30°' }
    ],
    Split: [
      { hex: harmonies.splitComplementary[0], label: 'Base' },
      { hex: harmonies.splitComplementary[1], label: 'Split +150°' },
      { hex: harmonies.splitComplementary[2], label: 'Split +210°' }
    ],
    Triadic: [
      { hex: harmonies.triadic[0], label: 'Base' },
      { hex: harmonies.triadic[1], label: 'Triadic +120°' },
      { hex: harmonies.triadic[2], label: 'Triadic +240°' }
    ],
    Tetradic: [
      { hex: harmonies.tetradic[0], label: 'Base' },
      { hex: harmonies.tetradic[1], label: '+90°' },
      { hex: harmonies.tetradic[2], label: '+180°' },
      { hex: harmonies.tetradic[3], label: '+270°' }
    ]
  };
  const swatches = harmonySets.All;

  const ok = analysis.oklch;
  const shades = [
    { hex: oklchToHex(Math.min(0.95, ok.L + 0.24), ok.C * 0.7, ok.h), label: '+24% Tint' },
    { hex: oklchToHex(Math.min(0.92, ok.L + 0.12), ok.C * 0.88, ok.h), label: '+12% Tint' },
    { hex: analysis.hex, label: 'Base' },
    { hex: oklchToHex(Math.max(0.18, ok.L - 0.12), ok.C * 0.92, ok.h), label: '-12% Shade' },
    { hex: oklchToHex(Math.max(0.12, ok.L - 0.24), ok.C * 0.8, ok.h), label: '-24% Shade' }
  ];

  return {
    heroColor: { hex: analysis.hex, badge: `${analysis.undertone} Undertone`, sub: `ITA ${analysis.ita}° · OKLCH ${ok.h}°` },
    shades,
    title: `Color Inspection · ${analysis.hex}${labelNote}`,
    text: `${analysis.undertone} undertone. ${analysis.reason}`,
    metrics: [
      { label: 'HSL', value: `${analysis.hsl.h}° ${analysis.hsl.s}% ${analysis.hsl.l}%` },
      { label: 'OKLCH', value: `${analysis.oklch.L} ${analysis.oklch.C} ${analysis.oklch.h}°` },
      { label: 'CIELAB', value: `L*${analysis.lab.L} a*${analysis.lab.a} b*${analysis.lab.b}` },
      { label: 'ITA°', value: `${analysis.ita}°` },
      { label: 'vs #0B0B0D', value: `${darkContrast.ratio}:1 (${darkContrast.badge})` },
      { label: 'vs #FFFFFF', value: `${lightContrast.ratio}:1 (${lightContrast.badge})` }
    ],
    harmonySets,
    swatches,
    palette: {
      name: `${analysis.hex} Harmonies`,
      colors: swatches.map((s) => ({
        name: s.label.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
        hex: s.hex,
        role: s.label
      }))
    }
  };
}

function buildCompareResponse(hex1, hex2) {
  const a1 = analyzeUndertone(hex1);
  const a2 = analyzeUndertone(hex2);
  const de = Number(deltaE2000(a1.lab, a2.lab).toFixed(2));
  const contrast = getContrastRatio(hex1, hex2);
  const name1 = getNearestColorName(hex1);
  const name2 = getNearestColorName(hex2);

  let deLabel = 'High-Contrast / Opposite';
  if (de < 2) deLabel = 'Virtually Identical (ΔE < 2)';
  else if (de < 10) deLabel = 'Close Match / Subtle Shift';
  else if (de < 35) deLabel = 'Distinct Colors';

  const dL = Number((a2.oklch.L - a1.oklch.L).toFixed(2));
  const dC = Number((a2.oklch.C - a1.oklch.C).toFixed(3));
  let rawDh = Math.round(a2.oklch.h - a1.oklch.h);
  if (rawDh > 180) rawDh -= 360;
  if (rawDh < -180) rawDh += 360;

  return {
    title: `Color Comparison · ${name1} vs ${name2}`,
    text: `Perceptual distance is ΔE00 ${de} (${deLabel}), with a ${contrast.ratio}:1 WCAG contrast ratio (${contrast.badge}).`,
    comparePair: {
      c1: hex1,
      c2: hex2,
      name1,
      name2,
      de,
      deLabel,
      contrast,
      dL: `${dL >= 0 ? '+' : ''}${dL}`,
      dC: `${dC >= 0 ? '+' : ''}${dC}`,
      dH: `${rawDh >= 0 ? '+' : ''}${rawDh}°`
    },
    metrics: [
      { label: 'ΔE00 Distance', value: `${de}` },
      { label: 'WCAG Ratio', value: `${contrast.ratio}:1 (${contrast.badge})` },
      { label: 'Lightness ΔL', value: `${dL >= 0 ? '+' : ''}${dL}` },
      { label: 'Hue Shift ΔH', value: `${rawDh >= 0 ? '+' : ''}${rawDh}°` }
    ],
    swatches: [
      { hex: hex1, label: name1 },
      { hex: hex2, label: name2 }
    ],
    palette: {
      name: `${name1} vs ${name2}`,
      colors: [
        { name: 'color-1', hex: hex1, role: name1 },
        { name: 'color-2', hex: hex2, role: name2 }
      ]
    }
  };
}

function buildContrastResponse(hex1, hex2) {
  const c = getContrastRatio(hex1, hex2);
  return {
    title: `WCAG 2.1 Contrast · ${getNearestColorName(hex1)} vs ${getNearestColorName(hex2)}`,
    text: `Contrast ratio is ${c.ratio}:1 (${c.badge}). ${
      c.aaNormal
        ? 'Passes WCAG AA for normal body text (≥ 4.5:1).'
        : c.aaLarge
        ? 'Passes AA for large text/UI icons only (≥ 3.0:1). Increase lightness separation for body copy.'
        : 'Fails WCAG AA minimum contrast. Adjust lightness to reach at least 4.5:1.'
    }`,
    contrastPair: { fg: hex1, bg: hex2, ratio: c.ratio, badge: c.badge },
    metrics: [
      { label: 'Ratio', value: `${c.ratio}:1` },
      { label: 'AA Normal', value: c.aaNormal ? 'PASS' : 'FAIL' },
      { label: 'AA Large', value: c.aaLarge ? 'PASS' : 'FAIL' },
      { label: 'AAA Normal', value: c.aaaNormal ? 'PASS' : 'FAIL' }
    ],
    swatches: [
      { hex: hex1, label: 'Color 1' },
      { hex: hex2, label: 'Color 2' }
    ]
  };
}

function buildDarkUiThemeResponse(text, colors) {
  const lower = text.toLowerCase();
  let accentHex = '#10B981';
  let bgPrimary = '#09090B';
  let bgSurface = '#121215';
  let border = '#222228';
  let textPrimary = '#F4F4F6';
  let textMuted = '#8E8E98';

  if (colors.length > 0) {
    const sortedByChroma = [...colors].sort((a, b) => {
      const ca = analyzeUndertone(a.hex).chroma;
      const cb = analyzeUndertone(b.hex).chroma;
      return cb - ca;
    });
    const topChroma = sortedByChroma[0];
    if (analyzeUndertone(topChroma.hex).chroma > 10) {
      accentHex = topChroma.hex;
    } else if (lower.includes('monochrome')) {
      accentHex = '#F4F4F6';
    }
  } else if (lower.includes('monochrome')) {
    accentHex = '#E4E4E7';
  }

  const rgb = hexToRgb(accentHex);
  const ok = rgbToOklch(rgb.r, rgb.g, rgb.b);
  let adjL = ok.L;
  let guard = 0;
  while (getContrastRatio(accentHex, bgSurface).ratio < 4.5 && guard < 15) {
    adjL = Math.min(0.96, adjL + 0.03);
    accentHex = oklchToHex(adjL, ok.C, ok.h);
    guard++;
  }

  if (lower.includes('obsidian')) {
    bgPrimary = '#070709';
    bgSurface = '#101014';
  }

  const tokens = {
    'bg-primary': bgPrimary,
    'bg-surface': bgSurface,
    border,
    'text-primary': textPrimary,
    'text-muted': textMuted,
    accent: accentHex
  };

  const accentContrast = getContrastRatio(accentHex, bgSurface);
  const textContrast = getContrastRatio(textPrimary, bgSurface);

  const swatches = Object.entries(tokens).map(([role, hex]) => ({
    hex,
    label: role
  }));

  return {
    title: '6-Token Dark UI System',
    text: `Generated a dark monochrome UI token set with ${accentHex} as the primary accent (${accentContrast.ratio}:1 contrast on surface, ${textContrast.ratio}:1 primary text contrast). Adjust the live sliders below to fine-tune.`,
    uiPreview: {
      tokens,
      title: 'Chroma Surface Card',
      subtitle: 'Live token preview rendered with your generated 6-token dark UI system.',
      cta: 'Primary Action',
      badge: `${accentContrast.badge} · ${accentContrast.ratio}:1`
    },
    swatches,
    palette: {
      name: 'Dark UI System',
      colors: swatches.map((s) => ({
        name: s.label,
        hex: s.hex,
        role: s.label
      }))
    }
  };
}

function buildImageAnalysisResponse(text, uploadedPalette) {
  const lower = text.toLowerCase();
  const isUiRequest = /\b(ui|theme|interface|app|web|dark|design|token)\b/.test(lower);

  let weightedL = 0;
  let weightedChroma = 0;
  let warmWeight = 0;
  let coolWeight = 0;

  for (const c of uploadedPalette) {
    const w = c.percentage / 100;
    const u = analyzeUndertone(c.hex);
    weightedL += (c.lab ? c.lab.L : u.lab.L) * w;
    weightedChroma += u.chroma * w;
    if (u.undertone === 'Warm') warmWeight += c.percentage;
    if (u.undertone === 'Cool') coolWeight += c.percentage;
  }

  const overallTemp =
    warmWeight - coolWeight > 12 ? 'Warm' : coolWeight - warmWeight > 12 ? 'Cool' : 'Balanced Neutral';
  const mood =
    weightedL < 38
      ? 'Deep & Moody'
      : weightedL > 68
      ? 'Airy & Luminous'
      : weightedChroma > 32
      ? 'Vibrant & Expressive'
      : 'Muted & Editorial';

  const dominant = uploadedPalette[0];
  const harmonies = generateHarmonies(dominant.hex);

  if (isUiRequest) {
    const accentCandidate = [...uploadedPalette].sort(
      (a, b) => analyzeUndertone(b.hex).chroma - analyzeUndertone(a.hex).chroma
    )[0];
    const uiTheme = buildDarkUiThemeResponse('dark ui', [{ hex: accentCandidate.hex }]);
    return {
      title: 'K-Means Image → Dark UI System',
      text: `Extracted ${uploadedPalette.length} distinct CIELAB clusters (merged at ΔE00 < 8). Mood: ${mood} (${overallTemp}).`,
      metrics: [
        { label: 'Temperature', value: overallTemp },
        { label: 'Mood', value: mood },
        { label: 'Top Cluster', value: `${dominant.hex} (${dominant.percentage}%)` }
      ],
      swatches: uploadedPalette.map((c) => ({
        hex: c.hex,
        label: `${c.percentage}%`
      })),
      uiPreview: uiTheme.uiPreview,
      palette: {
        name: 'Image Extracted UI Palette',
        colors: uploadedPalette.map((c, idx) => ({
          name: `cluster-${idx + 1}`,
          hex: c.hex,
          role: `${c.percentage}%`
        }))
      }
    };
  }

  let recommendation = '';
  let extraSwatches = [];

  if (overallTemp === 'Warm') {
    extraSwatches = [
      { hex: '#FAF6EE', label: 'Match · Warm Ivory' },
      { hex: '#3B2820', label: 'Match · Espresso' },
      { hex: harmonies.complementary[1], label: 'Contrast Pop' }
    ];
    recommendation = 'Pair with warm ivory, espresso brown, or brushed brass accessories to keep the undertone cohesive.';
  } else if (overallTemp === 'Cool') {
    extraSwatches = [
      { hex: '#F4F7FA', label: 'Match · Crisp White' },
      { hex: '#1E293B', label: 'Match · Slate Navy' },
      { hex: harmonies.complementary[1], label: 'Contrast Pop' }
    ];
    recommendation = 'Pair with crisp glacier white, slate navy, or brushed silver hardware to echo the cool balance.';
  } else {
    extraSwatches = [
      { hex: '#121215', label: 'Match · Obsidian' },
      { hex: '#E4E4E7', label: 'Match · Mist Gray' },
      { hex: harmonies.complementary[1], label: 'Accent Pop' }
    ];
    recommendation = 'Balanced neutral temperature—works effortlessly with monochrome black/white anchors or a single jewel-tone accent.';
  }

  const allSwatches = [
    ...uploadedPalette.map((c) => ({ hex: c.hex, label: `${c.percentage}%` })),
    ...extraSwatches
  ];

  return {
    title: 'K-Means Image Palette Analysis',
    text: `Extracted ${uploadedPalette.length} distinct CIELAB clusters (merged at ΔE00 < 8). Overall mood is ${mood} with a ${overallTemp} temperature. ${recommendation}`,
    metrics: [
      { label: 'Temperature', value: overallTemp },
      { label: 'Mood', value: mood },
      { label: 'Dominant', value: `${dominant.hex} (${dominant.percentage}%)` }
    ],
    swatches: allSwatches,
    palette: {
      name: 'Extracted Image Palette',
      colors: uploadedPalette.map((c, idx) => ({
        name: `dominant-${idx + 1}`,
        hex: c.hex,
        role: `${c.percentage}%`
      }))
    }
  };
}

/**
 * Main conversational entry point
 */
export function processUserMessage(text = '', uploadedPalette = null) {
  const cleanText = (text || '').trim();
  const lower = cleanText.toLowerCase();

  if (Array.isArray(uploadedPalette) && uploadedPalette.length > 0) {
    quizSession.active = false;
    return buildImageAnalysisResponse(cleanText, uploadedPalette);
  }

  const isQuizTrigger = /\b(color season|find my.*season|what colors suit me|season quiz|retake.*quiz)\b/.test(lower);
  if (isQuizTrigger) {
    quizSession.active = true;
    quizSession.step = 1;
    quizSession.answers = {};
    return {
      title: 'Color Season Diagnostic · Step 1 of 3',
      text: 'Look at the veins on the inside of your wrist in natural daylight. What color do they appear?',
      quickReplies: [
        'Blue or Purple veins',
        'Green or Olive veins',
        'Mix of both / Hard to tell'
      ]
    };
  }

  if (quizSession.active && /^(?:cancel|stop|exit|quit|reset)\b/i.test(lower)) {
    quizSession.active = false;
    quizSession.step = 0;
    quizSession.answers = {};
    return {
      title: 'Quiz Cancelled',
      text: 'No problem! Ask about any color, run "help", or restart the Color Season quiz anytime.',
      quickReplies: ['Analyze #FF69B4', 'Outfit matcher navy and olive', 'help']
    };
  }

  const isExplicitCommand = /^(?:help|commands?|analyze|convert|shades?|tints?|outfit|matcher|compare|contrast|gradient|dark\s*ui|skin\s*tone|random|inspire|surprise)\b/i.test(lower) || /#[0-9a-fA-F]{3,6}\b/.test(cleanText);
  if (quizSession.active && !isExplicitCommand) {
    const stepReply = handleQuizStep(cleanText);
    if (stepReply) return stepReply;
  } else if (quizSession.active && isExplicitCommand) {
    quizSession.active = false;
  }

  if (/\b(what can you do|your features|who are you|about)\b/.test(lower)) {
    return buildHelpResponse('');
  }

  const helpMatch = lower.match(/^(?:help|commands?)\s*(.*)$/);
  if (helpMatch) {
    return buildHelpResponse(helpMatch[1]);
  }

  if (/\b(random|inspire|surprise me)\b/.test(lower)) {
    const curated = ['#FF69B4', '#06B6D4', '#10B981', '#F59E0B', '#A855F7', '#E11D48', '#2E4057', '#D97757'];
    const pick = curated[Math.floor(Math.random() * curated.length)];
    return buildColorInspectionResponse(pick, pick);
  }

  const colors = extractColorsFromText(cleanText);

  if (/\b(shades?|tints?|scale)\b/.test(lower)) {
    return buildShadesResponse(colors);
  }

  if (/\b(outfit|wardrobe|shirt|jacket|wear|clothes|dress|match)\b/.test(lower)) {
    return buildOutfitMatcherResponse(colors);
  }

  if (/\b(gradient|mesh|blend)\b/.test(lower)) {
    return buildGradientResponse(colors);
  }

  if (/\b(compare|diff|distance|delta)\b/.test(lower)) {
    if (colors.length >= 2) {
      return buildCompareResponse(colors[0].hex, colors[1].hex);
    }
    return {
      title: 'Compare Two Colors',
      text: 'Provide two colors to compare their perceptual ΔE00 distance, OKLCH shifts, and WCAG contrast.',
      quickReplies: ['Compare #FF69B4 and #EC4899', 'Compare navy blue and teal']
    };
  }

  if (colors.length >= 2 && (/\b(contrast|vs|and|against|wcag|check)\b/.test(lower) || (colors.length === 2 && !/\b(ui|theme|dark)\b/.test(lower)))) {
    return buildContrastResponse(colors[0].hex, colors[1].hex);
  }

  if (/\b(ui|ux|theme|dark\s*mode|monochrome|obsidian|interface|palette|system)\b/.test(lower)) {
    return buildDarkUiThemeResponse(cleanText, colors);
  }

  if (/\bskin\s*tone\b/.test(lower)) {
    if (colors.length >= 1) {
      const preset = SKIN_TONE_PRESETS.find((p) => p.hex === colors[0].hex);
      return buildSkinToneResponse(colors[0].hex, preset ? preset.name : '');
    }
    return {
      title: 'Select a Skin Tone to Analyze',
      text: 'Click any skin tone below (or use the Skin Tone tab in the Color Studio sidebar) to analyze ITA° depth, undertone, and matching seasonal colors.',
      swatchAction: 'analyzeSkin',
      swatches: SKIN_TONE_PRESETS.map((p) => ({ hex: p.hex, label: p.name }))
    };
  }

  if (colors.length >= 1) {
    return buildColorInspectionResponse(colors[0].hex, colors[0].token);
  }

  const bareHex = cleanText.match(/\b([0-9a-fA-F]{6})\b/);
  if (bareHex) {
    const norm = resolveColorToken(bareHex[1]);
    if (norm) return buildColorInspectionResponse(norm, bareHex[1]);
  }

  const conversational = handleGeneralConversation(lower);
  if (conversational) return conversational;

  return {
    title: 'Chroma Analyst Ready',
    text: 'Try asking me about any color (like "pink", "#2E4057", or "rgb(16, 185, 129)"), compare two colors for WCAG contrast, upload an image, or ask about OKLCH, CIELAB, or your personal color season.',
    quickReplies: [
      'Find my color season',
      'Analyze pink',
      'Dark monochrome UI + emerald',
      'Contrast #121212 and #00E5FF'
    ]
  };
}
