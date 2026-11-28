"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import { gsap, ScrollTrigger, motionOn } from "@/lib/motion";

// Rows of waveform lines laid out in depth, like a spectrogram seen from above.
// The signal "powers on" at load, ripples around the cursor, and flattens into
// a single quiet line as the hero scrolls away.

const vertexShader = /* glsl */ `
  uniform float uTime;
  uniform float uAmp;
  uniform float uFlat;
  uniform float uRipple;
  uniform vec2 uMouse;
  varying float vHeight;
  varying float vFade;

  // 3D simplex noise — Ashima Arts / Stefan Gustavson (MIT)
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

  void main() {
    vec3 p = position;
    float t = uTime;

    // Envelope: loud in the middle, quiet at the edges — like a sound packet.
    float env = exp(-pow(p.x * 0.2, 2.0)) * 0.85 + 0.15;

    float h = 0.0;
    h += snoise(vec3(p.x * 0.28, p.z * 0.45, t * 0.12)) * 0.75;
    h += sin(p.x * 0.9 + t * 0.7 + p.z * 0.6) * 0.22;
    h += sin(p.x * 2.4 - t * 1.3 + p.z * 1.7) * 0.06;
    h *= env;

    // Cursor ripple
    float d = distance(p.xz, uMouse);
    h += sin(d * 3.2 - t * 4.0) * exp(-d * 0.85) * 0.45 * uRipple;

    h *= uAmp * (1.0 - uFlat);
    p.y += h;

    vHeight = h;
    // Fade far rows and the left/right edges.
    vFade = smoothstep(-7.5, -1.5, p.z) * (1.0 - smoothstep(6.5, 10.0, abs(p.x)));

    gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
  }
`;

const fragmentShader = /* glsl */ `
  uniform vec3 uInk;
  uniform vec3 uCobalt;
  varying float vHeight;
  varying float vFade;

  void main() {
    float peak = smoothstep(0.08, 0.7, vHeight);
    vec3 color = mix(uInk, uCobalt, peak);
    float alpha = vFade * (0.28 + 0.6 * peak);
    gl_FragColor = vec4(color, alpha);
  }
`;

function buildGeometry(rows: number, cols: number) {
  const width = 22;
  const zNear = 3.5;
  const zFar = -8;
  const positions = new Float32Array(rows * cols * 3);
  const indices: number[] = [];

  for (let r = 0; r < rows; r++) {
    const z = zFar + (r / (rows - 1)) * (zNear - zFar);
    for (let c = 0; c < cols; c++) {
      const i = r * cols + c;
      positions[i * 3] = -width / 2 + (c / (cols - 1)) * width;
      positions[i * 3 + 1] = 0;
      positions[i * 3 + 2] = z;
      if (c < cols - 1) indices.push(i, i + 1);
    }
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  geometry.setIndex(indices);
  return geometry;
}

export default function SignalField({ className }: { className?: string }) {
  const container = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const host = container.current;
    if (!host) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    } catch {
      return; // No WebGL: the hero still works without the field.
    }

    const animate = motionOn();
    const small = window.innerWidth < 768;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setClearColor(0x000000, 0);
    renderer.domElement.setAttribute("aria-hidden", "true");
    renderer.domElement.style.display = "block";
    host.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 100);
    const camBase = new THREE.Vector3(0, 3.1, 9.5);
    camera.position.copy(camBase);
    camera.lookAt(0, -0.4, -1);

    const uniforms = {
      uTime: { value: 0 },
      uAmp: { value: animate ? 0 : 1 },
      uFlat: { value: 0 },
      uRipple: { value: 0 },
      uMouse: { value: new THREE.Vector2(0, 0) },
      uInk: { value: new THREE.Color("#15171c") },
      uCobalt: { value: new THREE.Color("#2b3ff0") },
    };

    const geometry = buildGeometry(small ? 34 : 56, small ? 140 : 240);
    const material = new THREE.ShaderMaterial({
      vertexShader,
      fragmentShader,
      uniforms,
      transparent: true,
      depthWrite: false,
    });
    const lines = new THREE.LineSegments(geometry, material);
    scene.add(lines);

    // Size to the container
    const resize = () => {
      const { clientWidth: w, clientHeight: h } = host;
      if (!w || !h) return;
      renderer.setSize(w, h, false);
      renderer.domElement.style.width = `${w}px`;
      renderer.domElement.style.height = `${h}px`;
      camera.aspect = w / h;
      // Pull back on narrow screens so the field still fills the width.
      camera.position.z = camBase.z * Math.max(1, 1.25 / camera.aspect);
      camera.updateProjectionMatrix();
    };
    const ro = new ResizeObserver(resize);
    ro.observe(host);
    resize();

    if (!animate) {
      uniforms.uTime.value = 6;
      renderer.render(scene, camera);
      return () => {
        ro.disconnect();
        geometry.dispose();
        material.dispose();
        renderer.dispose();
        renderer.domElement.remove();
      };
    }

    // Cursor → point on the ground plane
    const raycaster = new THREE.Raycaster();
    const plane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
    const ndc = new THREE.Vector2();
    const hit = new THREE.Vector3();
    const mouseTarget = new THREE.Vector2(0, 0);
    let rippleTarget = 0;
    let tiltX = 0;

    const onMove = (e: PointerEvent) => {
      const r = host.getBoundingClientRect();
      if (e.clientY > r.bottom || e.clientY < r.top) {
        rippleTarget = 0;
        return;
      }
      ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
      tiltX = ndc.x;
      raycaster.setFromCamera(ndc, camera);
      if (raycaster.ray.intersectPlane(plane, hit)) {
        mouseTarget.set(hit.x, hit.z);
        rippleTarget = 1;
      }
    };
    window.addEventListener("pointermove", onMove, { passive: true });

    // Load: the signal powers on
    const intro = gsap.to(uniforms.uAmp, { value: 1, duration: 2.6, delay: 0.5, ease: "power2.inOut" });

    // Scroll: flatten into a line as the hero leaves
    const st = ScrollTrigger.create({
      trigger: host,
      start: "top top",
      end: "bottom top",
      scrub: true,
      onUpdate: (self) => {
        uniforms.uFlat.value = self.progress;
      },
    });

    // Only render while visible and the tab is active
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
      uniforms.uTime.value += dt;
      uniforms.uMouse.value.lerp(mouseTarget, 0.08);
      uniforms.uRipple.value += (rippleTarget - uniforms.uRipple.value) * 0.04;
      camera.position.x += (tiltX * 0.6 - camera.position.x) * 0.03;
      camera.lookAt(0, -0.4, -1);
      renderer.render(scene, camera);
    };
    frame = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("pointermove", onMove);
      intro.kill();
      st.kill();
      io.disconnect();
      ro.disconnect();
      geometry.dispose();
      material.dispose();
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, []);

  return <div ref={container} aria-hidden className={className} />;
}
