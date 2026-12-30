/**
 * VakyaCast LT — Song #139 (వందనంబొనర్తుమో ప్రభో ప్రభో) Real Per-Word 3D Kinetic Engine
 * Strictly isolated to te_139; lazy-loaded as vendor/vandanambu_139_webgl.js.
 * Implements AE-style clip-mask reveals, scale-punch impacts, opposing lateral glides,
 * optical rack-focus, 3 volumetric spotlight shafts, anamorphic gold flare, shadow curtain split,
 * and downward 1,200-particle grace waterfall (ADR-005 compliant).
 */
import * as THREE from 'three';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { INK, W_IVORY, W_GOLD, SLIDE_DEFS } from './vandanambu-slides.js';
import { createVolumetricProps } from './vandanambu-props.js';

function clamp01(v) { return Math.max(0, Math.min(1, v)); }
function easeOutCubic(t) { return 1 - Math.pow(1 - clamp01(t), 3); }
function easeOutQuint(t) { return 1 - Math.pow(1 - clamp01(t), 5); }
function easeOutBack(t) {
  const c1 = 1.45, c3 = c1 + 1;
  return 1 + c3 * Math.pow(clamp01(t) - 1, 3) + c1 * Math.pow(clamp01(t) - 1, 2);
}

function disposeVideoEl(vid) {
  if (!vid) return;
  try { vid.pause(); } catch (_) {}
  try { vid.removeAttribute('src'); vid.load(); } catch (_) {}
}

