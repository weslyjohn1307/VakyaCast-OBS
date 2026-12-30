/**
 * VakyaCast LT — Song #139 Volumetric 3D Shader Props (src/features/lyrics/vandanambu-props.js)
 * 3 Trinity Volumetric Light Shafts (S02), Anamorphic Gold Flare (S05/S07),
 * Organic Volumetric Solar Rays (S11), and Upward 3D Golden Silk Light Ribbon (S03/S08).
 */
import * as THREE from 'three';

export function createVolumetricProps(scene) {
  function makeLightBeam(x, rotZ) {
    const mat = new THREE.ShaderMaterial({
      uniforms: { uOpacity: { value: 0.0 } },
      vertexShader: `varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0); }`,
      fragmentShader: `
        uniform float uOpacity; varying vec2 vUv;
        void main(){
          if (uOpacity <= 0.002) discard;
          float cone = exp(-pow((vUv.x - 0.5) * mix(7.5, 2.6, 1.0 - vUv.y), 2.0));
          float fade = smoothstep(0.0, 0.25, vUv.y) * smoothstep(1.0, 0.15, vUv.y);
          float a = cone * fade * 0.42 * uOpacity;
          gl_FragColor = vec4(vec3(1.38, 1.05, 0.55) * a, a);
        }
      `,
      transparent: true, depthWrite: false, blending: THREE.AdditiveBlending
    });
    const m = new THREE.Mesh(new THREE.PlaneGeometry(5.5, 13.0), mat);
    m.position.set(x, 0.5, -2.5);
    m.rotation.z = rotZ;
    scene.add(m);
    return mat;
  }

  const trinityBeams = [makeLightBeam(-2.8, 0.16), makeLightBeam(2.8, -0.16), makeLightBeam(0.0, 0.0)];

  const flareMat = new THREE.ShaderMaterial({
    uniforms: { uProgress: { value: 0.0 }, uOpacity: { value: 0.0 } },
    vertexShader: `varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0); }`,
    fragmentShader: `
      uniform float uProgress; uniform float uOpacity; varying vec2 vUv;
      void main(){
        if (uOpacity <= 0.002) discard;
        float core = exp(-pow((vUv.y - 0.5) * 32.0, 2.0));
        float sweep = exp(-pow((vUv.x - uProgress) * 3.8, 2.0));
        float a = core * sweep * uOpacity;
        gl_FragColor = vec4(vec3(1.65, 1.24, 0.56) * a, a);
      }
    `,
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending
  });
  const flareMesh = new THREE.Mesh(new THREE.PlaneGeometry(18, 2.2), flareMat);
  flareMesh.position.set(0, 0.0, -1.2);
  scene.add(flareMesh);

  const coronaMat = new THREE.ShaderMaterial({
    uniforms: { uTime: { value: 0 }, uOpacity: { value: 0.0 } },
    vertexShader: `varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0); }`,
    fragmentShader: `
      uniform float uTime; uniform float uOpacity; varying vec2 vUv;
      float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
      float noise(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.0-2.0*f); return mix(mix(hash(i),hash(i+vec2(1,0)),f.x), mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x), f.y); }
      void main(){
        if (uOpacity <= 0.002) discard;
        vec2 uv = (vUv - 0.5) * 2.0; float r = length(uv), a = atan(uv.y, uv.x);
        float rays = noise(vec2(a * 6.0 + uTime * 0.14, r * 1.2 - uTime * 0.12)) * 0.62 + noise(vec2(a * 13.0 - uTime * 0.16, r * 2.1)) * 0.38;
        float lum = rays * exp(-r * 1.65) * smoothstep(1.35, 0.06, r) * 0.62;
        gl_FragColor = vec4(mix(vec3(0.95, 0.54, 0.14), vec3(1.25, 0.96, 0.52), clamp(lum * 1.4, 0.0, 1.0)) * lum * uOpacity, lum * uOpacity);
      }
    `,
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending
  });
  const coronaMesh = new THREE.Mesh(new THREE.PlaneGeometry(22, 22), coronaMat);
  coronaMesh.position.set(0, -0.2, -5.5);
  scene.add(coronaMesh);

  const ribbonMat = new THREE.ShaderMaterial({
    uniforms: { uTime: { value: 0 }, uOpacity: { value: 0.0 } },
    vertexShader: `
      uniform float uTime; varying vec2 vUv;
      void main(){
        vUv=uv; vec3 p=position;
        p.y += sin(p.x * 0.42 + uTime * 0.85) * 0.68 + cos(p.x * 0.20 - uTime * 0.45) * 0.35;
        p.z += cos(p.x * 0.32 + uTime * 0.65) * 1.0;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.0);
      }
    `,
    fragmentShader: `
      uniform float uTime; uniform float uOpacity; varying vec2 vUv;
      void main(){
        if (uOpacity <= 0.002) discard;
        float streak = pow(sin(vUv.y * 3.14159), 3.0) * (0.5 + 0.5 * sin(vUv.x * 14.0 - uTime * 1.4));
        float a = streak * smoothstep(0.0, 0.2, vUv.x) * smoothstep(1.0, 0.8, vUv.x) * 0.40 * uOpacity;
        gl_FragColor = vec4(mix(vec3(0.95, 0.58, 0.18), vec3(1.35, 1.08, 0.62), streak) * a, a);
      }
    `,
    transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending
  });
  const ribbonMesh = new THREE.Mesh(new THREE.PlaneGeometry(26, 3.2, 64, 10), ribbonMat);
  ribbonMesh.position.set(0, -0.3, -3.6);
  ribbonMesh.rotation.z = -0.06;
  scene.add(ribbonMesh);

  // Foreground 50mm f/1.2 soft out-of-focus golden bokeh orbs (z > text plane, ultra-low opacity!)
  const fgCount = 12;
  const fgPos = new Float32Array(fgCount * 3);
  const fgSeed = new Float32Array(fgCount * 3);
  for (let i = 0; i < fgCount; i++) {
    fgPos[i * 3] = (Math.random() - 0.5) * 18;
    fgPos[i * 3 + 1] = (Math.random() - 0.5) * 10;
    fgPos[i * 3 + 2] = 2.0 + Math.random() * 2.2;
    fgSeed[i * 3] = Math.random() * 6.2831;
    fgSeed[i * 3 + 1] = 0.25 + Math.random() * 0.45;
    fgSeed[i * 3 + 2] = 0.65 + Math.random() * 0.75;
  }
  const fgGeo = new THREE.BufferGeometry();
  fgGeo.setAttribute('position', new THREE.BufferAttribute(fgPos, 3));
  fgGeo.setAttribute('aSeed', new THREE.BufferAttribute(fgSeed, 3));
  const fgBokehMat = new THREE.ShaderMaterial({
    uniforms: { uTime: { value: 0 }, uEnergy: { value: 1.0 } },
    vertexShader: `
      attribute vec3 aSeed; uniform float uTime;
      varying float vAlpha;
      void main(){
        vec3 p = position;
        float t = uTime * aSeed.y;
        p.x = mod(p.x + sin(t * 0.6 + aSeed.x) * 1.4 + 9.0, 18.0) - 9.0;
        p.y = mod(p.y + t * 0.35 + 5.0, 10.0) - 5.0;
        vec4 mv = modelViewMatrix * vec4(p, 1.0);
        gl_Position = projectionMatrix * mv;
        float dist = max(2.5, -mv.z);
        gl_PointSize = clamp((360.0 * aSeed.z) / dist, 38.0, 150.0);
        vAlpha = (0.055 + 0.035 * sin(uTime * 0.9 + aSeed.x * 2.0));
      }
    `,
    fragmentShader: `
      uniform float uEnergy; varying float vAlpha;
      void main(){
        float d = length(gl_PointCoord - 0.5);
        if (d > 0.5) discard;
        float soft = smoothstep(0.5, 0.08, d);
        float rim = smoothstep(0.48, 0.34, d) * smoothstep(0.22, 0.38, d) * 0.35;
        float a = (soft * 0.75 + rim) * vAlpha * clamp(uEnergy, 0.7, 1.4);
        gl_FragColor = vec4(vec3(1.15, 0.86, 0.42) * a, a);
      }
    `,
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending
  });
  const fgBokehPoints = new THREE.Points(fgGeo, fgBokehMat);
  scene.add(fgBokehPoints);

  return { trinityBeams, flareMat, coronaMat, ribbonMat, fgBokehMat };
}
