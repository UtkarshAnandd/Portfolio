"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import { gsap, ScrollTrigger, motionOn } from "@/lib/motion";
import { webglAvailable } from "@/lib/webgl";

// A sumi-e (ink-wash) landscape painted live in a fragment shader:
// five ridges of mountains, each darkest along its ridge line and dissolving
// into mist below, a seal-red sun behind them, drifting fog, and rice-paper
// fibre. Layers shift with the mouse for depth; on scroll the mist rises.
// A few palash petals drift across and scatter away from the cursor.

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
  uniform vec2 uSun;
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

    // Paper (fibre texture comes from the page-wide grain overlay)
    vec3 col = uPaper;

    // Sun: seal red, softly bled at the edge
    vec2 sp = vec2((uv.x - uSun.x) * aspect, uv.y - uSun.y) + uMouse * 0.004;
    float sr = length(sp) + (fbm(sp * 18.0) - 0.5) * 0.012;
    float sun = smoothstep(0.105, 0.098, sr) * uReveal;
    col = mix(col, uSeal, sun * 0.9);

    // One drifting fog field, shared by every layer
    float fog = fbm(vec2(p.x * 1.6 - uTime * 0.02, uv.y * 5.0 + uTime * 0.01));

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
      if (below < 0.0) continue;

      // Each ridge is opaque: it hides the sun and the ridges behind it,
      // then its own wash is painted on top.
      float appear = smoothstep(d * 0.55, d * 0.55 + 0.45, uReveal);
      float body = appear * smoothstep(0.0, 0.004, below);
      col = mix(col, uPaper - 0.015 * d, body);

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
    col = mix(col, uPaper, lowMist);

    gl_FragColor = vec4(col, 1.0);
  }
`;

const vertexShader = /* glsl */ `
  varying vec2 vUv;
  void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }
`;

const petalVertex = /* glsl */ `
  attribute float aSize;
  attribute float aSpin;
  uniform float uPixelRatio;
  uniform float uReveal;
  varying float vSpin;
  void main() {
    vSpin = aSpin;
    gl_PointSize = aSize * uPixelRatio * uReveal;
    gl_Position = vec4(position.xy, 0.0, 1.0);
  }
`;

const petalFragment = /* glsl */ `
  uniform vec3 uColor;
  varying float vSpin;
  void main() {
    vec2 c = gl_PointCoord - 0.5;
    float s = sin(vSpin), k = cos(vSpin);
    c = mat2(k, -s, s, k) * c;
    // Petal: a narrow, slightly pointed oval
    float r = length(vec2(c.x * 1.55, c.y * (1.0 + c.y * 0.8)));
    float a = smoothstep(0.5, 0.42, r);
    if (a < 0.01) discard;
    gl_FragColor = vec4(uColor * (0.85 + 0.3 * c.y), a * 0.9);
  }
