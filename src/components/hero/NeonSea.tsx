"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import { gsap, ScrollTrigger, motionOn } from "@/lib/motion";

// Neon sea + night sky, drawn behind the hero text.
// - Rows of glowing wave lines run from the horizon to the viewer.
// - The sun's reflection streaks down the water.
// - The cursor sends ripples across the surface.
// - As the hero scrolls away the sun sets: the reflection fades and stars come out.

const HORIZON = 0.62; // horizon height as a fraction from the top (matches the CSS layers)

const noise = /* glsl */ `
  vec3 mod289(vec3 x){return x-floor(x*(1.0/289.0))*289.0;}
  vec4 mod289(vec4 x){return x-floor(x*(1.0/289.0))*289.0;}
  vec4 permute(vec4 x){return mod289(((x*34.0)+1.0)*x);}
  vec4 taylorInvSqrt(vec4 r){return 1.79284291400159-0.85373472095314*r;}
  float snoise(vec3 v){
    const vec2 C=vec2(1.0/6.0,1.0/3.0);const vec4 D=vec4(0.0,0.5,1.0,2.0);
    vec3 i=floor(v+dot(v,C.yyy));vec3 x0=v-i+dot(i,C.xxx);
    vec3 g=step(x0.yzx,x0.xyz);vec3 l=1.0-g;vec3 i1=min(g.xyz,l.zxy);vec3 i2=max(g.xyz,l.zxy);
    vec3 x1=x0-i1+C.xxx;vec3 x2=x0-i2+C.yyy;vec3 x3=x0-D.yyy;i=mod289(i);
    vec4 p=permute(permute(permute(i.z+vec4(0.0,i1.z,i2.z,1.0))+i.y+vec4(0.0,i1.y,i2.y,1.0))+i.x+vec4(0.0,i1.x,i2.x,1.0));
    float n_=0.142857142857;vec3 ns=n_*D.wyz-D.xzx;vec4 j=p-49.0*floor(p*ns.z*ns.z);
    vec4 x_=floor(j*ns.z);vec4 y_=floor(j-7.0*x_);vec4 x=x_*ns.x+ns.yyyy;vec4 y=y_*ns.x+ns.yyyy;
    vec4 h=1.0-abs(x)-abs(y);vec4 b0=vec4(x.xy,y.xy);vec4 b1=vec4(x.zw,y.zw);
    vec4 s0=floor(b0)*2.0+1.0;vec4 s1=floor(b1)*2.0+1.0;vec4 sh=-step(h,vec4(0.0));
    vec4 a0=b0.xzyw+s0.xzyw*sh.xxyy;vec4 a1=b1.xzyw+s1.xzyw*sh.zzww;
    vec3 p0=vec3(a0.xy,h.x);vec3 p1=vec3(a0.zw,h.y);vec3 p2=vec3(a1.xy,h.z);vec3 p3=vec3(a1.zw,h.w);
    vec4 norm=taylorInvSqrt(vec4(dot(p0,p0),dot(p1,p1),dot(p2,p2),dot(p3,p3)));
    p0*=norm.x;p1*=norm.y;p2*=norm.z;p3*=norm.w;
    vec4 m=max(0.6-vec4(dot(x0,x0),dot(x1,x1),dot(x2,x2),dot(x3,x3)),0.0);m=m*m;
    return 42.0*dot(m*m,vec4(dot(p0,x0),dot(p1,x1),dot(p2,x2),dot(p3,x3)));
  }
`;

const seaVertex = /* glsl */ `
  uniform float uTime;
  uniform float uAmp;
  uniform float uRipple;
  uniform vec2 uMouse;
  uniform float uSunX;
  attribute float aDepth; // 0 = horizon, 1 = nearest row
  varying float vDepth;
  varying float vHot;
  varying float vGlint;
  ${noise}
  void main() {
    vec3 p = position;
    float t = uTime;
    float h = snoise(vec3(p.x * 0.12, p.z * 0.22, t * 0.15)) * 0.5;
    h += sin(p.x * 0.35 + t * 0.8 + p.z * 0.5) * 0.18;
    h *= mix(0.15, 1.0, aDepth); // calmer far away
    float d = distance(p.xz, uMouse);
    h += sin(d * 2.4 - t * 4.0) * exp(-d * 0.55) * 0.5 * uRipple;
    p.y += h * uAmp;

    vDepth = aDepth;
    vHot = exp(-d * 0.5) * uRipple * uAmp;
    vec4 clip = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
    float ndcX = clip.x / clip.w;
    // Sun reflection: a column that widens toward the viewer
    float width = mix(0.04, 0.22, aDepth);
    vGlint = exp(-pow((ndcX - uSunX) / width, 2.0)) * (0.55 + 0.45 * sin(p.x * 3.0 + t * 2.0 + p.z));
    gl_Position = clip;
  }
`;

