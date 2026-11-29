// True if this browser can create a WebGL context. Checked before Three.js
// runs, because Three.js logs an error when WebGL is blocked (for example
// Brave with hardware acceleration off), which shows up as a dev overlay issue.
let cached: boolean | undefined;

export function webglAvailable(): boolean {
  if (cached !== undefined) return cached;
  try {
    const canvas = document.createElement("canvas");
    const gl = canvas.getContext("webgl2") ?? canvas.getContext("webgl");
    cached = !!gl;
    // Release the test context straight away
    (gl as WebGLRenderingContext | null)?.getExtension("WEBGL_lose_context")?.loseContext();
  } catch {
    cached = false;
  }
  return cached;
}