`;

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
      uPaper: { value: new THREE.Vector3(0xe7, 0xe6, 0xe2).divideScalar(255) },
      uInk: { value: new THREE.Vector3(0x16, 0x15, 0x14).divideScalar(255) },
      uSeal: { value: new THREE.Vector3(0xc8, 0x21, 0x1b).divideScalar(255) },
      uSun: { value: new THREE.Vector2(0.76, 0.6) },
    };
    const quadGeo = new THREE.PlaneGeometry(2, 2);
    const quadMat = new THREE.ShaderMaterial({ vertexShader, fragmentShader, uniforms, depthTest: false, depthWrite: false });
    scene.add(new THREE.Mesh(quadGeo, quadMat));

    // Petals
    const count = small ? 14 : 28;
    const pos = new Float32Array(count * 3);
    const size = new Float32Array(count);
    const spin = new Float32Array(count);
    const vel: { vx: number; vy: number; sway: number; phase: number; rot: number }[] = [];
    const seed = (i: number) => {
      pos[i * 3] = Math.random() * 2.4 - 1.2;
      pos[i * 3 + 1] = 1.1 + Math.random() * 1.2;
      size[i] = 12 + Math.random() * 12;
      spin[i] = Math.random() * Math.PI * 2;
      vel[i] = {
        vx: -0.02 - Math.random() * 0.04,
        vy: -0.05 - Math.random() * 0.06,
        sway: 0.02 + Math.random() * 0.04,
        phase: Math.random() * 10,
        rot: (Math.random() - 0.5) * 1.6,
      };
    };
    for (let i = 0; i < count; i++) {
      seed(i);
      pos[i * 3 + 1] = Math.random() * 2.2 - 1.1;
    }
    const petalGeo = new THREE.BufferGeometry();
    petalGeo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    petalGeo.setAttribute("aSize", new THREE.BufferAttribute(size, 1));
    petalGeo.setAttribute("aSpin", new THREE.BufferAttribute(spin, 1));
    const petalMat = new THREE.ShaderMaterial({
      vertexShader: petalVertex,
      fragmentShader: petalFragment,
      uniforms: {
        uPixelRatio: { value: dpr },
        uReveal: uniforms.uReveal,
        uColor: { value: new THREE.Vector3(0xd9, 0x45, 0x2b).divideScalar(255) },
      },
      transparent: true,
      depthTest: false,
      depthWrite: false,
    });
    scene.add(new THREE.Points(petalGeo, petalMat));

    const resize = () => {
      const { clientWidth: w, clientHeight: h } = host;
      if (!w || !h) return;
      renderer.setSize(w, h, false);
      renderer.domElement.style.width = `${w}px`;
      renderer.domElement.style.height = `${h}px`;
      uniforms.uRes.value.set(w, h);
      // Keep the sun clear of the name on narrow screens
      uniforms.uSun.value.set(w < 768 ? 0.74 : 0.76, w < 768 ? 0.36 : 0.6);
    };
    const ro = new ResizeObserver(resize);
    ro.observe(host);
    resize();

    const dispose = () => {
      ro.disconnect();
      quadGeo.dispose();
      quadMat.dispose();
      petalGeo.dispose();
      petalMat.dispose();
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
    const onMove = (e: PointerEvent) => {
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

    // The mist and petals move slowly, so 30 frames a second is plenty.
    let frame = 0;
    let last = performance.now();
    const loop = (now: number) => {
      frame = requestAnimationFrame(loop);
      if (now - last < 1000 / 30 - 1) return;
      const dt = Math.min((now - last) / 1000, 0.1);
      last = now;
      if (!visible || document.hidden) return;
      uniforms.uTime.value += dt;
      mouse.lerp(target, 0.05);
      uniforms.uMouse.value.copy(mouse);

      const aspect = uniforms.uRes.value.x / uniforms.uRes.value.y;
      for (let i = 0; i < count; i++) {
        const v = vel[i];
        let x = pos[i * 3];
        let y = pos[i * 3 + 1];
        x += (v.vx + Math.sin(uniforms.uTime.value * 1.3 + v.phase) * v.sway) * dt;
        y += v.vy * dt;
        // Scatter away from the cursor
        if (pointer) {
          const dx = (x - pointer.x) * aspect;
          const dy = y - pointer.y;
          const dist = Math.hypot(dx, dy);
          if (dist < 0.25) {
            const push = (0.25 - dist) * 2.2 * dt;
            x += (dx / (dist || 1)) * push;
            y += (dy / (dist || 1)) * push;
            v.rot += (Math.random() - 0.5) * 0.2;
          }
        }
        spin[i] += v.rot * dt;
        pos[i * 3] = x;
        pos[i * 3 + 1] = y;
        if (y < -1.15 || x < -1.3) seed(i);
      }
      petalGeo.attributes.position.needsUpdate = true;
      petalGeo.attributes.aSpin.needsUpdate = true;
      petalGeo.attributes.aSize.needsUpdate = true;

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