const seaFragment = /* glsl */ `
  uniform vec3 uPink;
  uniform vec3 uTeal;
  uniform vec3 uSun;
  uniform vec3 uViolet;
  uniform float uNight;
  varying float vDepth;
  varying float vHot;
  varying float vGlint;
  void main() {
    // Far water reflects the sunset (pink), near water is teal; at night it all goes violet.
    vec3 day = mix(uPink, uTeal, smoothstep(0.15, 0.85, vDepth));
    vec3 color = mix(day, uViolet, uNight * 0.75);
    color = mix(color, uSun, vGlint * (1.0 - uNight));
    color = mix(color, vec3(1.0), clamp(vHot, 0.0, 0.8));
    float alpha = (0.18 + 0.55 * smoothstep(0.0, 0.25, vDepth)) * (1.0 - 0.35 * vDepth);
    alpha += vGlint * 0.6 * (1.0 - uNight) + vHot * 0.5;
    gl_FragColor = vec4(color, alpha);
  }
`;

const starVertex = /* glsl */ `
  uniform float uTime;
  uniform float uPixelRatio;
  attribute float aSeed;
  varying float vTwinkle;
  void main() {
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    vTwinkle = 0.55 + 0.45 * sin(uTime * (1.0 + aSeed * 2.0) + aSeed * 40.0);
    gl_PointSize = (1.2 + aSeed * 2.2) * uPixelRatio;
    gl_Position = projectionMatrix * mv;
  }
`;

const starFragment = /* glsl */ `
  uniform float uNight;
  varying float vTwinkle;
  void main() {
    float d = length(gl_PointCoord - 0.5);
    float a = smoothstep(0.5, 0.0, d) * vTwinkle * uNight;
    gl_FragColor = vec4(vec3(1.0, 0.95, 0.9), a);
  }
`;

