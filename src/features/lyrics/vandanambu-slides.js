/**
 * VakyaCast LT — Song #139 (వందనంబొనర్తుమో ప్రభో ప్రభో) 13-Slide Per-Word Kinetic Manifest
 * Row-based multi-word layout so key words animate independently (ప్రభో×2, తండ్రి/తనయ, దాత/క్రీస్తు/నాథ/రక్షకా, వెండి/పసిడి)
 * and equal rhyming couplets (S04, S06, S08, S10, S12) maintain balanced 2+2 scale with zero squished strips.
 */
export const INK = Object.freeze({
  's01_l1.png': [1414, 165], 's01_w1.png': [473, 328],  's01_w2.png': [473, 328],
  's02_l1.png': [682, 132],  's02_w1.png': [443, 193],  's02_w2.png': [519, 130],  's02_l3.png': [940, 284],
  's03_l1.png': [658, 126],  's03_l2.png': [1206, 315],
  's04_l1.png': [986, 194],  's04_l2.png': [938, 199],  's04_l3.png': [961, 189],  's04_l4.png': [951, 152],
  's05_l1.png': [1030, 191], 's05_l2.png': [1047, 285], 's05_l3.png': [1429, 187],
  's06_l1.png': [912, 182],  's06_l2.png': [908, 126],  's06_l3.png': [875, 182],  's06_l4.png': [894, 172],
  's07_l1.png': [1054, 183], 's07_l2.png': [1121, 140], 's07_t1.png': [307, 171],  's07_t2.png': [339, 274], 's07_t3.png': [289, 243], 's07_t4.png': [420, 273],
  's08_l1.png': [601, 151],  's08_l2.png': [959, 179],  's08_l3.png': [887, 171],  's08_l4.png': [896, 170],
  's09_w1.png': [613, 137],  's09_w2.png': [293, 138],  's09_w3.png': [307, 138],  's09_l2.png': [756, 215], 's09_l3.png': [1747, 280],
  's10_l1.png': [611, 146],  's10_l2.png': [1214, 150], 's10_l3.png': [1273, 179], 's10_l4.png': [540, 251],
  's11_l1.png': [1123, 156], 's11_l2.png': [717, 154],  's11_l3.png': [1815, 251],
  's12_l1.png': [710, 148],  's12_l2.png': [1025, 217], 's12_l3.png': [837, 187],  's12_l4.png': [978, 230],
  's13_l1.png': [1485, 171], 's13_l2.png': [854, 180],  's13_l3.png': [2026, 259]
});

export const W_IVORY = Object.freeze([1.0, 0.992, 0.972]);
export const W_GOLD  = Object.freeze([1.0, 0.94, 0.78]);
export const W_SILV  = Object.freeze([0.88, 0.93, 1.0]);