function mount(containerEl, opts = {}) {
  if (!containerEl) return null;
  const isPreview = Boolean(opts.isPreview);
  const baseUrl = String(opts.baseUrl || '').replace(/\/+$/, '');
  const texPrefix = `${baseUrl}/assets/vandanambu_tex/`;
  const vidPrefix = `${baseUrl}/backgrounds/vandanambu/`;

  const getSize = () => ({
    w: Math.max(320, containerEl.clientWidth || (isPreview ? 640 : 1920)),
    h: Math.max(180, containerEl.clientHeight || (isPreview ? 360 : 1080))
  });
  let { w: W, h: H } = getSize();

  const renderer = new THREE.WebGLRenderer({ antialias: !isPreview, powerPreference: 'high-performance', alpha: false });
  renderer.setSize(W, H, false);
  renderer.setPixelRatio(isPreview ? 1 : Math.min(window.devicePixelRatio || 1, 1.5));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.02;
  renderer.domElement.className = 'vc-139-webgl-canvas';
  renderer.domElement.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;display:block;pointer-events:none;z-index:9;';
  containerEl.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x040509);
  const camera = new THREE.PerspectiveCamera(42, W / H, 0.1, 80);
  camera.position.set(0, 0, 10.5);

  let composer = null;
  if (!isPreview) {
    composer = new EffectComposer(renderer);
    composer.addPass(new RenderPass(scene, camera));
    // Strict 1.16 threshold: settled text <= 1.00 NEVER blows out into white blobs!
    composer.addPass(new UnrealBloomPass(new THREE.Vector2(W, H), 0.36, 0.42, 1.16));
  }

  // ---- 2-Slot Crossfading Video Cyclorama (ADR-005 GPU-budget compliant) ----
  function makeVideoSlot() {
    const vid = document.createElement('video');
    vid.crossOrigin = 'anonymous';
    vid.loop = true; vid.muted = true; vid.playsInline = true; vid.preload = 'auto';
    const tex = new THREE.VideoTexture(vid);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.minFilter = THREE.LinearFilter; tex.magFilter = THREE.LinearFilter;
    return { vid, tex, url: '' };
  }
  const slotA = makeVideoSlot(), slotB = makeVideoSlot();
  let activeSlot = 0, vidMix = 0.0;

  function setVideoTarget(fname) {
    const url = vidPrefix + fname;
    const cur = activeSlot === 0 ? slotA : slotB;
    if (cur.url === url) { if (cur.vid.paused) cur.vid.play().catch(() => {}); return; }
    const nextIdx = activeSlot === 0 ? 1 : 0;
    const nxt = nextIdx === 0 ? slotA : slotB;
    nxt.url = url; nxt.vid.src = url; nxt.vid.currentTime = 0; nxt.vid.play().catch(() => {});
    activeSlot = nextIdx;
  }

  const bgMat = new THREE.ShaderMaterial({
    uniforms: {
      uTexA: { value: slotA.tex }, uTexB: { value: slotB.tex }, uMix: { value: 0.0 },
      uCurtainSplit: { value: 1.0 }, uHorizonGlow: { value: 0.0 }, uLowerCushion: { value: 0.0 }
    },
    vertexShader: `varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0); }`,
    fragmentShader: `
      uniform sampler2D uTexA; uniform sampler2D uTexB; uniform float uMix;
      uniform float uCurtainSplit; uniform float uHorizonGlow; uniform float uLowerCushion;
      varying vec2 vUv;
      void main() {
        vec3 col = mix(texture2D(uTexA, vUv).rgb, texture2D(uTexB, vUv).rgb, uMix);
        col = col / (1.0 + col * 0.72);
        vec2 d = vUv - 0.5;
        float r = length(d * vec2(0.85, 1.15));
        col *= (1.0 - 0.72 * exp(-r * r * 2.1)) * mix(0.24, 0.76, smoothstep(0.98, 0.22, r));
        col *= 1.0 - clamp(smoothstep(0.58, 0.02, vUv.y) * 0.52 * uLowerCushion, 0.0, 0.78);
        col += vec3(0.48, 0.28, 0.10) * exp(-pow((vUv.y - 0.14) * 4.8, 2.0)) * uHorizonGlow;
        float distX = abs(vUv.x - 0.5) * 2.0;
        float openZone = smoothstep(uCurtainSplit + 0.14, uCurtainSplit - 0.12, distX);
        float seamGlow = exp(-pow((distX - uCurtainSplit) * 14.0, 2.0)) * (1.0 - smoothstep(0.85, 1.0, uCurtainSplit)) * 0.65;
        col = mix(col * 0.06, col, openZone) + vec3(1.25, 0.88, 0.34) * seamGlow;
        gl_FragColor = vec4(col, 1.0);
      }
    `,
    depthWrite: false
  });
  const bgMesh = new THREE.Mesh(new THREE.PlaneGeometry(38, 21.4), bgMat);
  bgMesh.position.set(0, 0, -14);
  scene.add(bgMesh);

  // ---- 3D GPU Bokeh Particle River (Reverses to Downward Grace Waterfall on S13!) ----
  const pCount = isPreview ? 450 : 1200;
  const pPos = new Float32Array(pCount * 3), pSeed = new Float32Array(pCount * 3);
  for (let i = 0; i < pCount; i++) {
    pPos[i * 3] = (Math.random() - 0.5) * 26; pPos[i * 3 + 1] = (Math.random() - 0.5) * 15; pPos[i * 3 + 2] = -9 + Math.random() * 12.5;
    pSeed[i * 3] = Math.random() * 6.2831; pSeed[i * 3 + 1] = 0.4 + Math.random() * 1.4; pSeed[i * 3 + 2] = Math.random();
  }
  const pGeo = new THREE.BufferGeometry();
  pGeo.setAttribute('position', new THREE.BufferAttribute(pPos, 3));
  pGeo.setAttribute('aSeed', new THREE.BufferAttribute(pSeed, 3));
  const pMat = new THREE.ShaderMaterial({
    uniforms: { uTime: { value: 0 }, uDirY: { value: 1.0 }, uWindX: { value: 0.0 } },
    vertexShader: `
      attribute vec3 aSeed; uniform float uTime; uniform float uDirY; uniform float uWindX;
      varying float vAlpha; varying float vWarm;
      void main() {
        vec3 p = position; float t = uTime * (0.22 * aSeed.y);
        p.y = mod(p.y + t * 1.45 * uDirY + 7.5, 15.0) - 7.5;
        p.x = mod(p.x + t * 1.15 * uWindX + sin(t * 1.4 + aSeed.x) * 0.48 + 13.0, 26.0) - 13.0;
        vec4 mv = modelViewMatrix * vec4(p, 1.0); gl_Position = projectionMatrix * mv;
        float dist = max(1.8, -mv.z);
        gl_PointSize = clamp((34.0 * (0.42 + aSeed.z * 1.1)) / dist, 1.5, 22.0);
        vAlpha = (0.55 + 0.45 * sin(uTime * 1.7 + aSeed.x * 3.0)) * smoothstep(18.0, 4.0, dist) * 0.52;
        vWarm = aSeed.z;
      }
    `,
    fragmentShader: `
      varying float vAlpha; varying float vWarm;
      void main() {
        float d = length(gl_PointCoord - 0.5); if (d > 0.5) discard;
        vec3 col = mix(vec3(1.05, 0.90, 0.68), vec3(1.48, 1.06, 0.42), vWarm);
        gl_FragColor = vec4(col, smoothstep(0.5, 0.06, d) * 0.66 * vAlpha);
      }
    `,
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending
  });
  scene.add(new THREE.Points(pGeo, pMat));

  // ---- Volumetric 3D Props (Trinity Light Shafts, Anamorphic Flare, Solar Rays, Silk Ribbon, FG Bokeh) ----
  const { trinityBeams, flareMat, coronaMat, ribbonMat, fgBokehMat } = createVolumetricProps(scene);

  // ---- Per-Word Kinetic Text Shader (True AE Clip-Mask + Optical Rack-Focus + Impact Flash!) ----
  const texLoader = new THREE.TextureLoader();
  texLoader.setCrossOrigin('anonymous');
  const texCache = new Map();
  function getTex(fname) {
    if (texCache.has(fname)) return texCache.get(fname);
    const t = texLoader.load(texPrefix + fname);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = isPreview ? 1 : 4;
    texCache.set(fname, t);
    return t;
  }

  function makeWordMesh(spec, x, y, z, isEcho = false) {
    const [iw, ih] = INK[spec.f] || [800, 200];
    const h = spec.w / (iw / ih);
    const edgeCol = spec.edge === 'silver' ? new THREE.Color(1.45, 1.55, 1.75) : new THREE.Color(1.75, 1.24, 0.44);
    const mat = new THREE.ShaderMaterial({
      uniforms: {
        uMap: { value: getTex(spec.f) },
        uAlpha: { value: 0.0 },
        uClipY: { value: 0.0 },      // +1..0 clips from bottom (mask_up), -1..0 clips from top (mask_down)
        uBlur: { value: 0.0 },       // Optical rack-focus bokeh blur
        uFlash: { value: 0.0 },      // Incandescent gold/silver impact flash (crosses 1.16 bloom ONLY on impact!)
        uTime: { value: 0.0 },
        uTint: { value: new THREE.Color(...(spec.tint || W_IVORY)) },
        uEdgeCol: { value: edgeCol }
      },
      vertexShader: `varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0); }`,
      fragmentShader: `
        uniform sampler2D uMap; uniform float uAlpha; uniform float uClipY; uniform float uBlur;
        uniform float uFlash; uniform float uTime; uniform vec3 uTint; uniform vec3 uEdgeCol;
        varying vec2 vUv;
        void main(){
          if (uAlpha <= 0.002) discard;
          if (uClipY > 0.001 && vUv.y < uClipY) discard;
          if (uClipY < -0.001 && vUv.y > 1.0 + uClipY) discard;
          vec4 tex;
          if (uBlur > 0.0005) {
            float b = uBlur;
            tex = texture2D(uMap, vUv) * 0.36
                + texture2D(uMap, vUv + vec2(b, 0.0)) * 0.16 + texture2D(uMap, vUv - vec2(b, 0.0)) * 0.16
                + texture2D(uMap, vUv + vec2(0.0, b * 2.2)) * 0.16 + texture2D(uMap, vUv - vec2(0.0, b * 2.2)) * 0.16;
          } else {
            tex = texture2D(uMap, vUv);
          }
          float a = tex.a * uAlpha;
          if (a < 0.01) discard;
          float sh = exp(-pow((vUv.x - (fract(uTime * 0.14) * 2.2 - 0.6)) * 5.0, 2.0)) * 0.05;
          vec3 col = mix(uTint * (0.94 + sh), uEdgeCol, clamp(uFlash, 0.0, 1.0));
          gl_FragColor = vec4(col, a);
        }
      `,
      transparent: true, depthWrite: false
    });
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(spec.w, h), mat);
    mesh.position.set(x, y, z);
    mesh.visible = false;
    scene.add(mesh);
    return { mesh, mat, spec, baseX: x, baseY: y, baseZ: z, h, isEcho };
  }

  // Layout all 13 slides with tight interlocking row + multi-word horizontal geometry
  const slideGroups = SLIDE_DEFS.map((def) => {
    const rowHeights = def.rows.map((row) => Math.max(...row.items.map((it) => it.w / (INK[it.f][0] / INK[it.f][1]))));
    let totalGaps = 0;
    for (let i = 0; i < def.rows.length - 1; i++) {
      totalGaps += (typeof def.rows[i].gapAfter === 'number' ? def.rows[i].gapAfter : def.gap);
    }
    const totalH = rowHeights.reduce((a, b) => a + b, 0) + totalGaps;
    let cy = 0.04 + totalH * 0.5;
    const words = [];
    const echoes = [];

    def.rows.forEach((row, rIdx) => {
      const rh = rowHeights[rIdx];
      const rowY = cy - rh * 0.5;
      const wg = row.wordGap || 0.4;
      const totalW = row.items.reduce((a, it) => a + it.w, 0) + wg * (row.items.length - 1);
      let cx = -totalW * 0.5;
      row.items.forEach((it, wIdx) => {
        const wx = cx + it.w * 0.5;
        cx += it.w + wg;
        const wz = 0.4 + rIdx * 0.18 + wIdx * 0.04;
        const wm = makeWordMesh(it, wx, rowY, wz, false);
        words.push(wm);
        if (it.echo) echoes.push(makeWordMesh({ ...it, tint: W_GOLD }, wx, rowY, wz + 0.05, true));
      });
      cy -= (rh + (typeof row.gapAfter === 'number' ? row.gapAfter : def.gap));
    });
    return { def, words, echoes };
  });

  let activeIdx = 0, prevIdx = -1, slideStartMs = performance.now(), exitStartMs = 0;
  let energyTarget = 1.0, energyVal = 1.0;
  let clearTextTarget = 0.0, textMasterAlpha = 1.0;
  let rafId = 0, paused = false, destroyed = false, lastFrameMs = 0;
  const startClockMs = performance.now();

  function setSlide(idx) {
    const safe = Math.max(0, Math.min(SLIDE_DEFS.length - 1, Number(idx) || 0));
    const now = performance.now();
    // Hide any older exiting group before starting a new 380ms handoff (safe under rapid clicking!)
    if (prevIdx >= 0 && prevIdx !== safe && prevIdx !== activeIdx) {
      slideGroups[prevIdx].words.forEach((w) => { w.mesh.visible = false; });
      slideGroups[prevIdx].echoes.forEach((e) => { e.mesh.visible = false; });
    }
    if (safe !== activeIdx && (now - slideStartMs) > 120) {
      prevIdx = activeIdx;
      exitStartMs = now;
    } else if (safe === activeIdx) {
      prevIdx = -1;
    }
    activeIdx = safe;
    slideStartMs = now;
    setVideoTarget(SLIDE_DEFS[safe].vid);
    slideGroups.forEach((g, i) => {
      const isAct = (i === safe);
      const isPrev = (i === prevIdx);
      g.words.forEach((w) => {
        w.mesh.visible = isAct || isPrev;
        if (isAct) w.mat.uniforms.uAlpha.value = 0;
      });
      g.echoes.forEach((e) => {
        e.mesh.visible = isAct;
        e.mat.uniforms.uAlpha.value = 0;
      });
    });
  }

  function setEnergy(level) {
    const k = String(level || 'calm').toLowerCase();
    energyTarget = k === 'peak' ? 1.50 : (k === 'lift' ? 1.18 : 0.90);
  }

  function setClearText(isCleared) {
    clearTextTarget = isCleared ? 1.0 : 0.0;
  }

  function resize() {
    if (destroyed) return;
    const s = getSize();
    if (s.w === W && s.h === H) return;
    W = s.w; H = s.h;
    camera.aspect = W / H; camera.updateProjectionMatrix();
    renderer.setSize(W, H, false);
    if (composer) composer.setSize(W, H);
  }

  function applyWordKinetic(w, lt, t) {
    const { anim, delay = 0, dur = 0.75 } = w.spec;
    const raw = clamp01((lt - delay) / dur);
    const e5 = easeOutQuint(raw);
    const eb = easeOutBack(raw);
    const inv = 1.0 - e5;
    // Living subtle 3D parallax breath after settle (NEVER dead static!)
    const breathY = Math.sin(t * 0.85 + w.baseX * 0.4 + w.baseY * 0.5) * 0.028 * e5;
    let px = w.baseX, py = w.baseY + breathY, pz = w.baseZ, sx = 1, sy = 1;
    let alpha = raw > 0 ? clamp01(raw * 3.2) : 0;
    let clipY = 0, blur = 0, flash = 0;

    if (anim === 'mask_up') {
      py -= inv * w.h * 0.85;
      clipY = inv * 0.95;
      flash = Math.sin(raw * Math.PI) * 0.35;
    } else if (anim === 'mask_down') {
      py += inv * w.h * 0.85;
      clipY = -inv * 0.95;
      flash = Math.sin(raw * Math.PI) * 0.30;
    } else if (anim === 'punch') {
      const sc = raw <= 0 ? 1.32 : (1.32 - 0.32 * eb);
      sx = sy = sc;
      pz += inv * 1.8;
      flash = Math.pow(1.0 - raw, 2.0) * (raw > 0 ? 0.95 : 0);
    } else if (anim === 'slide_l') {
      px -= inv * 2.2;
      flash = Math.sin(raw * Math.PI) * 0.30;
    } else if (anim === 'slide_r') {
      px += inv * 2.2;
      flash = Math.sin(raw * Math.PI) * 0.30;
    } else if (anim === 'rack_focus') {
      pz -= inv * 1.9;
      blur = inv * 0.022;
      alpha = easeOutCubic(raw);
    } else if (anim === 'part_up') {
      py -= inv * 1.35;
      clipY = inv * 0.80;
    } else if (anim === 'part_down') {
      py += inv * 1.35;
      clipY = -inv * 0.80;
    } else if (anim === 'expand') {
      const sc = 0.84 + 0.16 * eb;
      sx = sy = sc;
      pz -= inv * 1.4;
      flash = Math.sin(raw * Math.PI) * 0.45;
    }

    w.mesh.position.set(px, py, pz);
    w.mesh.scale.set(sx, sy, 1);
    w.mat.uniforms.uAlpha.value = alpha * textMasterAlpha;
    w.mat.uniforms.uClipY.value = clipY;
    w.mat.uniforms.uBlur.value = blur;
    w.mat.uniforms.uFlash.value = flash;
    w.mat.uniforms.uTime.value = t;
  }

  function applyWordExit(w, eProg, t) {
    const e = easeOutCubic(eProg);
    w.mesh.position.set(w.baseX, w.baseY + e * 0.24, w.baseZ - e * 1.65);
    w.mesh.scale.setScalar(1.0 - e * 0.06);
    w.mat.uniforms.uAlpha.value = (1.0 - e) * textMasterAlpha;
    w.mat.uniforms.uClipY.value = 0;
    w.mat.uniforms.uBlur.value = e * 0.012;
    w.mat.uniforms.uFlash.value = Math.sin(e * Math.PI) * 0.45;
    w.mat.uniforms.uTime.value = t;
  }

  function tick(nowMs) {
    if (destroyed) return;
    rafId = requestAnimationFrame(tick);
    if (paused || document.hidden) return;
    if (isPreview && (nowMs - lastFrameMs) < 83) return;
    const dt = Math.min(0.15, Math.max(0.008, (nowMs - (lastFrameMs || nowMs)) * 0.001));
    lastFrameMs = nowMs;

    const kLerp = 1.0 - Math.exp(-dt * 6.0);
    energyVal += (energyTarget - energyVal) * kLerp;
    const targetAlpha = 1.0 - clearTextTarget;
    textMasterAlpha += (targetAlpha - textMasterAlpha) * (1.0 - Math.exp(-dt * 7.5));
    if (Math.abs(targetAlpha - textMasterAlpha) < 0.005) textMasterAlpha = targetAlpha;

    const t = (nowMs - startClockMs) * 0.001;
    const lt = (nowMs - slideStartMs) * 0.001;
    const g = slideGroups[activeIdx];
    const d = g.def;

    const targetMix = activeSlot === 0 ? 0.0 : 1.0;
    vidMix += (targetMix - vidMix) * 0.08;
    if (Math.abs(targetMix - vidMix) < 0.01) {
      vidMix = targetMix;
      const idle = activeSlot === 0 ? slotB : slotA;
      if (!idle.vid.paused) idle.vid.pause();
    }
    bgMat.uniforms.uMix.value = vidMix;
    bgMat.uniforms.uCurtainSplit.value = d.curtain ? easeOutQuint(lt / 1.35) : 1.0;
    bgMat.uniforms.uHorizonGlow.value = d.horizon ? easeOutCubic(lt / 1.8) * 0.90 * energyVal : 0.0;
    bgMat.uniforms.uLowerCushion.value = typeof d.lowerCushion === 'number' ? d.lowerCushion : (d.lowerCushion ? 1.0 : 0.0);

    pMat.uniforms.uTime.value = t;
    pMat.uniforms.uDirY.value += (((d.dirY ?? 1.0) * energyVal) - pMat.uniforms.uDirY.value) * 0.06;
    pMat.uniforms.uWindX.value += ((d.windX ?? 0.0) - pMat.uniforms.uWindX.value) * 0.06;
    fgBokehMat.uniforms.uTime.value = t;
    fgBokehMat.uniforms.uEnergy.value = energyVal;

    // 3 Sequential Volumetric Trinity Beams (S02)
    trinityBeams[0].uniforms.uOpacity.value = d.trinityBeams ? easeOutCubic((lt - 0.35) / 0.65) * energyVal : 0.0;
    trinityBeams[1].uniforms.uOpacity.value = d.trinityBeams ? easeOutCubic((lt - 0.85) / 0.65) * energyVal : 0.0;
    trinityBeams[2].uniforms.uOpacity.value = d.trinityBeams ? easeOutCubic((lt - 1.30) / 0.75) * energyVal : 0.0;

    // Anamorphic Gold Light Flare (S05 & S07)
    if (d.flare) {
      const fT = clamp01(lt / 1.45);
      flareMat.uniforms.uProgress.value = fT * 1.4 - 0.2;
      flareMat.uniforms.uOpacity.value = Math.sin(fT * Math.PI) * 0.85 * energyVal;
    } else {
      flareMat.uniforms.uOpacity.value = 0.0;
    }

    coronaMat.uniforms.uTime.value = t;
    coronaMat.uniforms.uOpacity.value = d.corona ? easeOutCubic((lt - 0.45) / 1.3) * 0.78 * energyVal : 0.0;
    ribbonMat.uniforms.uTime.value = t;
    ribbonMat.uniforms.uOpacity.value = d.ribbon ? easeOutCubic((lt - 0.30) / 1.3) * 0.85 * energyVal : 0.0;

    // Seamless 380ms outgoing slide exit handoff
    if (prevIdx >= 0 && prevIdx !== activeIdx) {
      const eProg = clamp01((nowMs - exitStartMs) / 380);
      const pg = slideGroups[prevIdx];
      if (eProg >= 1.0) {
        pg.words.forEach((w) => { w.mesh.visible = false; });
        prevIdx = -1;
      } else {
        pg.words.forEach((w) => applyWordExit(w, eProg, t));
      }
    }

    g.words.forEach((w) => applyWordKinetic(w, lt, t));
    g.echoes.forEach((e) => {
      const eT = clamp01((lt - (e.spec.delay + 0.15)) / 1.25);
      e.mat.uniforms.uAlpha.value = Math.sin(eT * Math.PI) * 0.30 * textMasterAlpha;
      e.mat.uniforms.uTime.value = t;
      e.mesh.position.set(e.baseX, e.baseY, e.baseZ + eT * 1.15);
      e.mesh.scale.setScalar(1.0 + eT * 0.09);
    });

    // Camera choreography: orbit (S02), pullback expansion (S12), impact recoil (S13), or push-in
    const orbitX = d.camOrbit ? Math.sin((lt - 0.8) * 0.55) * d.camOrbit : Math.sin(t * 0.32) * 0.24 * energyVal;
    const recoil = d.curtain ? Math.sin(clamp01((lt - 0.55) / 0.35) * Math.PI) * 0.16 : 0;
    const camZ = d.expandZ
      ? (9.8 + easeOutCubic(lt / 3.2) * 1.05)
      : (10.65 - easeOutCubic(lt / 3.2) * (d.camPush || 0.38) - recoil);
    camera.position.set(orbitX, Math.cos(t * 0.24) * 0.10 * energyVal, camZ);
    camera.lookAt(0, 0, 0);

    if (composer) composer.render();
    else renderer.render(scene, camera);
  }

  function destroy() {
    if (destroyed) return;
    destroyed = true;
    cancelAnimationFrame(rafId);
    disposeVideoEl(slotA.vid); disposeVideoEl(slotB.vid);
    slotA.tex.dispose(); slotB.tex.dispose();
    texCache.forEach((t) => t.dispose()); texCache.clear();
    scene.traverse((obj) => { if (obj.geometry) obj.geometry.dispose(); if (obj.material) obj.material.dispose(); });
    if (composer) composer.dispose();
    renderer.dispose();
    if (renderer.domElement.parentNode) renderer.domElement.parentNode.removeChild(renderer.domElement);
  }

  setSlide(0);
  rafId = requestAnimationFrame(tick);

  return { setSlide, setEnergy, setClearText, resize, pause: () => { paused = true; }, resume: () => { paused = false; }, destroy, getSlideCount: () => SLIDE_DEFS.length };
}

if (typeof window !== 'undefined') {
  window.VakyaCastVandanambuWebGL = Object.freeze({ mount, SLIDE_COUNT: SLIDE_DEFS.length });
}
export { mount };