export default function NeonSea({ className, sunX = 0.24 }: { className?: string; sunX?: number }) {
  const container = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const host = container.current;
    if (!host) return;
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    } catch {
      return;
    }
    const animate = motionOn();
    const small = window.innerWidth < 768;
    const dpr = Math.min(window.devicePixelRatio, small ? 1.5 : 2);
    renderer.setPixelRatio(dpr);
    renderer.setClearColor(0x000000, 0);
    renderer.domElement.style.display = "block";
    host.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 400);
    camera.position.set(0, 1.5, 8);

    // ---- Sea ----
    const rows = small ? 34 : 64;
    const cols = small ? 160 : 420;
    const zFar = -240;
    const zNear = 5;
    const width = 420;
    const positions = new Float32Array(rows * cols * 3);
    const depth = new Float32Array(rows * cols);
    const indices: number[] = [];
    for (let r = 0; r < rows; r++) {
      const t = r / (rows - 1);
      const z = zFar + Math.pow(t, 2.2) * (zNear - zFar); // denser near the horizon
      for (let c = 0; c < cols; c++) {
        const i = r * cols + c;
        positions[i * 3] = -width / 2 + (c / (cols - 1)) * width;
        positions[i * 3 + 1] = 0;
        positions[i * 3 + 2] = z;
        depth[i] = t;
        if (c < cols - 1) indices.push(i, i + 1);
      }
    }
    const seaGeo = new THREE.BufferGeometry();
    seaGeo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    seaGeo.setAttribute("aDepth", new THREE.BufferAttribute(depth, 1));
    seaGeo.setIndex(indices);

    const seaUniforms = {
      uTime: { value: 0 },
      uAmp: { value: animate ? 0 : 1 },
      uRipple: { value: 0 },
      uMouse: { value: new THREE.Vector2(0, -20) },
      uSunX: { value: sunX },
      uNight: { value: 0 },
      uPink: { value: new THREE.Color("#ff2e88") },
      uTeal: { value: new THREE.Color("#2de2e6") },
      uSun: { value: new THREE.Color("#ffc857") },
      uViolet: { value: new THREE.Color("#7b2ff7") },
    };
    const seaMat = new THREE.ShaderMaterial({
      vertexShader: seaVertex,
      fragmentShader: seaFragment,
      uniforms: seaUniforms,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    scene.add(new THREE.LineSegments(seaGeo, seaMat));

    // ---- Stars ----
    const starCount = small ? 180 : 520;
    const starPos = new Float32Array(starCount * 3);
    const seeds = new Float32Array(starCount);
    for (let i = 0; i < starCount; i++) {
      starPos[i * 3] = (Math.random() - 0.5) * 260;
      starPos[i * 3 + 1] = 4 + Math.random() * 90;
      starPos[i * 3 + 2] = -120;
      seeds[i] = Math.random();
    }
    const starGeo = new THREE.BufferGeometry();
    starGeo.setAttribute("position", new THREE.BufferAttribute(starPos, 3));
    starGeo.setAttribute("aSeed", new THREE.BufferAttribute(seeds, 1));
    const starUniforms = { uTime: seaUniforms.uTime, uNight: seaUniforms.uNight, uPixelRatio: { value: dpr } };
    const starMat = new THREE.ShaderMaterial({
      vertexShader: starVertex,
      fragmentShader: starFragment,
      uniforms: starUniforms,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    scene.add(new THREE.Points(starGeo, starMat));

    // Aim the camera so the horizon lands at HORIZON of the canvas height.
    const aim = () => {
      const ndcY = 1 - 2 * HORIZON;
      const pitch = Math.atan(-ndcY * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)));
      camera.rotation.set(pitch, 0, 0); // tilt up so the horizon drops to HORIZON
    };

    const resize = () => {
      const { clientWidth: w, clientHeight: h } = host;
      if (!w || !h) return;
      renderer.setSize(w, h, false);
      renderer.domElement.style.width = `${w}px`;
      renderer.domElement.style.height = `${h}px`;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      aim();
      seaUniforms.uSunX.value = sunXFor(w);
    };
    // Sun position (as NDC x) follows the CSS layout: centred on mobile.
    const sunXFor = (w: number) => (w < 768 ? 0 : sunX);
    const ro = new ResizeObserver(resize);
    ro.observe(host);
    resize();

    const dispose = () => {
      ro.disconnect();
      seaGeo.dispose();
      seaMat.dispose();
      starGeo.dispose();
      starMat.dispose();
      renderer.dispose();
      renderer.domElement.remove();
    };

    if (!animate) {
      seaUniforms.uTime.value = 5;
      renderer.render(scene, camera);
      return dispose;
    }

    // Cursor → point on the water
    const raycaster = new THREE.Raycaster();
    const plane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
    const ndc = new THREE.Vector2();
    const hit = new THREE.Vector3();
    const mouseTarget = new THREE.Vector2(0, -20);
    let rippleTarget = 0;
    const onMove = (e: PointerEvent) => {
      const r = host.getBoundingClientRect();
      const y = (e.clientY - r.top) / r.height;
      if (y < HORIZON || y > 1) {
        rippleTarget = 0;
        return;
      }
      ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -y * 2 + 1);
      raycaster.setFromCamera(ndc, camera);
      if (raycaster.ray.intersectPlane(plane, hit)) {
        mouseTarget.set(hit.x, hit.z);
        rippleTarget = 1;
      }
    };
    window.addEventListener("pointermove", onMove, { passive: true });

    let intro: gsap.core.Tween | undefined;
    const powerOn = () => {
      intro = gsap.to(seaUniforms.uAmp, { value: 1, duration: 2.4, ease: "power2.inOut" });
    };
    if (window.__signalOn) powerOn();
    else window.addEventListener("signal:on", powerOn, { once: true });

    // Sunset → night as the hero scrolls away
    const st = ScrollTrigger.create({
      trigger: host,
      start: "top top",
      end: "bottom top",
      scrub: true,
      onUpdate: (self) => {
        seaUniforms.uNight.value = Math.min(1, self.progress * 1.6);
      },
    });

    let visible = true;
    const io = new IntersectionObserver(([entry]) => (visible = entry.isIntersecting));
    io.observe(host);

    let frame = 0;
    let last = performance.now();
    const loop = (now: number) => {
      frame = requestAnimationFrame(loop);
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      if (!visible || document.hidden) return;
      seaUniforms.uTime.value += dt;
      seaUniforms.uMouse.value.lerp(mouseTarget, 0.08);
      seaUniforms.uRipple.value += (rippleTarget - seaUniforms.uRipple.value) * 0.05;
      renderer.render(scene, camera);
    };
    frame = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("signal:on", powerOn);
      intro?.kill();
      st.kill();
      io.disconnect();
      dispose();
    };
  }, [sunX]);

  return <div ref={container} aria-hidden className={className} />;
}
