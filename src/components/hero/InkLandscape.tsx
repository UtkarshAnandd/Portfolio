"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import { gsap, ScrollTrigger, motionOn } from "@/lib/motion";
import { webglAvailable } from "@/lib/webgl";
import { discPosition, skyNow } from "@/lib/sky";
import { lens } from "@/lib/lens";
import { getTheme, SHADER_PALETTE, type Theme } from "@/lib/theme";

// A sumi-e (ink-wash) landscape painted live in a fragment shader:
// five ridges of mountains, each darkest along its ridge line and dissolving
// into mist below, a seal-red sun behind them, drifting fog, and rice-paper
// fibre. The red disc is the sun or the moon depending on the time in Indore.
// Layers shift with the mouse for depth; on scroll the mist rises.
// The cursor drags a liquid lens that reveals the sketch under the painting.

const fragmentShader = /* glsl */ `
  precision highp float;
  uniform vec2 uRes;
  uniform float uTime;
  uniform vec2 uMouse;
  uniform float uReveal;
  uniform float uScroll;
  uniform vec3 uPaper;
  uniform vec3 uInk;
  uniform vec3 uSeal;
  uniform vec3 uLine;        // graph paper and lens rim (dark on light paper, light on dark)
  uniform float uDark;       // 0 light theme, 1 dark theme
  uniform vec2 uSun;
  uniform float uNight;      // 0 by day, 1 at night (Indore time)
  uniform float uPhase;      // moon phase: 0 new, 0.25 first quarter, 0.5 full, 0.75 last quarter
  // Liquid cursor reveal: a trail of points (x, y in aspect-corrected space, strength)
  uniform vec3 uTrail[TRAIL];
  varying vec2 vUv;

  float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  float noise(vec2 p) {
    vec2 i = floor(p), f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(mix(hash(i), hash(i + vec2(1, 0)), u.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), u.x), u.y);
  }
  float fbm(vec2 p) {
    float v = 0.0, a = 0.5;
    for (int i = 0; i < 4; i++) { v += a * noise(p); p *= 2.03; a *= 0.5; }
    return v;
  }
  // Sharp, craggy peaks
  float ridged(vec2 p) {
    float v = 0.0, a = 0.5;
    for (int i = 0; i < 4; i++) { float n = 1.0 - abs(noise(p) * 2.0 - 1.0); v += a * n * n; p *= 2.1; a *= 0.5; }
    return v;
  }

  void main() {
    float aspect = uRes.x / uRes.y;
    vec2 uv = vUv;
    vec2 p = vec2(uv.x * aspect, uv.y);

    // Paper (fibre texture comes from the page-wide grain overlay).
    // Dark theme: a band of moonlit haze above the hills, so the black ridges
    // read against it; it fades back to the page colour at the top and bottom.
    float haze = smoothstep(0.02, 0.4, uv.y) * smoothstep(1.0, 0.45, uv.y);
    vec3 sky = uPaper + uDark * vec3(0.085, 0.085, 0.095) * haze;
    vec3 col = sky;

    // Night: the sky darkens toward the upper right, where the moon travels,
    // and stays pale behind the name on the left
    col = mix(col, uInk, uNight * mix(0.36, 0.3, uDark) * smoothstep(0.15, 1.0, uv.y) * smoothstep(0.1, 0.85, uv.x));

    // Sun by day, moon by night, placed by the time in Indore
    const float R = 0.1;
    vec2 sp = vec2((uv.x - uSun.x) * aspect, uv.y - uSun.y) + uMouse * 0.004;
    float sr = length(sp);
    float edge = smoothstep(R + 0.0018, R - 0.0018, sr);
    vec2 q = sp / R;                       // -1..1 across the disc
    float mu = sqrt(max(0.0, 1.0 - dot(q, q)));  // 1 at the centre, 0 at the limb
    float low = smoothstep(0.62, 0.3, uSun.y);   // near the horizon

    // Sun: warm orange, brighter at the centre (limb darkening), redder when low
    vec3 sunCore = mix(vec3(1.0, 0.72, 0.42), vec3(0.98, 0.52, 0.27), low);
    vec3 sunLimb = mix(vec3(0.95, 0.45, 0.17), vec3(0.86, 0.27, 0.12), low);
    vec3 sunCol = mix(sunLimb, sunCore, pow(mu, 0.6));
    float sunGlow = exp(-max(sr - R, 0.0) / 0.05) * 0.32 + exp(-sr / 0.45) * 0.14;
    vec3 sunGlowCol = mix(vec3(1.0, 0.62, 0.3), vec3(0.95, 0.42, 0.2), low);

    // Moon: cream, with darker maria, a soft terminator for the real phase,
    // and a faint earthshine on the dark side
    float maria = 0.0, crater = 0.0;
    if (uNight > 0.0 && sr < R * 1.02) {
      maria = smoothstep(0.5, 0.68, fbm(q * 2.3 + vec2(3.7, 1.9)));
      crater = smoothstep(0.62, 0.75, fbm(q * 7.0 + 11.0)) * 0.5;
    }
    vec3 moonCol = vec3(0.95, 0.92, 0.83) * mix(0.8, 1.0, pow(mu, 0.35));
    moonCol = mix(moonCol, vec3(0.74, 0.71, 0.64), maria * 0.55 + crater * 0.18);
    float k = cos(6.2831853 * uPhase);        // terminator: 1 new, 0 quarter, -1 full
    float side = uPhase < 0.5 ? q.x : -q.x;   // waxing lit on the right, waning on the left
    float lit = smoothstep(-0.05, 0.05, side - k * sqrt(max(0.0, 1.0 - q.y * q.y)));
    float litFrac = 0.5 - 0.5 * k;
    vec3 earthshine = mix(col, moonCol, 0.12);
    vec3 moonFace = mix(earthshine, moonCol, lit);
    float moonGlow = exp(-max(sr - R, 0.0) / 0.045) * 0.28 * litFrac + exp(-sr / 0.4) * 0.08 * litFrac;
    vec3 moonGlowCol = vec3(0.96, 0.93, 0.84);

    // Light theme at night: a soft patch of dusk around the moon so the cream disc
    // reads against pale paper
    col = mix(col, uInk, uNight * (1.0 - uDark) * 0.24 * exp(-max(sr - R, 0.0) / 0.13) * uReveal);

    vec3 disc = mix(sunCol, moonFace, uNight);
    float glow = mix(sunGlow, moonGlow, uNight) * mix(0.75, 1.0, uDark);
    vec3 glowCol = mix(sunGlowCol, moonGlowCol, uNight);
    col = mix(col, glowCol, clamp(glow, 0.0, 1.0) * uReveal * (1.0 - edge));
    col = mix(col, disc, edge * uReveal);

    // One drifting fog field, shared by every layer
    float fog = fbm(vec2(p.x * 1.6 - uTime * 0.02, uv.y * 5.0 + uTime * 0.01));

    // For the cursor "sketch" reveal: ridge outlines and the depth below the
    // nearest ridge covering this pixel (for contour lines)
    float px = 1.4 / uRes.y;
    float ridgeLines = 0.0;
    float nearestBelow = -1.0;

    // Mountain layers, far (0) to near (4)
    for (int i = 0; i < 5; i++) {
      float d = float(i) / 4.0;
      float par = uMouse.x * 0.03 * (0.2 + d) + uTime * 0.004 * (1.0 - d);
      float x = p.x + par + float(i) * 7.31;

      // Taller toward the right, leaving room for text on the left
      float lean = smoothstep(0.0, 1.0, uv.x) * mix(0.16, 0.24, d);
      // Portrait screens: sit lower so the name and tagline stay on clear paper
      float lift = aspect < 1.0 ? 0.14 : 0.0;
      float base = mix(0.44, -0.04, d) + lean - lift - uScroll * 0.08 * (1.0 + d);
      float amp = mix(0.10, 0.24, d);
      float ridge = base + amp * ridged(vec2(x * mix(1.2, 0.7, d), float(i) * 3.1)) - amp * 0.35;
      // Dry-brush edge
      ridge += (noise(vec2(x * 90.0, float(i))) - 0.5) * 0.006;

      float below = ridge - uv.y;
      ridgeLines = max(ridgeLines, 1.0 - smoothstep(0.0, px, abs(below)));
      if (below < 0.0) continue;
      nearestBelow = below;

      // Each ridge is opaque: it hides the sun and the ridges behind it,
      // then its own wash is painted on top.
      float appear = smoothstep(d * 0.55, d * 0.55 + 0.45, uReveal);
      float body = appear * smoothstep(0.0, 0.004, below);
      col = mix(col, sky - 0.015 * d, body);

      // Darkest at the ridge line, dissolving into mist further down
      float fall = mix(0.10, 0.30, d);
      float wash = exp(-below / fall);
      // Brush texture inside the wash
      wash *= 0.75 + 0.35 * noise(vec2(x * 6.0, uv.y * 14.0 + float(i) * 5.0));
      float tone = mix(0.28, 0.92, d);
      // Drifting fog between layers
      wash *= 1.0 - smoothstep(0.35, 0.8, fog + d * 0.05) * 0.55 * (1.0 - d * 0.5);
      // Layers fade in from the far ones when the page loads, and mist rises on scroll
      float a = clamp(wash * tone, 0.0, 1.0) * appear * (1.0 - uScroll * 0.55);
      col = mix(col, uInk, a);
    }

    // Low mist along the bottom so text there stays readable
    float lowMist = smoothstep(0.32, 0.0, uv.y) * smoothstep(0.75, 0.0, uv.x) * 0.85;
    col = mix(col, sky, lowMist);

    // ---- Liquid cursor reveal: the sketch underneath ----
    // The cursor drags a trail of metaballs. Inside the blob the painting is
    // replaced by its working drawing: graph paper, red ridge outlines with
    // contour lines, and the sun as an outline. It stays light, so the hero
    // text is always readable.
    float field = 0.0;
    for (int i = 0; i < TRAIL; i++) {
      vec3 t = uTrail[i];
      vec2 dv = p - t.xy;
      field += t.z * 0.0042 / (dot(dv, dv) + 0.0004);
    }
    if (field > 0.35) {
      // Slightly wobbly edge (only computed near the blob, to keep the shader cheap)
      field += (fbm(p * 7.0 + uTime * 0.5) - 0.5) * 0.35 * min(field, 1.0);
      float blob = smoothstep(0.95, 1.02, field);
      float rim = smoothstep(0.93, 0.97, field) - smoothstep(0.99, 1.04, field);

      vec3 sketch = uPaper + mix(0.035, 0.03, uDark);
      // Graph paper: fine cells, with every fifth line darker
      vec2 g = abs(fract(p / 0.025 - 0.5) - 0.5) * 0.025;
      vec2 G = abs(fract(p / 0.125 - 0.5) - 0.5) * 0.125;
      float minor = 1.0 - smoothstep(0.0, px * 0.7, min(g.x, g.y));
      float major = 1.0 - smoothstep(0.0, px * 0.9, min(G.x, G.y));
      sketch = mix(sketch, uLine, minor * 0.08 + major * 0.14);
      // Contour lines inside the nearest mountain, fading with depth
      if (nearestBelow > 0.0) {
        float k = nearestBelow * 36.0;
        float dist = min(fract(k), 1.0 - fract(k)) / 36.0;
        float contour = (1.0 - smoothstep(0.0, px, dist)) * exp(-nearestBelow / 0.18);
        sketch = mix(sketch, uSeal, contour * 0.45);
      }
      // Ridge outlines
      sketch = mix(sketch, uSeal, ridgeLines * 0.9);
      // Sun as an outline with a centre mark
      float ring = 1.0 - smoothstep(0.0, px * 1.6, abs(sr - 0.1));
      float centre = 1.0 - smoothstep(0.0, px * 1.2, min(abs(sp.x), abs(sp.y)));
      centre *= step(length(sp), 0.02);
      sketch = mix(sketch, uSeal, max(ring, centre));

      col = mix(col, sketch, blob);
      col = mix(col, uLine, clamp(rim, 0.0, 1.0) * 0.55);
    }

    gl_FragColor = vec4(col, 1.0);
  }
`;

