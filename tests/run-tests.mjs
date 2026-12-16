import assert from 'node:assert/strict';
import {
  hexToRgb,
  rgbToHex,
  rgbToLab,
  deltaE2000,
  rgbToOklch,
  oklchToHex,
  analyzeUndertone,
  analyzeSkinTone,
  getContrastRatio,
  generateHarmonies,
  getNearestColorName
} from '../colorEngine.js';
import { processUserMessage } from '../chatBrain.js';

// 1. Color conversions & perceptual math
assert.deepEqual(hexToRgb('#FF69B4'), { r: 255, g: 105, b: 180 });
assert.equal(rgbToHex(255, 105, 180), '#FF69B4');

const lab1 = rgbToLab(255, 105, 180);
const lab2 = rgbToLab(255, 105, 180);
assert.equal(deltaE2000(lab1, lab2), 0);

const ok = rgbToOklch(255, 105, 180);
assert.ok(ok.L > 0.6 && ok.L < 0.8);
assert.match(oklchToHex(ok.L, ok.C, ok.h), /^#[0-9A-F]{6}$/);

// 2. Undertone & Skin Tone
assert.equal(analyzeUndertone('#C85A32').undertone, 'Warm');
const skin = analyzeSkinTone('#CFA37E');
assert.ok(skin && skin.season && skin.season.season);

// 3. WCAG 2.1 Contrast
const bw = getContrastRatio('#FFFFFF', '#000000');
assert.equal(bw.ratio, 21);
assert.equal(bw.aaaNormal, true);

// 4. Harmonies & Named Colors
const harm = generateHarmonies('#6366F1');
assert.equal(harm.tetradic.length, 4);
assert.equal(getNearestColorName('#FF69B4'), 'Hot Pink');

// 5. Chat Brain Commands
const mockPalette = [
  { hex: '#D97757', percentage: 45, lab: rgbToLab(217, 119, 87) },
  { hex: '#2E4057', percentage: 35, lab: rgbToLab(46, 64, 87) },
  { hex: '#F4EFEA', percentage: 20, lab: rgbToLab(244, 239, 234) }
];

const cmds = [
  ['help', null],
  ['help shades', null],
  ['shades hot pink', null],
  ['outfit matcher black', null],
  ['outfit matcher white and black', null],
  ['compare #FF69B4 and #EC4899', null],
  ['contrast #FFFFFF #121216', null],
  ['gradient #FF69B4 #4F46E5', null],
  ['dark ui #4F46E5', null],
  ['skin tone', null],
  ['inspire me', null],
  ['analyze this photo', mockPalette]
];

for (const [msg, pal] of cmds) {
  const res = processUserMessage(msg, pal);
  assert.ok(res && typeof res === 'object' && res.title, `Expected valid response for: ${msg}`);
}

console.log(`All ${cmds.length} command tests and color science assertions passed.`);
