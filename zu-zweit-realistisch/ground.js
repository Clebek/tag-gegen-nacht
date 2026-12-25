// Boden aus berechneten Kacheln: Ein Grafikprogramm mischt Gras, tote Erde, Wege, Pflaster, Fels, Wald und Wasser.
// Welche Fläche wo liegt, steht in zwei kleinen Karten (splat), die beim Laden aus der Spielkarte entstehen.
const TILES = ['grass', 'dead', 'dirt', 'pave', 'rock', 'wood'], TILE = 400, SW = 1000, SH = 600;   // TILE: Kantenlänge einer Kachel in Spielmaß
let splat = null;                    // {a, b}: Straße, Pflaster, Wald, Kristallsand | Fels, Wasser, Moor
const GL = { cv: document.createElement('canvas'), gl: null, ok: false };
const VERT = 'attribute vec2 q;varying vec2 u;void main(){u=vec2(q.x*.5+.5,.5-q.y*.5);gl_Position=vec4(q,0.,1.);}';
const FRAG = `precision highp float;varying vec2 u;
uniform vec4 view;uniform vec3 hue;uniform vec3 sky;uniform float t,sun,rain,lava,whole,snow;
uniform sampler2D grass,dead,dirt,pave,rock,wood,sa,sb,life,nz;
float lum(vec3 c){return dot(c,vec3(.3,.59,.11));}
float hb(float w,float h){return smoothstep(.36,.64,w+(h-.42)*.55*step(.02,w));}
void main(){
  vec2 p=view.xy+u*view.zw,m=p/vec2(3000.,1800.),q=p/400.;
  vec4 n1=texture2D(nz,p/2300.),n2=texture2D(nz,p/610.+.37),n3=texture2D(nz,p/150.);
  vec2 wob=(n3.rg-.5)*9.;vec2 ms=(p+wob)/vec2(3000.,1800.);
  vec4 A=texture2D(sa,ms),B=texture2D(sb,ms);
  float L=mix(1.-texture2D(life,(p+wob*3.)/vec2(3000.,1800.)).a,1.,whole);L=smoothstep(.22,.78,L+(n2.r-.5)*.55*(1.-abs(L*2.-1.)));
  vec2 r=vec2(q.x*.79-q.y*.6,q.x*.6+q.y*.79)*.83+.31;
  float k=smoothstep(.42,.58,n2.g);
  vec3 g=mix(texture2D(grass,q).rgb,texture2D(grass,q*.8+.43).rgb,k);
  g*=mix(vec3(.80,.88,.74),vec3(1.24,1.12,.92),smoothstep(.3,.7,n1.r))*mix(.9,1.1,n2.r)*hue;g=mix(vec3(lum(g)),g,.80)*vec3(1.62,1.52,1.55);
  vec3 d=mix(texture2D(dead,q*1.3).rgb,texture2D(dirt,r*.9).rgb*vec3(.60,.56,.60),smoothstep(.3,.6,n2.r*.6+n1.g*.4)*.65+.35)*mix(vec3(.78,.75,.80),vec3(1.08,1.02,1.),n1.g);
  vec3 c=mix(d,g,L);
  vec3 dim=mix(vec3(.60,.56,.62),vec3(1.),L);
  vec3 wd=texture2D(wood,q*1.05).rgb*dim*mix(.8,1.15,n2.r);wd*=1.35;c=mix(c,wd,hb(A.b*.92+(n2.g-.5)*.3*A.b,lum(wd)));
  vec3 di=mix(texture2D(dirt,q).rgb,texture2D(dirt,r).rgb,k)*dim;
  c*=1.-.22*smoothstep(.1,.45,A.r)*(1.-smoothstep(.45,.8,A.r));
  c=mix(c,di,hb(A.r,1.-lum(di)));
  vec3 pv=texture2D(pave,q*1.55).rgb*mix(vec3(.55,.52,.6),vec3(.98),L)*mix(.82,1.1,n2.r);c=mix(c,pv,hb(A.g+(n3.b-.5)*.35*step(.03,A.g)*(1.-smoothstep(.75,1.,A.g)),lum(pv)*.9));
  vec3 sa_=di*vec3(1.22,1.1,.82);c=mix(c,sa_,hb(A.a,.42));
  vec3 rk=mix(texture2D(rock,q).rgb,texture2D(rock,r).rgb,k)*mix(vec3(.62,.58,.68),vec3(1.),L);c*=1.-.3*smoothstep(.05,.5,B.r);c=mix(c,rk*.92,hb(B.r,lum(rk)));
  if(snow>.5){
    vec3 sn=mix(vec3(.50,.55,.70),vec3(.86,.91,.97),L)*mix(.86,1.08,n2.r)*mix(.95,1.04,n3.r);float bare=smoothstep(.62,.8,n1.g*.5+n2.g*.5);
    c=mix(c,sn,(.93-.45*bare)*(1.-.62*smoothstep(.3,.7,max(A.r,A.g)))*(1.-.4*smoothstep(.4,.8,B.r)));
  }
  float ic=1.-B.a;
  if(ic>.2){                         // Eis: glatte Fläche mit feinen Sprüngen und Schneeverwehungen
    float e=smoothstep(.44,.54,ic+(n3.r-.5)*.08),z=smoothstep(.5,1.,ic);vec2 f=(n2.ba-.5)*40.;
    float a=abs(texture2D(nz,(p+f)/430.).r-.5),b=abs(texture2D(nz,(p-f)/205.+.21).g-.5);float cr=(1.-smoothstep(.0,.014,a))*.75+(1.-smoothstep(.0,.018,b))*.4;
    vec3 i=mix(vec3(.62,.76,.86),vec3(.27,.47,.62),z*.8+n2.r*.2)*mix(.62,1.,L);i=mix(i,sky,.22);i+=cr*.24;i=mix(i,vec3(.88,.93,.98)*mix(.62,1.,L),smoothstep(.56,.72,n1.r*.45+n2.g*.55)*.7);
    c=mix(c,vec3(.93,.96,1.)*mix(.55,.95,L),smoothstep(.2,.44,ic));c=mix(c,i,e);
  }
  float w=B.g+rain*.16*smoothstep(.05,.4,B.g);
  if(w>.2){
    c=mix(c,di*vec3(.82,.76,.66),smoothstep(.24,.42,w));c*=1.-.35*smoothstep(.40,.5,w);
    if(w>.47){
      float e=smoothstep(.47,.53,w),z=smoothstep(.5,.98,w);
      if(lava>.5){
        vec4 a=texture2D(nz,p/260.+t*vec2(.004,.003)),b=texture2D(nz,p/95.-t*vec2(.006,.002));float h=a.r*.62+b.r*.38+(1.-z)*.16;
        vec3 crust=rk*vec3(.30,.24,.24);float gl=1.-smoothstep(.40,.56,h);c=mix(c,mix(crust,mix(vec3(.95,.20,.02),vec3(1.,.78,.28),smoothstep(.35,.95,gl)),gl),e);
      }else{
        vec2 fl=vec2(.02,.05);vec4 a=texture2D(nz,p/170.-t*fl*.34),b=texture2D(nz,p/83.+vec2(t*.017,-t*.024)),s=texture2D(nz,p/31.+vec2(-t*.03,t*.02));
        vec2 nn=(a.ba-.5)*1.1+(b.ba-.5)+(s.ba-.5)*.7;
        vec3 bed=texture2D(dirt,q+nn*.022).rgb*vec3(.52,.66,.56);
        vec3 deep=mix(vec3(.022,.115,.135),vec3(.03,.18,.20),L);float bog=max(B.b,1.-L);
        deep=mix(deep,vec3(.075,.078,.042),bog*.85);bed=mix(bed,bed*vec3(.7,.66,.42),bog);
        vec3 wa=mix(bed,deep,z*.88+.06);
        float fr=clamp(.20+nn.y*.62+nn.x*.2,0.,1.);wa=mix(wa,sky,fr*mix(.62,.34,bog));
        float gi=pow(clamp(1.-length(nn-vec2(-.16,.30))*2.1,0.,1.),5.);wa+=gi*(.35+.75*abs(sun))*vec3(1.,.95,.84)*(1.-bog*.6);
        float al=smoothstep(.54,.66,n3.g*.55+n2.r*.5+(1.-z)*.12)*bog;wa=mix(wa,mix(vec3(.20,.22,.10),vec3(.27,.36,.12),L)*(.7+.6*s.r),al*.85);
        float fo=smoothstep(.5,.53,w)*(1.-smoothstep(.55,.66+.05*sin(t*1.1+n3.r*14.),w+(s.r-.5)*.16));wa+=fo*.22*(1.-bog*.8);
        c=mix(c,wa,e);
      }
    }
  }
  c*=1.-.2*max(sun,0.)*smoothstep(.52,.7,texture2D(nz,(p+t*vec2(16.,7.))/2900.).g)*(1.-whole);
  vec2 ed=min(p,vec2(3000.,1800.)-p);c*=.35+.65*smoothstep(-30.,70.,min(ed.x,ed.y));
  gl_FragColor=vec4(c,1.);
}`;
function glInit() {
  const g = GL.cv.getContext('webgl', { antialias: false, alpha: false, depth: false, preserveDrawingBuffer: true, powerPreference: 'high-performance' }); GL.ok = false; if (!g) return; GL.gl = g;
  const sh = (t, s) => { const o = g.createShader(t); g.shaderSource(o, s); g.compileShader(o); if (!g.getShaderParameter(o, g.COMPILE_STATUS)) { console.warn(g.getShaderInfoLog(o)); return null; } return o; };
  const v = sh(g.VERTEX_SHADER, VERT), f = sh(g.FRAGMENT_SHADER, FRAG); if (!v || !f) return; const P = g.createProgram(); g.attachShader(P, v); g.attachShader(P, f); g.linkProgram(P); if (!g.getProgramParameter(P, g.LINK_STATUS)) return; g.useProgram(P);
  g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), g.STATIC_DRAW); g.enableVertexAttribArray(0); g.bindAttribLocation(P, 0, 'q'); g.vertexAttribPointer(g.getAttribLocation(P, 'q'), 2, g.FLOAT, false, 0, 0);
  GL.u = {}; for (const n of ['view', 'hue', 'sky', 't', 'sun', 'rain', 'lava', 'whole', 'snow']) GL.u[n] = g.getUniformLocation(P, n); g.pixelStorei(g.UNPACK_ALIGNMENT, 1);
  const an = g.getExtension('EXT_texture_filter_anisotropic'); GL.tex = {};
  const mk = (n, i, rep, mip) => { const t = GL.tex[n] = g.createTexture(); g.activeTexture(g.TEXTURE0 + i); g.bindTexture(g.TEXTURE_2D, t); const w = rep ? g.REPEAT : g.CLAMP_TO_EDGE; g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_S, w); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_T, w); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MAG_FILTER, g.LINEAR); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MIN_FILTER, mip ? g.LINEAR_MIPMAP_LINEAR : g.LINEAR); g.uniform1i(g.getUniformLocation(P, n), i); };
  TILES.forEach((n, i) => { mk(n, i, true, true); g.texImage2D(g.TEXTURE_2D, 0, g.RGB, g.RGB, g.UNSIGNED_BYTE, IMG['t_' + n]); g.generateMipmap(g.TEXTURE_2D); });
  mk('sa', 6); mk('sb', 7); mk('life', 8); mk('nz', 9, true, true); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, 256, 256, 0, g.RGBA, g.UNSIGNED_BYTE, wavy()); g.generateMipmap(g.TEXTURE_2D);
  GL.ok = true; if (splat) glSplat();
}
GL.cv.addEventListener('webglcontextlost', e => { e.preventDefault(); GL.ok = false; }); GL.cv.addEventListener('webglcontextrestored', glInit);
function wavy() {                    // Rauschen: zwei Höhen und die Neigung der ersten, nahtlos
  const N = 256, r = rng(4711), h = [0, 1].map(() => { const o = new Float32Array(N * N); let amp = 1; for (let c = 4; c <= 64; c *= 2, amp *= .55) { const v = Float32Array.from({ length: c * c }, r), s = c / N; for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const X = x * s, Y = y * s, i = X | 0, j = Y | 0, a = X - i, b = Y - j, u = a * a * (3 - 2 * a), w = b * b * (3 - 2 * b), i2 = (i + 1) % c, j2 = (j + 1) % c; o[y * N + x] += amp * ((v[j * c + i] * (1 - u) + v[j * c + i2] * u) * (1 - w) + (v[j2 * c + i] * (1 - u) + v[j2 * c + i2] * u) * w); } } let lo = 9, hi = -9; for (const q of o) { if (q < lo) lo = q; if (q > hi) hi = q; } return o.map(q => (q - lo) / (hi - lo)); });
  const d = new Uint8Array(N * N * 4), H = h[0]; for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const i = y * N + x, dx = H[y * N + (x + 1) % N] - H[y * N + (x + N - 1) % N], dy = H[((y + 1) % N) * N + x] - H[((y + N - 1) % N) * N + x]; d[i * 4] = H[i] * 255; d[i * 4 + 1] = h[1][i] * 255; d[i * 4 + 2] = clamp(.5 + dx * 4, 0, 1) * 255; d[i * 4 + 3] = clamp(.5 + dy * 4, 0, 1) * 255; } return d;
}
function glSplat() { const g = GL.gl; for (const [n, i, d] of [['sa', 6, splat.a], ['sb', 7, splat.b]]) { g.activeTexture(g.TEXTURE0 + i); g.bindTexture(g.TEXTURE_2D, GL.tex[n]); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, SW, SH, 0, g.RGBA, g.UNSIGNED_BYTE, d); } }
const rgbOf = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), HUE0 = [143, 191, 114];
function glDraw(x, y, w, h, pw, ph, o) {
  const g = GL.gl, c = GL.cv; if (!GL.ok || g.isContextLost()) return false; pw = Math.max(1, Math.round(pw)); ph = Math.max(1, Math.round(ph)); if (c.width !== pw || c.height !== ph) { c.width = pw; c.height = ph; } g.viewport(0, 0, pw, ph);
  g.activeTexture(g.TEXTURE8); g.bindTexture(g.TEXTURE_2D, GL.tex.life); g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, g.RGBA, g.UNSIGNED_BYTE, mi);
  const u = GL.u, hue = (MAP.hue ? rgbOf(MAP.hue[1]) : HUE0).map((v, i) => 1 + (v / HUE0[i] - 1) * .7); g.uniform4f(u.view, x, y, w, h); g.uniform3f(u.hue, ...hue); g.uniform3f(u.sky, ...o.sky); g.uniform1f(u.t, o.t % 3000); g.uniform1f(u.sun, o.sun); g.uniform1f(u.rain, o.rain); g.uniform1f(u.lava, MAP.lava ? 1 : 0); g.uniform1f(u.snow, MAP.snow ? 1 : 0); g.uniform1f(u.whole, o.whole || 0);
  g.drawArrays(g.TRIANGLES, 0, 3); return true;
}
function layer(draw, soft) {         // weiße Formen auf Schwarz, weichgezeichnet
  const c = document.createElement('canvas'); c.width = SW; c.height = SH; const x = c.getContext('2d', { willReadFrequently: true }); x.fillStyle = '#000'; x.fillRect(0, 0, SW, SH); x.scale(SW / W, SH / H); x.fillStyle = x.strokeStyle = '#fff'; x.lineCap = x.lineJoin = 'round'; draw(x);
  const p = x.getImageData(0, 0, SW, SH).data; let a = new Float32Array(SW * SH), b = new Float32Array(SW * SH); for (let i = 0; i < a.length; i++) a[i] = p[i * 4];
  const run = (n, m, s, t) => { const R = soft, k = 1 / (2 * R + 1); for (let j = 0; j < m; j++) { let v = 0; for (let i = -R; i <= R; i++) v += a[j * t + clamp(i, 0, n - 1) * s]; for (let i = 0; i < n; i++) { b[j * t + i * s] = v * k; v += a[j * t + Math.min(n - 1, i + R + 1) * s] - a[j * t + Math.max(0, i - R) * s]; } } [a, b] = [b, a]; };
  if (soft) for (let i = 0; i < 2; i++) { run(SW, SH, 1, SW); run(SH, SW, SW, 1); } return a;
}
function paintWorld() {
  const rnd = rng(11 + MAP.i * 77), homes = MAP.home.filter(Boolean), nodes = [...homes, ...SOURCES, ...MAP.spots], roads = [], done = new Set();
  if (MAP.solo) for (const w of MAP.ways) for (let i = 1; i < w.length; i++) roads.push(wander(route(w[i - 1], w[i]), rnd)); else
  nodes.forEach((a, i) => nodes.map((b, j) => ({ b, j, d: Math.hypot(a[0] - b[0], a[1] - b[1]) })).filter(q => q.j !== i).sort((p, q) => p.d - q.d).slice(0, 3).forEach(q => { const k = Math.min(i, q.j) + '-' + Math.max(i, q.j); if (!done.has(k) && q.d < 1000) { done.add(k); roads.push(wander(route(a, q.b), rnd)); } }));
  const blob = (x, e, r) => { x.beginPath(); for (let i = 0; i <= 48; i++) { const t = i / 48 * 6.283, w = 1 + .06 * Math.sin(t * 3 + e[0]) + .05 * Math.sin(t * 5 + e[1]) + .025 * Math.sin(t * 11 + e[0]); x.lineTo(e[0] + Math.cos(t) * (e[2] * w + r), e[1] + Math.sin(t) * (e[3] * w + r)); } x.closePath(); x.fill(); };
  const r = rng(5 + MAP.i), near = q => Math.min(...nodes.map(n => Math.hypot(n[0] - q[0], n[1] - q[1]))), dot = (x, a, b, q) => { x.beginPath(); x.arc(a, b, q, 0, 7); x.fill(); }, wet = q => { const t = terrAt(...q); return t === RIVER || t === BRIDGE; };
  const L = [
    layer(x => { for (const p of roads) { const j = r() * 6; p.forEach((q, i) => dot(x, q[0] + (r() - .5) * 5, q[1] + (r() - .5) * 5, 15 + 3 * Math.sin(i * .37 + j) + r() * 3)); } nodes.forEach((n, i) => { x.beginPath(); x.ellipse(...n, i < homes.length ? 142 : 112, i < homes.length ? 88 : 68, 0, 0, 7); x.fill(); }); }, 3),
    layer(x => { for (const p of roads) { const h = r() * 6; p.forEach((q, i) => { const d = near(q); if (!wet(q) && (d < 190 || Math.sin(i * .085 + h) > .15)) dot(x, ...q, 11.5 + r() * 2); }); } nodes.forEach((n, i) => { x.beginPath(); x.ellipse(...n, i < homes.length ? 124 : 94, i < homes.length ? 74 : 54, 0, 0, 7); x.fill(); }); }, 2),
    layer(x => { for (const e of MAP.wood) blob(x, e, 14); if (MAP.titan) blob(x, [...MAP.titan, 84, 50], 4); }, 9), layer(x => { for (const e of MAP.glow) blob(x, e, 10); }, 7),
    layer(x => { for (const e of MAP.rock) blob(x, e, 12); }, 8),
    layer(x => { if (MAP.river) { x.lineWidth = 92; x.beginPath(); MAP.river.forEach(q => x.lineTo(...q)); x.stroke(); } for (const e of MAP.lake) blob(x, e, 6); for (const e of MAP.bog) blob(x, e, 4); }, 7), layer(x => { for (const e of MAP.bog) blob(x, e, 16); }, 8), layer(x => { for (const e of MAP.ice) blob(x, e, 10); x.fillStyle = '#000'; for (const e of MAP.isle) blob(x, e, -4); }, 6)];
  splat = { a: new Uint8Array(SW * SH * 4), b: new Uint8Array(SW * SH * 4) }; for (let i = 0; i < SW * SH; i++) { for (let k = 0; k < 4; k++) splat.a[i * 4 + k] = L[k][i]; for (let k = 0; k < 3; k++) splat.b[i * 4 + k] = L[4 + k][i]; splat.b[i * 4 + 3] = 255 - L[7][i]; }
  if (GL.ok) glSplat(); barren = null; lifeInit();
  const c = ground = document.createElement('canvas'); c.width = 1000; c.height = 600;
  if (glDraw(0, 0, W, H, 1000, 600, { sky: [.6, .75, .85], t: 0, sun: 1, rain: 0, whole: 1 })) c.getContext('2d').drawImage(GL.cv, 0, 0); else { ground = plain(false, L); barren = plain(true, L); }
  decor = [];
  const onRoad = (x, y) => roads.some(p => p.some(q => Math.abs(q[0] - x) < 34 && Math.abs(q[1] - y) < 28)), off = (x, y) => nodes.some(n => Math.hypot(n[0] - x, (n[1] - y) * 1.4) < 125) || (MAP.titan && Math.hypot(MAP.titan[0] - x, (MAP.titan[1] - y) * 1.3) < 105);
  const onRoad2 = (x, y) => roads.some(p => p.some(q => Math.hypot(q[0] - x, q[1] - y) < 24));
  const put1 = (n, x, y, s) => decor.push({ n, x, y, s, d: 1 });
  for (let y = 30; y < H + 10; y += 34) for (let x = 15; x < W; x += 38) {
    const X = x + (rnd() - .5) * 30, Y = y + (rnd() - .5) * 26, t = terrAt(X, Y), q = rnd(), s = .8 + rnd() * .4, i = rnd() * 3 | 0; if (off(X, Y)) continue; const road = onRoad(X, Y);
    if (t === WOOD) { if (!road && q < .72) put1('tree' + i, X, Y, s); }
    else if (t === GLOW) { if (q < .3) put1('shard', X, Y, s * .8); }
    else if (t === GRASS && road) { if (q < .012 && !onRoad2(X, Y)) put1('mile', X, Y, 1); }
    else if (t === GRASS && MAP.snow) { if (q < .03) put1('tree' + i, X, Y, s); else if (q < .06) put1('rock', X, Y, s); else if (q < .066) put1('bone', X, Y, s); }
    else if (t === GRASS && MAP.lava) { if (q < .05) put1('rock', X, Y, s); else if (q < .065) put1('bone', X, Y, s); else if (q < .1) put1('tuft', X, Y, s); }
    else if (t === GRASS) { if (q < .035) put1('tree' + i, X, Y, s); else if (q < .2) put1('tuft', X, Y, s); else if (q < .34) put1('bloom' + (rnd() * 4 | 0), X, Y, s); else if (q < .36) put1('rock', X, Y, s); else if (q < .4) put1('shroom', X, Y, s); else if (q < .405) put1('bone', X, Y, s); }
    if ((t === RIVER || t === LAKE) && [[34, 0], [-34, 0], [0, 30], [0, -30]].some(d => terrAt(X + d[0], Y + d[1]) === GRASS) && q < .5) put1('reed', X, Y, s);
  }
  for (const e of MAP.rock) for (let y = -e[3] + 25; y <= e[3] + 8; y += 38) for (let x = -e[2]; x <= e[2]; x += 58) { const X = x + (rnd() - .5) * 24, Y = y + (rnd() - .5) * 12; if ((X / e[2]) ** 2 + ((Y - 8) / e[3]) ** 2 < .86 && !off(e[0] + X, e[1] + Y - 25)) put1('peak', e[0] + X, e[1] + Y, .62 + rnd() * .4 * (1 - Math.abs(X) / e[2] * .6)); }
  if (MAP.old) for (let i = 0; i < 90; i++) { const X = rnd() * W, Y = 60 + rnd() * (H - 80); if (!off(X, Y) && !onRoad(X, Y)) put1('tree' + (i % 3), X, Y, 1); }
  // Wachstum je Zelle: 1 blüht, 0 ist tot
}
function plain(dead, L) {            // Ersatz ohne Grafikprogramm: dieselben Flächen als festes Bild
  const c = document.createElement('canvas'); c.width = W * GS; c.height = H * GS; const x = c.getContext('2d'), k = TILE / IMG.t_grass.width * GS, fill = (y, n) => { const p = y.createPattern(IMG['t_' + n], 'repeat'); p.setTransform(new DOMMatrix().scale(k)); y.fillStyle = p; y.fillRect(0, 0, c.width, c.height); };
  fill(x, dead ? 'dead' : 'grass'); if (MAP.snow) { x.fillStyle = dead ? 'rgba(130,140,175,.75)' : 'rgba(228,236,246,.85)'; x.fillRect(0, 0, c.width, c.height); } const m = document.createElement('canvas'); m.width = SW; m.height = SH; const o = document.createElement('canvas'); o.width = c.width; o.height = c.height;
  [[2, 'wood'], [0, 'dirt'], [1, 'pave'], [3, 'dirt', 'rgba(255,214,120,.25)'], [4, 'rock'], [7, 'dirt', dead ? '#4c6480' : '#a9cbdc'], [5, 'dirt', MAP.lava ? '#c8481c' : dead ? '#2b2c1e' : '#2c5a5c']].forEach(([i, n, tint]) => { const z = m.getContext('2d'), d = z.createImageData(SW, SH); for (let j = 0; j < SW * SH; j++) d.data[j * 4 + 3] = clamp((L[i][j] - 96) * 4, 0, 255); z.putImageData(d, 0, 0); const y = o.getContext('2d'); y.globalCompositeOperation = 'copy'; y.drawImage(m, 0, 0, o.width, o.height); y.globalCompositeOperation = 'source-in'; fill(y, n); if (tint) { y.globalCompositeOperation = 'source-atop'; y.fillStyle = tint; y.globalAlpha = i === 5 || i === 7 ? .85 : 1; y.fillRect(0, 0, o.width, o.height); y.globalAlpha = 1; } x.drawImage(o, 0, 0); });
  if (dead) { x.fillStyle = 'rgba(40,34,52,.25)'; x.fillRect(0, 0, c.width, c.height); } return c;
}