const vertexShader = /* glsl */ `
  varying vec2 vUv;
  void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }
`;

// Number of points in the cursor's liquid trail
const TRAIL = 14;

export default function InkLandscape({ className }: { className?: string }) {
  const container = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const host = container.current;
    if (!host || !webglAvailable()) return;
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: false, alpha: false });
    } catch {
      return;
    }
    const animate = motionOn();
    const small = window.innerWidth < 768;
    // The painting is soft by nature, so it renders below screen resolution
    // and is scaled up; this keeps the shader cheap on phones and laptops.
    const dpr = small ? 0.6 : 0.75;
    renderer.setPixelRatio(dpr);
    renderer.domElement.style.display = "block";
    host.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.Camera();

    const uniforms = {
      uRes: { value: new THREE.Vector2(1, 1) },
      uTime: { value: 0 },
      uMouse: { value: new THREE.Vector2(0, 0) },
      uReveal: { value: animate ? 0 : 1 },
      uScroll: { value: 0 },
      // Raw sRGB values: this shader writes colours straight to the screen
      uPaper: { value: new THREE.Vector3() },
      uInk: { value: new THREE.Vector3() },
      uLine: { value: new THREE.Vector3() },
      uDark: { value: 0 },
      uSeal: { value: new THREE.Vector3(0xc8, 0x21, 0x1b).divideScalar(255) },
      uSun: { value: new THREE.Vector2(0.76, 0.6) },
      uNight: { value: 0 },
      uPhase: { value: 0.5 },
      uTrail: { value: Array.from({ length: TRAIL }, () => new THREE.Vector3(0, -10, 0)) },
    };
    // Theme colours; switched instantly so the view transition captures the new frame
    const applyTheme = (theme: Theme) => {
      const pal = SHADER_PALETTE[theme];
      uniforms.uPaper.value.fromArray(pal.paper).divideScalar(255);
      uniforms.uInk.value.fromArray(pal.ink).divideScalar(255);
      uniforms.uLine.value.fromArray(pal.line).divideScalar(255);
      uniforms.uDark.value = theme === "dark" ? 1 : 0;
    };
    applyTheme(getTheme());
    const quadGeo = new THREE.PlaneGeometry(2, 2);
    const quadMat = new THREE.ShaderMaterial({
      vertexShader,
      fragmentShader,
      uniforms,
      defines: { TRAIL },
      depthTest: false,
      depthWrite: false,
    });
    scene.add(new THREE.Mesh(quadGeo, quadMat));

    const resize = () => {
      const { clientWidth: w, clientHeight: h } = host;
      if (!w || !h) return;
      renderer.setSize(w, h, false);
      renderer.domElement.style.width = `${w}px`;
      renderer.domElement.style.height = `${h}px`;
      uniforms.uRes.value.set(w, h);
      placeSky();
    };

    // Sun or moon, placed by the time in Indore; refreshed every minute
    const placeSky = () => {
      const sky = skyNow();
      const pos = discPosition(sky.progress, host.clientWidth < 768);
      uniforms.uSun.value.set(pos.x, pos.y);
      uniforms.uNight.value = sky.night;
      uniforms.uPhase.value = sky.moonPhase;
    };
    const onTheme = (e: CustomEvent<Theme>) => {
      applyTheme(e.detail);
      renderer.render(scene, camera);
    };
    window.addEventListener("theme:change", onTheme);
    const skyTimer = window.setInterval(placeSky, 60_000);
    const ro = new ResizeObserver(resize);
    ro.observe(host);
    resize();

    const dispose = () => {
      clearInterval(skyTimer);
      window.removeEventListener("theme:change", onTheme);
      ro.disconnect();
      quadGeo.dispose();
      quadMat.dispose();
      renderer.dispose();
      renderer.domElement.remove();
    };

    if (!animate) {
      uniforms.uTime.value = 20;
      renderer.render(scene, camera);
      return dispose;
    }

    // Pointer, in the canvas's -1..1 space
    const mouse = new THREE.Vector2(0, 0);
    const target = new THREE.Vector2(0, 0);
    let pointer: { x: number; y: number } | null = null;
    let lastMove = 0;
    const onMove = (e: PointerEvent) => {
      lastMove = performance.now();
      const r = host.getBoundingClientRect();
      const x = ((e.clientX - r.left) / r.width) * 2 - 1;
      const y = -((e.clientY - r.top) / r.height) * 2 + 1;
      target.set(x, y);
      pointer = y >= -1 && y <= 1 ? { x, y } : null;
    };
    window.addEventListener("pointermove", onMove, { passive: true });

    // The hero intro sends "ink:reveal" when the landscape should appear
    let intro: gsap.core.Tween | undefined;
    const reveal = () => {
      intro = gsap.to(uniforms.uReveal, { value: 1, duration: 2.6, ease: "power2.out" });
    };
    if (window.__inkReveal) reveal();
    else window.addEventListener("ink:reveal", reveal, { once: true });

    const st = ScrollTrigger.create({
      trigger: host,
      start: "top top",
      end: "bottom top",
      scrub: true,
      onUpdate: (self) => {
        uniforms.uScroll.value = self.progress;
      },
    });

    let visible = true;
    const io = new IntersectionObserver(([entry]) => (visible = entry.isIntersecting));
    io.observe(host);

    // The mist moves slowly, so 30 frames a second is plenty, except while
    // the cursor is moving the ink blot, which needs full frame rate to feel liquid.
    let frame = 0;
    let last = performance.now();
    const loop = (now: number) => {
      frame = requestAnimationFrame(loop);
      const active = pointer !== null && now - lastMove < 600;
      if (!active && now - last < 1000 / 30 - 1) return;
      const dt = Math.min((now - last) / 1000, 0.1);
      last = now;
      if (!visible || document.hidden) return;
      uniforms.uTime.value += dt;
      mouse.lerp(target, 0.05);
      uniforms.uMouse.value.copy(mouse);

      const aspect = uniforms.uRes.value.x / uniforms.uRes.value.y;

      // Liquid trail: the head follows the pointer with a little lag, each
      // point follows the one ahead of it, and the blob shrinks when idle.
      const trail = uniforms.uTrail.value;
      const head = trail[0];
      if (pointer) {
        const tx = ((pointer.x + 1) / 2) * aspect;
        const ty = (pointer.y + 1) / 2;
        if (head.y < -5) head.set(tx, ty, 0);
        head.x += (tx - head.x) * 0.35;
        head.y += (ty - head.y) * 0.35;
      }
      const moving = performance.now() - lastMove < 120;
      const target01 = pointer ? (moving ? 1 : 0.42) : 0;
      head.z += (target01 - head.z) * 0.12;
      for (let i = 1; i < trail.length; i++) {
        const a = trail[i - 1];
        const b = trail[i];
        if (b.y < -5) b.set(a.x, a.y, 0);
        b.x += (a.x - b.x) * 0.45;
        b.y += (a.y - b.y) * 0.45;
        b.z = a.z * 0.86;
      }
      // Share the lens with the DOM (for the hidden waving figure)
      const { x: hw, y: hh } = uniforms.uRes.value;
      lens.x = (head.x / aspect) * hw;
      lens.y = (1 - head.y) * hh;
      lens.strength = head.z;
      lens.radius = Math.sqrt(Math.max(0, 0.0042 * head.z - 0.0004)) * hh * 1.5;
      renderer.render(scene, camera);
    };
    frame = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("ink:reveal", reveal);
      intro?.kill();
      st.kill();
      io.disconnect();
      dispose();
    };
  }, []);

  return <div ref={container} aria-hidden className={className} />;
}
