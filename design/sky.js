/* Terralume — dawn cloud sky (WebGL, no library). Becomes assets/js/sky.js in Phase C.
   Usage: <canvas data-sky></canvas> inside a positioned container with the CSS dawn gradient.
   The canvas draws clouds only (transparent elsewhere); the sky colours stay in CSS.
   - Renders at ~half resolution (clouds are soft, so upscaling is invisible) and caps at 30 fps.
   - Pauses off-screen and in background tabs.
   - prefers-reduced-motion: one still frame.
   - No WebGL: adds .no-gl to the container so CSS fallback clouds show. */
(() => {
  const canvas = document.querySelector('canvas[data-sky]');
  if (!canvas) return;
  const host = canvas.parentElement;
  const gl = canvas.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false, powerPreference: 'low-power' });
  if (!gl) { host.classList.add('no-gl'); return; }

  const VERT = 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}';
  const FRAG = `
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
uniform vec2 R;
uniform float T;

float hash(vec2 p){ p = fract(p * vec2(127.1, 311.7)); p += dot(p, p + 34.23); return fract(p.x * p.y); }
float noise(vec2 p){
  vec2 i = floor(p), f = fract(p), u = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x),
             mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x), u.y);
}
const mat2 M = mat2(1.6, 1.2, -1.2, 1.6);
float fbm5(vec2 p){ float v = 0.0, a = 0.5; for (int i = 0; i < 5; i++){ v += a * noise(p); p = M * p; a *= 0.5; } return v; }
float fbm3(vec2 p){ float v = 0.0, a = 0.5; for (int i = 0; i < 3; i++){ v += a * noise(p); p = M * p; a *= 0.5; } return v; }

// One cloud layer. s = scale, spd = drift speed, cover = how sparse, haze = mix toward sky (depth)
vec4 layer(vec2 uv, float s, float spd, float seed, float cover, float haze, float warm){
  vec2 p = uv * s + vec2(-T * spd, seed);
  vec2 q = vec2(fbm3(p * 0.6 + vec2(0.0, T * 0.008)), fbm3(p * 0.6 + vec2(4.7, 2.1)));
  vec2 w = p + 1.4 * q;                      // domain warp → billowy shapes
  float d  = fbm5(w);
  float d2 = fbm5(w + vec2(0.06, -0.20));    // sample toward the low sun (below)
  float a  = smoothstep(cover, cover + 0.13, d);
  float lit = clamp(0.5 + (d - d2) * 4.0 + (d - cover) * 1.2, 0.0, 1.0);
  vec3 shade = vec3(0.72, 0.78, 0.91);       // cool blue-lilac underside
  vec3 col = mix(shade, vec3(1.0), lit);
  col = mix(col, vec3(1.0, 0.84, 0.72), smoothstep(0.62, 1.0, lit) * warm);  // dawn rim light
  col = mix(col, vec3(0.93, 0.95, 1.0), haze);
  return vec4(col, a);
}

void main(){
  vec2 uv = gl_FragCoord.xy / R.y;
  float y = gl_FragCoord.y / R.y;
  // keep the headline band lighter, fade out completely at the bottom (seamless into the page)
  float band = mix(0.42, 1.0, smoothstep(0.08, 0.34, abs(y - 0.52)));
  float base = smoothstep(0.0, 0.26, y);
  float warm = 1.0 - smoothstep(0.15, 0.85, y);

  vec4 acc = vec4(0.0);
  vec4 L;
  L = layer(uv, 2.2, 0.010, 3.1, 0.52, 0.45, warm * 0.6); L.a *= 0.6 * band * base;
  acc = vec4(L.rgb * L.a, L.a) + acc * (1.0 - L.a);
  L = layer(uv, 1.5, 0.016, 9.7, 0.54, 0.18, warm * 0.8); L.a *= 0.85 * band * base;
  acc = vec4(L.rgb * L.a, L.a) + acc * (1.0 - L.a);
  L = layer(uv, 1.0, 0.026, 17.3, 0.56, 0.0, warm); L.a *= 0.97 * band * base;
  acc = vec4(L.rgb * L.a, L.a) + acc * (1.0 - L.a);
  gl_FragColor = acc;
}`;

  const sh = (type, src) => {
    const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
    return s;
  };
  let prog;
  try {
    prog = gl.createProgram();
    gl.attachShader(prog, sh(gl.VERTEX_SHADER, VERT));
    gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FRAG));
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(prog));
  } catch (e) { console.warn('[sky]', e); host.classList.add('no-gl'); return; }
  gl.useProgram(prog);

  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const loc = gl.getAttribLocation(prog, 'p');
  gl.enableVertexAttribArray(loc);
  gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
  const uR = gl.getUniformLocation(prog, 'R'), uT = gl.getUniformLocation(prog, 'T');

  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const START = 40;                 // seconds offset, so the first frame already has formed clouds
  let t0 = performance.now(), paused = false, visible = true, raf = 0, last = 0, pausedAt = 0;

  function resize() {
    const scale = innerWidth < 700 ? 0.45 : 0.55;
    const w = Math.max(1, Math.round(host.clientWidth * scale));
    const h = Math.max(1, Math.round(host.clientHeight * scale));
    if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; gl.viewport(0, 0, w, h); }
  }
  function draw(sec) {
    gl.uniform2f(uR, canvas.width, canvas.height);
    gl.uniform1f(uT, sec);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
  function frame(now) {
    raf = 0;
    if (!visible || paused || reduce.matches) return;
    if (now - last >= 33) { last = now; draw(START + (now - t0) / 1000); }
    raf = requestAnimationFrame(frame);
  }
  function kick() {
    resize();
    if (reduce.matches || paused) { draw(START + (pausedAt || 0)); return; }
    if (!raf && visible) raf = requestAnimationFrame(frame);
  }

  new ResizeObserver(() => { resize(); if (reduce.matches || paused) draw(START + (pausedAt || 0)); }).observe(host);
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; kick(); }).observe(host);
  document.addEventListener('visibilitychange', () => { visible = !document.hidden; kick(); });
  reduce.addEventListener?.('change', kick);

  // Small API for the lab switches
  window.TLSky = {
    pause(v) {
      paused = v;
      if (v) pausedAt = (performance.now() - t0) / 1000;
      else t0 = performance.now() - (pausedAt || 0) * 1000;
      kick();
    }
  };
  kick();
})();