// Each row: { gapAfter?, wordGap?, items: [{ f, w, anim, delay, dur?, tint?, edge?, echo? }] }
// anim: 'mask_up' | 'mask_down' | 'punch' | 'slide_l' | 'slide_r' | 'rack_focus' | 'part_up' | 'part_down' | 'expand'
export const SLIDE_DEFS = Object.freeze([
  // S01 (C1 — Floor-mask rise + 2 separate ప్రభో beat impacts + cathedral echo!)
  { vid: 'vc_139_c1_candles.mp4', gap: 0.24, dirY: 0.9, camPush: 0.45, rows: [
    { items: [{ f: 's01_l1.png', w: 11.4, anim: 'mask_up', delay: 0.0, dur: 0.75, tint: W_IVORY }] },
    { wordGap: 0.75, items: [
      { f: 's01_w1.png', w: 5.0, anim: 'punch', delay: 0.50, dur: 0.70, tint: W_IVORY },
      { f: 's01_w2.png', w: 5.0, anim: 'punch', delay: 0.95, dur: 0.70, tint: W_GOLD, echo: true }
    ]}
  ]},
  // S02 (C1 — Trinitarian 3-Beam Volumetric Spotlights: తండ్రి -> తనయ -> శుద్ధాత్ముడా!)
  { vid: 'vc_139_c1_candles.mp4', gap: 0.22, dirY: 1.15, trinityBeams: true, camOrbit: 0.55, rows: [
    { items: [{ f: 's02_l1.png', w: 7.0, anim: 'mask_down', delay: 0.0, dur: 0.65, tint: W_IVORY }] },
    { wordGap: 0.55, items: [
      { f: 's02_w1.png', w: 4.7, anim: 'punch', delay: 0.45, dur: 0.68, tint: W_IVORY },
      { f: 's02_w2.png', w: 5.4, anim: 'punch', delay: 0.92, dur: 0.68, tint: W_IVORY }
    ]},
    { items: [{ f: 's02_l3.png', w: 8.8, anim: 'punch', delay: 1.40, dur: 0.80, tint: W_GOLD }] }
  ]},
  // S03 (C1 — Closing Bow + Upward 3D Golden Silk Light Ribbon)
  { vid: 'vc_139_c1_candles.mp4', gap: 0.22, dirY: 1.0, ribbon: true, rows: [
    { items: [{ f: 's03_l1.png', w: 7.4, anim: 'mask_down', delay: 0.0, dur: 0.70, tint: W_IVORY }] },
    { items: [{ f: 's03_l2.png', w: 11.6, anim: 'expand', delay: 0.45, dur: 0.95, tint: W_GOLD }] }
  ]},
  // S04 (V1 A — 2+2 Symmetrical Rhyming Couplet: optical rack-focus + opposing glides locking on బ్రోచియు/గాచియు)
  { vid: 'vc_139_v1_bokeh.mp4', gap: 0.14, dirY: 0.75, rows: [
    { items: [{ f: 's04_l1.png', w: 7.7, anim: 'rack_focus', delay: 0.0,  dur: 0.85, tint: W_IVORY }] },
    { gapAfter: 0.42, items: [{ f: 's04_l2.png', w: 7.3, anim: 'slide_l', delay: 0.35, dur: 0.75, tint: W_IVORY }] },
    { items: [{ f: 's04_l3.png', w: 7.5, anim: 'rack_focus', delay: 0.80, dur: 0.85, tint: W_IVORY }] },
    { items: [{ f: 's04_l4.png', w: 7.4, anim: 'slide_r', delay: 1.15, dur: 0.75, tint: W_GOLD }] }
  ]},
  // S05 (V1 B — Center Hero Punch FIRST + Anamorphic Gold Flare + Top/Bottom Sandwich Parting!)
  { vid: 'vc_139_v1_bokeh.mp4', gap: 0.22, dirY: 1.35, flare: true, rows: [
    { items: [{ f: 's05_l1.png', w: 8.3,  anim: 'part_up',   delay: 0.48, dur: 0.75, tint: W_IVORY }] },
    { items: [{ f: 's05_l2.png', w: 9.4,  anim: 'punch',     delay: 0.0,  dur: 0.72, tint: W_GOLD }] },
    { items: [{ f: 's05_l3.png', w: 11.5, anim: 'part_down', delay: 0.62, dur: 0.75, tint: W_IVORY }] }
  ]},
  // S06 (V2 A — Balanced 2+2 Twilight Confession: humble downward settle -> warm mercy rise)
  { vid: 'vc_139_v2_twilight.mp4', gap: 0.16, dirY: -0.45, rows: [
    { items: [{ f: 's06_l1.png', w: 7.5, anim: 'mask_down', delay: 0.0,  dur: 0.85, tint: W_SILV }] },
    { gapAfter: 0.42, items: [{ f: 's06_l2.png', w: 7.5, anim: 'mask_down', delay: 0.38, dur: 0.85, tint: W_SILV }] },
    { items: [{ f: 's06_l3.png', w: 7.2, anim: 'mask_up',   delay: 0.85, dur: 0.85, tint: W_IVORY }] },
    { items: [{ f: 's06_l4.png', w: 7.4, anim: 'mask_up',   delay: 1.20, dur: 0.85, tint: W_GOLD }] }
  ]},
  // S07 (V2 B — Rising Dawn Horizon + 4-Beat Separate Royal Title Punch: దాత · క్రీస్తు · నాథ · రక్షకా!)
  { vid: 'vc_139_v2_dawn.mp4', gap: 0.22, dirY: 0.85, horizon: true, lowerCushion: 1.55, flare: true, rows: [
    { items: [{ f: 's07_l1.png', w: 8.6, anim: 'slide_l', delay: 0.0,  dur: 0.70, tint: W_IVORY }] },
    { items: [{ f: 's07_l2.png', w: 9.2, anim: 'slide_r', delay: 0.32, dur: 0.70, tint: W_IVORY }] },
    { wordGap: 0.36, items: [
      { f: 's07_t1.png', w: 2.35, anim: 'punch', delay: 0.75, dur: 0.55, tint: W_IVORY },
      { f: 's07_t2.png', w: 2.60, anim: 'punch', delay: 1.05, dur: 0.55, tint: W_IVORY },
      { f: 's07_t3.png', w: 2.20, anim: 'punch', delay: 1.35, dur: 0.55, tint: W_IVORY },
      { f: 's07_t4.png', w: 3.20, anim: 'punch', delay: 1.65, dur: 0.60, tint: W_IVORY }
    ]}
  ]},
  // S08 (V3 A — Balanced 2+2 Consecration: upward floor-mask offering + 3D ascending silk ribbon)
  { vid: 'vc_139_v3_streams.mp4', gap: 0.14, dirY: 1.2, ribbon: true, rows: [
    { items: [{ f: 's08_l1.png', w: 5.0, anim: 'mask_up', delay: 0.0,  dur: 0.72, tint: W_IVORY }] },
    { gapAfter: 0.38, items: [{ f: 's08_l2.png', w: 7.9, anim: 'mask_up', delay: 0.30, dur: 0.70, tint: W_IVORY }] },
    { items: [{ f: 's08_l3.png', w: 7.3, anim: 'mask_up', delay: 0.72, dur: 0.72, tint: W_IVORY }] },
    { items: [{ f: 's08_l4.png', w: 7.4, anim: 'mask_up', delay: 1.05, dur: 0.75, tint: W_GOLD }] }
  ]},
  // S09 (V3 B — Semantic Material Glints: వెండి silver + పసిడి gold + జ్ఞానమంత pearl -> సేవకై యంగీకరించుమా!)
  { vid: 'vc_139_v3_streams.mp4', gap: 0.22, dirY: 1.0, rows: [
    { wordGap: 0.35, items: [
      { f: 's09_w1.png', w: 5.0, anim: 'mask_up', delay: 0.0,  dur: 0.65, tint: W_IVORY },
      { f: 's09_w2.png', w: 2.4, anim: 'punch',   delay: 0.38, dur: 0.62, tint: W_SILV, edge: 'silver' },
      { f: 's09_w3.png', w: 2.5, anim: 'punch',   delay: 0.72, dur: 0.62, tint: W_GOLD, edge: 'gold' }
    ]},
    { items: [{ f: 's09_l2.png', w: 6.4,  anim: 'rack_focus', delay: 1.08, dur: 0.70, tint: W_IVORY }] },
    { items: [{ f: 's09_l3.png', w: 11.6, anim: 'expand',     delay: 1.45, dur: 0.85, tint: W_GOLD }] }
  ]},
  // S10 (V4 A — Balanced 2+2 Harvest Wind Drift: lateral breeze glides into commanding దీర్చుము!)
  { vid: 'vc_139_v4_wheat.mp4', gap: 0.14, dirY: 0.55, windX: 1.45, rows: [
    { items: [{ f: 's10_l1.png', w: 5.0,  anim: 'slide_l', delay: 0.0,  dur: 0.72, tint: W_IVORY }] },
    { gapAfter: 0.34, items: [{ f: 's10_l2.png', w: 9.8, anim: 'slide_l', delay: 0.32, dur: 0.72, tint: W_IVORY }] },
    { items: [{ f: 's10_l3.png', w: 10.2, anim: 'slide_r', delay: 0.75, dur: 0.75, tint: W_IVORY }] },
    { items: [{ f: 's10_l4.png', w: 4.5,  anim: 'punch',   delay: 1.15, dur: 0.70, tint: W_GOLD }] }
  ]},
  // S11 (V4 B — Volumetric Organic Solar Rays + Camera Dolly-In behind నీతి సూర్యుడా!)
  { vid: 'vc_139_v4_sun.mp4', gap: 0.22, dirY: 0.8, corona: true, camPush: 0.75, rows: [
    { items: [{ f: 's11_l1.png', w: 9.6,  anim: 'mask_up', delay: 0.0,  dur: 0.70, tint: W_IVORY }] },
    { items: [{ f: 's11_l2.png', w: 6.8,  anim: 'mask_up', delay: 0.38, dur: 0.68, tint: W_IVORY }] },
    { items: [{ f: 's11_l3.png', w: 11.6, anim: 'expand',  delay: 0.82, dur: 0.95, tint: W_GOLD }] }
  ]},
  // S12 (V5 A — Expanding Sanctuary: outward Z-expansion + camera pullback mirroring "పెద్దజేసి పెంచుము"!)
  { vid: 'vc_139_v5_sunrise.mp4', gap: 0.16, dirY: 1.1, expandZ: true, horizon: true, lowerCushion: true, rows: [
    { items: [{ f: 's12_l1.png', w: 5.8, anim: 'expand',  delay: 0.0,  dur: 0.75, tint: W_IVORY }] },
    { gapAfter: 0.36, items: [{ f: 's12_l2.png', w: 8.4, anim: 'expand', delay: 0.35, dur: 0.80, tint: W_IVORY }] },
    { items: [{ f: 's12_l3.png', w: 7.0, anim: 'slide_l', delay: 0.82, dur: 0.75, tint: W_IVORY }] },
    { items: [{ f: 's12_l4.png', w: 8.2, anim: 'punch',   delay: 1.20, dur: 0.75, tint: W_GOLD }] }
  ]},
  // S13 (V5 B — Parting Shadow Curtain + Forceful ద్రోయుము Impact + Downward Grace Waterfall!)
  { vid: 'vc_139_v5_sunrise.mp4', gap: 0.20, dirY: -1.85, curtain: true, lowerCushion: true, rows: [
    { items: [{ f: 's13_l1.png', w: 11.2, anim: 'mask_down', delay: 0.0,  dur: 0.72, tint: W_IVORY }] },
    { items: [{ f: 's13_l2.png', w: 8.2,  anim: 'punch',     delay: 0.55, dur: 0.65, tint: W_IVORY }] },
    { items: [{ f: 's13_l3.png', w: 11.6, anim: 'expand',    delay: 1.10, dur: 0.95, tint: W_GOLD }] }
  ]}
]);
